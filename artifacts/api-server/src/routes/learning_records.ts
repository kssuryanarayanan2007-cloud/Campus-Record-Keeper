import { Router } from "express";
import { db } from "@workspace/db";
import { learningRecordsTable, studentsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateLearningRecordBody, GetLearningRecordsQueryParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.get("/learning-records", requireAuth, async (req, res) => {
  const qp = GetLearningRecordsQueryParams.safeParse(req.query);
  const studentId = qp.success ? qp.data.studentId : undefined;

  const rows = await db
    .select({
      id: learningRecordsTable.id,
      studentId: learningRecordsTable.studentId,
      title: learningRecordsTable.title,
      category: learningRecordsTable.category,
      description: learningRecordsTable.description,
      score: learningRecordsTable.score,
      date: learningRecordsTable.date,
      addedBy: learningRecordsTable.addedBy,
      createdAt: learningRecordsTable.createdAt,
      studentName: usersTable.name,
    })
    .from(learningRecordsTable)
    .leftJoin(studentsTable, eq(learningRecordsTable.studentId, studentsTable.id))
    .leftJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .where(studentId ? eq(learningRecordsTable.studentId, studentId) : undefined);

  res.json(rows.map((r) => ({
    ...r,
    score: r.score ? Number(r.score) : null,
    createdAt: r.createdAt?.toISOString() ?? null,
  })));
});

router.post("/learning-records", requireAuth, async (req, res) => {
  const parsed = CreateLearningRecordBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [rec] = await db.insert(learningRecordsTable).values({
    ...parsed.data,
    score: parsed.data.score != null ? String(parsed.data.score) : null,
    addedBy: req.session.userId,
  }).returning();
  res.status(201).json({ ...rec, score: rec.score ? Number(rec.score) : null, createdAt: rec.createdAt?.toISOString() ?? null, studentName: null });
});

router.put("/learning-records/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const parsed = CreateLearningRecordBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [rec] = await db.update(learningRecordsTable).set({
    ...parsed.data,
    score: parsed.data.score != null ? String(parsed.data.score) : null,
  }).where(eq(learningRecordsTable.id, id)).returning();
  if (!rec) { res.status(404).json({ message: "Not found" }); return; }
  res.json({ ...rec, score: rec.score ? Number(rec.score) : null, createdAt: rec.createdAt?.toISOString() ?? null, studentName: null });
});

router.delete("/learning-records/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(learningRecordsTable).where(eq(learningRecordsTable.id, id));
  res.json({ message: "Deleted" });
});

export default router;
