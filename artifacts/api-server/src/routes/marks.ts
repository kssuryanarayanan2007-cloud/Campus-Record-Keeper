import { Router } from "express";
import { db } from "@workspace/db";
import { marksTable, studentsTable, subjectsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateMarksBody, GetMarksQueryParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router = Router();

function computeGrade(total: number): string {
  if (total >= 90) return "O";
  if (total >= 80) return "A+";
  if (total >= 70) return "A";
  if (total >= 60) return "B+";
  if (total >= 50) return "B";
  if (total >= 40) return "C";
  return "F";
}

router.get("/marks", requireAuth, async (req, res) => {
  const qp = GetMarksQueryParams.safeParse(req.query);
  const studentId = qp.success ? qp.data.studentId : undefined;
  const subjectId = qp.success ? qp.data.subjectId : undefined;

  const conditions = [];
  if (studentId) conditions.push(eq(marksTable.studentId, studentId));
  if (subjectId) conditions.push(eq(marksTable.subjectId, subjectId));

  const rows = await db
    .select({
      id: marksTable.id,
      studentId: marksTable.studentId,
      subjectId: marksTable.subjectId,
      internal1: marksTable.internal1,
      internal2: marksTable.internal2,
      assignment: marksTable.assignment,
      modelExam: marksTable.modelExam,
      semesterExam: marksTable.semesterExam,
      total: marksTable.total,
      grade: marksTable.grade,
      updatedBy: marksTable.updatedBy,
      updatedAt: marksTable.updatedAt,
      studentName: usersTable.name,
      subjectName: subjectsTable.name,
    })
    .from(marksTable)
    .leftJoin(studentsTable, eq(marksTable.studentId, studentsTable.id))
    .leftJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .leftJoin(subjectsTable, eq(marksTable.subjectId, subjectsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  res.json(rows.map((r) => ({
    ...r,
    internal1: r.internal1 ? Number(r.internal1) : null,
    internal2: r.internal2 ? Number(r.internal2) : null,
    assignment: r.assignment ? Number(r.assignment) : null,
    modelExam: r.modelExam ? Number(r.modelExam) : null,
    semesterExam: r.semesterExam ? Number(r.semesterExam) : null,
    total: r.total ? Number(r.total) : null,
    updatedAt: r.updatedAt?.toISOString() ?? null,
  })));
});

router.post("/marks", requireAuth, async (req, res) => {
  const parsed = CreateMarksBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }

  const totalVal = [parsed.data.internal1, parsed.data.internal2, parsed.data.assignment, parsed.data.modelExam, parsed.data.semesterExam]
    .filter((v) => v != null)
    .reduce((a, b) => a + (b ?? 0), 0);

  const grade = computeGrade(totalVal);

  const [m] = await db.insert(marksTable).values({
    studentId: parsed.data.studentId,
    subjectId: parsed.data.subjectId,
    internal1: parsed.data.internal1 != null ? String(parsed.data.internal1) : null,
    internal2: parsed.data.internal2 != null ? String(parsed.data.internal2) : null,
    assignment: parsed.data.assignment != null ? String(parsed.data.assignment) : null,
    modelExam: parsed.data.modelExam != null ? String(parsed.data.modelExam) : null,
    semesterExam: parsed.data.semesterExam != null ? String(parsed.data.semesterExam) : null,
    total: String(totalVal),
    grade,
    updatedBy: req.session.userId,
  }).returning();

  res.status(201).json({
    ...m,
    internal1: m.internal1 ? Number(m.internal1) : null,
    internal2: m.internal2 ? Number(m.internal2) : null,
    assignment: m.assignment ? Number(m.assignment) : null,
    modelExam: m.modelExam ? Number(m.modelExam) : null,
    semesterExam: m.semesterExam ? Number(m.semesterExam) : null,
    total: m.total ? Number(m.total) : null,
    updatedAt: m.updatedAt?.toISOString() ?? null,
    studentName: null,
    subjectName: null,
  });
});

router.put("/marks/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const parsed = CreateMarksBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }

  const totalVal = [parsed.data.internal1, parsed.data.internal2, parsed.data.assignment, parsed.data.modelExam, parsed.data.semesterExam]
    .filter((v) => v != null)
    .reduce((a, b) => a + (b ?? 0), 0);
  const grade = computeGrade(totalVal);

  const [m] = await db.update(marksTable).set({
    studentId: parsed.data.studentId,
    subjectId: parsed.data.subjectId,
    internal1: parsed.data.internal1 != null ? String(parsed.data.internal1) : null,
    internal2: parsed.data.internal2 != null ? String(parsed.data.internal2) : null,
    assignment: parsed.data.assignment != null ? String(parsed.data.assignment) : null,
    modelExam: parsed.data.modelExam != null ? String(parsed.data.modelExam) : null,
    semesterExam: parsed.data.semesterExam != null ? String(parsed.data.semesterExam) : null,
    total: String(totalVal),
    grade,
    updatedBy: req.session.userId,
    updatedAt: new Date(),
  }).where(eq(marksTable.id, id)).returning();

  if (!m) { res.status(404).json({ message: "Not found" }); return; }
  res.json({
    ...m,
    internal1: m.internal1 ? Number(m.internal1) : null,
    internal2: m.internal2 ? Number(m.internal2) : null,
    assignment: m.assignment ? Number(m.assignment) : null,
    modelExam: m.modelExam ? Number(m.modelExam) : null,
    semesterExam: m.semesterExam ? Number(m.semesterExam) : null,
    total: m.total ? Number(m.total) : null,
    updatedAt: m.updatedAt?.toISOString() ?? null,
    studentName: null,
    subjectName: null,
  });
});

export default router;
