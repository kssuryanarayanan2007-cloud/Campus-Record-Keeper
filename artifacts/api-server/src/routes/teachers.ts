import { Router } from "express";
import { db } from "@workspace/db";
import {
  teachersTable, usersTable, departmentsTable, studentsTable
} from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateTeacherBody, GetTeachersQueryParams } from "@workspace/api-zod";
import { requireRole } from "../middlewares/auth";
import bcrypt from "bcryptjs";

const router = Router();

function formatTeacher(row: {
  id: number; userId: number; employeeId: string;
  departmentId: number | null; designation: string | null; specialization: string | null;
  name: string; email: string; status: string; departmentName: string | null;
}) {
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    email: row.email,
    employeeId: row.employeeId,
    departmentId: row.departmentId,
    departmentName: row.departmentName,
    designation: row.designation,
    specialization: row.specialization,
    status: row.status,
  };
}

router.get("/teachers", async (req, res) => {
  const qp = GetTeachersQueryParams.safeParse(req.query);
  const deptId = qp.success ? qp.data.departmentId : undefined;

  const rows = await db
    .select({
      id: teachersTable.id,
      userId: teachersTable.userId,
      employeeId: teachersTable.employeeId,
      departmentId: teachersTable.departmentId,
      designation: teachersTable.designation,
      specialization: teachersTable.specialization,
      name: usersTable.name,
      email: usersTable.email,
      status: usersTable.status,
      departmentName: departmentsTable.name,
    })
    .from(teachersTable)
    .innerJoin(usersTable, eq(teachersTable.userId, usersTable.id))
    .leftJoin(departmentsTable, eq(teachersTable.departmentId, departmentsTable.id))
    .where(deptId ? eq(teachersTable.departmentId, deptId) : undefined);

  res.json(rows.map(formatTeacher));
});

router.post("/teachers", requireRole("admin"), async (req, res) => {
  const parsed = CreateTeacherBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const [user] = await db.insert(usersTable).values({
    name: parsed.data.name,
    email: parsed.data.email,
    passwordHash,
    role: "teacher",
    status: "active",
  }).returning();

  const [teacher] = await db.insert(teachersTable).values({
    userId: user.id,
    employeeId: parsed.data.employeeId,
    departmentId: parsed.data.departmentId ?? null,
    designation: parsed.data.designation ?? null,
    specialization: parsed.data.specialization ?? null,
  }).returning();

  res.status(201).json({
    id: teacher.id,
    userId: teacher.userId,
    name: user.name,
    email: user.email,
    employeeId: teacher.employeeId,
    departmentId: teacher.departmentId,
    departmentName: null,
    designation: teacher.designation,
    specialization: teacher.specialization,
    status: user.status,
  });
});

router.get("/teachers/:id", async (req, res) => {
  const id = Number(req.params.id);
  const rows = await db
    .select({
      id: teachersTable.id,
      userId: teachersTable.userId,
      employeeId: teachersTable.employeeId,
      departmentId: teachersTable.departmentId,
      designation: teachersTable.designation,
      specialization: teachersTable.specialization,
      name: usersTable.name,
      email: usersTable.email,
      status: usersTable.status,
      departmentName: departmentsTable.name,
    })
    .from(teachersTable)
    .innerJoin(usersTable, eq(teachersTable.userId, usersTable.id))
    .leftJoin(departmentsTable, eq(teachersTable.departmentId, departmentsTable.id))
    .where(eq(teachersTable.id, id))
    .limit(1);
  if (!rows[0]) { res.status(404).json({ message: "Not found" }); return; }
  res.json(formatTeacher(rows[0]));
});

router.put("/teachers/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = CreateTeacherBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [teacher] = await db.update(teachersTable).set({
    departmentId: parsed.data.departmentId ?? null,
    designation: parsed.data.designation ?? null,
    specialization: parsed.data.specialization ?? null,
  }).where(eq(teachersTable.id, id)).returning();
  if (!teacher) { res.status(404).json({ message: "Not found" }); return; }
  res.json({ ...teacher, name: parsed.data.name, email: parsed.data.email, status: "active", departmentName: null });
});

router.delete("/teachers/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(teachersTable).where(eq(teachersTable.id, id));
  res.json({ message: "Deleted" });
});

router.get("/teachers/:id/students", async (req, res) => {
  const teacherId = Number(req.params.id);
  const teacherRows = await db.select().from(teachersTable).where(eq(teachersTable.id, teacherId)).limit(1);
  const teacher = teacherRows[0];
  if (!teacher) { res.status(404).json({ message: "Not found" }); return; }

  const conditions = teacher.departmentId
    ? [eq(studentsTable.departmentId, teacher.departmentId)]
    : [];

  const rows = await db
    .select({
      id: studentsTable.id,
      userId: studentsTable.userId,
      registerNo: studentsTable.registerNo,
      departmentId: studentsTable.departmentId,
      courseId: studentsTable.courseId,
      year: studentsTable.year,
      semester: studentsTable.semester,
      dob: studentsTable.dob,
      gender: studentsTable.gender,
      address: studentsTable.address,
      admissionYear: studentsTable.admissionYear,
      guardianName: studentsTable.guardianName,
      guardianPhone: studentsTable.guardianPhone,
      name: usersTable.name,
      email: usersTable.email,
      status: usersTable.status,
      departmentName: departmentsTable.name,
    })
    .from(studentsTable)
    .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .leftJoin(departmentsTable, eq(studentsTable.departmentId, departmentsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  res.json(rows.map((r) => ({ ...r, courseName: null })));
});

export default router;
