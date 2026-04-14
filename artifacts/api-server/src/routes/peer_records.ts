import { Router } from "express";
import { db } from "@workspace/db";
import { peerRecordsTable, studentsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreatePeerRecordBody, GetPeerRecordsQueryParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.get("/peer-records", requireAuth, async (req, res) => {
  const qp = GetPeerRecordsQueryParams.safeParse(req.query);
  const studentId = qp.success ? qp.data.studentId : undefined;

  const rows = await db
    .select({
      id: peerRecordsTable.id,
      studentId: peerRecordsTable.studentId,
      activityName: peerRecordsTable.activityName,
      peerType: peerRecordsTable.peerType,
      remarks: peerRecordsTable.remarks,
      points: peerRecordsTable.points,
      date: peerRecordsTable.date,
      updatedBy: peerRecordsTable.updatedBy,
      createdAt: peerRecordsTable.createdAt,
      studentName: usersTable.name,
    })
    .from(peerRecordsTable)
    .leftJoin(studentsTable, eq(peerRecordsTable.studentId, studentsTable.id))
    .leftJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .where(studentId ? eq(peerRecordsTable.studentId, studentId) : undefined);

  res.json(rows.map((r) => ({
    ...r,
    points: r.points ? Number(r.points) : null,
    createdAt: r.createdAt?.toISOString() ?? null,
  })));
});

router.post("/peer-records", requireAuth, async (req, res) => {
  const parsed = CreatePeerRecordBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [rec] = await db.insert(peerRecordsTable).values({
    ...parsed.data,
    points: parsed.data.points != null ? String(parsed.data.points) : null,
    updatedBy: req.session.userId,
  }).returning();
  res.status(201).json({ ...rec, points: rec.points ? Number(rec.points) : null, createdAt: rec.createdAt?.toISOString() ?? null, studentName: null });
});

router.put("/peer-records/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const parsed = CreatePeerRecordBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [rec] = await db.update(peerRecordsTable).set({
    ...parsed.data,
    points: parsed.data.points != null ? String(parsed.data.points) : null,
    updatedBy: req.session.userId,
  }).where(eq(peerRecordsTable.id, id)).returning();
  if (!rec) { res.status(404).json({ message: "Not found" }); return; }
  res.json({ ...rec, points: rec.points ? Number(rec.points) : null, createdAt: rec.createdAt?.toISOString() ?? null, studentName: null });
});

router.delete("/peer-records/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(peerRecordsTable).where(eq(peerRecordsTable.id, id));
  res.json({ message: "Deleted" });
});

export default router;
