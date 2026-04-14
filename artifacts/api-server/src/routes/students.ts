import { Router } from "express";
import { db } from "@workspace/db";
import {
  studentsTable, usersTable, departmentsTable, coursesTable,
  subjectsTable, studentSubjectsTable
} from "@workspace/db";
import { eq, and, ilike, or } from "drizzle-orm";
import { UpdateStudentBody, GetStudentsQueryParams } from "@workspace/api-zod";

const router = Router();

function formatStudent(row: {
  id: number; userId: number; registerNo: string;
  departmentId: number | null; courseId: number | null;
  year: number | null; semester: number | null; dob: string | null;
  gender: string | null; address: string | null; admissionYear: number | null;
  guardianName: string | null; guardianPhone: string | null;
  name: string; email: string; phone: string | null; status: string;
  departmentName: string | null; courseName: string | null;
}) {
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    email: row.email,
    registerNo: row.registerNo,
    departmentId: row.departmentId,
    departmentName: row.departmentName,
    courseId: row.courseId,
    courseName: row.courseName,
    year: row.year,
    semester: row.semester,
    dob: row.dob,
    gender: row.gender,
    address: row.address,
    admissionYear: row.admissionYear,
    guardianName: row.guardianName,
    guardianPhone: row.guardianPhone,
    status: row.status,
  };
}

router.get("/students", async (req, res) => {
  const qp = GetStudentsQueryParams.safeParse(req.query);
  const deptId = qp.success ? qp.data.departmentId : undefined;
  const search = qp.success ? qp.data.search : undefined;

  const conditions = [];
  if (deptId) conditions.push(eq(studentsTable.departmentId, deptId));
  if (search) conditions.push(or(ilike(usersTable.name, `%${search}%`), ilike(studentsTable.registerNo, `%${search}%`)));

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
      phone: usersTable.phone,
      status: usersTable.status,
      departmentName: departmentsTable.name,
      courseName: coursesTable.name,
    })
    .from(studentsTable)
    .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .leftJoin(departmentsTable, eq(studentsTable.departmentId, departmentsTable.id))
    .leftJoin(coursesTable, eq(studentsTable.courseId, coursesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  res.json(rows.map(formatStudent));
});

router.get("/students/:id", async (req, res) => {
  const id = Number(req.params.id);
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
      phone: usersTable.phone,
      status: usersTable.status,
      departmentName: departmentsTable.name,
      courseName: coursesTable.name,
    })
    .from(studentsTable)
    .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .leftJoin(departmentsTable, eq(studentsTable.departmentId, departmentsTable.id))
    .leftJoin(coursesTable, eq(studentsTable.courseId, coursesTable.id))
    .where(eq(studentsTable.id, id))
    .limit(1);
  if (!rows[0]) { res.status(404).json({ message: "Not found" }); return; }
  res.json(formatStudent(rows[0]));
});

router.put("/students/:id", async (req, res) => {
  const id = Number(req.params.id);
  const parsed = UpdateStudentBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [updated] = await db.update(studentsTable).set(parsed.data).where(eq(studentsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ message: "Not found" }); return; }
  res.json({ ...updated, name: "", email: "", status: "active", departmentName: null, courseName: null });
});

router.get("/students/:id/subjects", async (req, res) => {
  const id = Number(req.params.id);
  const rows = await db
    .select({
      id: subjectsTable.id,
      name: subjectsTable.name,
      code: subjectsTable.code,
      semester: subjectsTable.semester,
      credits: subjectsTable.credits,
      departmentId: subjectsTable.departmentId,
      departmentName: departmentsTable.name,
    })
    .from(studentSubjectsTable)
    .innerJoin(subjectsTable, eq(studentSubjectsTable.subjectId, subjectsTable.id))
    .leftJoin(departmentsTable, eq(subjectsTable.departmentId, departmentsTable.id))
    .where(eq(studentSubjectsTable.studentId, id));
  res.json(rows);
});

export default router;
