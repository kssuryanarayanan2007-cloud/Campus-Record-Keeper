import { Router } from "express";
import { db } from "@workspace/db";
import { attendanceTable, studentsTable, subjectsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateAttendanceBody, GetAttendanceQueryParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.get("/attendance", requireAuth, async (req, res) => {
  const qp = GetAttendanceQueryParams.safeParse(req.query);
  const studentId = qp.success ? qp.data.studentId : undefined;
  const subjectId = qp.success ? qp.data.subjectId : undefined;

  const conditions = [];
  if (studentId) conditions.push(eq(attendanceTable.studentId, studentId));
  if (subjectId) conditions.push(eq(attendanceTable.subjectId, subjectId));

  const rows = await db
    .select({
      id: attendanceTable.id,
      studentId: attendanceTable.studentId,
      subjectId: attendanceTable.subjectId,
      totalClasses: attendanceTable.totalClasses,
      attendedClasses: attendanceTable.attendedClasses,
      percentage: attendanceTable.percentage,
      updatedBy: attendanceTable.updatedBy,
      updatedAt: attendanceTable.updatedAt,
      studentName: usersTable.name,
      subjectName: subjectsTable.name,
    })
    .from(attendanceTable)
    .leftJoin(studentsTable, eq(attendanceTable.studentId, studentsTable.id))
    .leftJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .leftJoin(subjectsTable, eq(attendanceTable.subjectId, subjectsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  res.json(rows.map((r) => ({
    ...r,
    percentage: Number(r.percentage),
    updatedAt: r.updatedAt?.toISOString() ?? null,
  })));
});

router.post("/attendance", requireAuth, async (req, res) => {
  const parsed = CreateAttendanceBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const percentage = parsed.data.totalClasses > 0
    ? (parsed.data.attendedClasses / parsed.data.totalClasses) * 100
    : 0;
  const [att] = await db.insert(attendanceTable).values({
    ...parsed.data,
    percentage: String(percentage.toFixed(2)),
    updatedBy: req.session.userId,
  }).returning();
  res.status(201).json({ ...att, percentage: Number(att.percentage), updatedAt: att.updatedAt?.toISOString() ?? null, studentName: null, subjectName: null });
});

router.put("/attendance/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const parsed = CreateAttendanceBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const percentage = parsed.data.totalClasses > 0
    ? (parsed.data.attendedClasses / parsed.data.totalClasses) * 100
    : 0;
  const [att] = await db.update(attendanceTable).set({
    ...parsed.data,
    percentage: String(percentage.toFixed(2)),
    updatedBy: req.session.userId,
    updatedAt: new Date(),
  }).where(eq(attendanceTable.id, id)).returning();
  if (!att) { res.status(404).json({ message: "Not found" }); return; }
  res.json({ ...att, percentage: Number(att.percentage), updatedAt: att.updatedAt?.toISOString() ?? null, studentName: null, subjectName: null });
});

export default router;
