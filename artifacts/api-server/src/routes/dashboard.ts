import { Router } from "express";
import { db } from "@workspace/db";
import {
  studentsTable, teachersTable, applicationsTable, certificatesTable,
  announcementsTable, attendanceTable, marksTable, learningRecordsTable,
  peerRecordsTable, departmentsTable, coursesTable, usersTable,
  studentSubjectsTable, subjectsTable
} from "@workspace/db";
import { eq, count, lt, and, or, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.get("/dashboard/admin-stats", requireAuth, async (_req, res) => {
  const [studentCount] = await db.select({ cnt: count() }).from(studentsTable);
  const [teacherCount] = await db.select({ cnt: count() }).from(teachersTable);
  const [deptCount] = await db.select({ cnt: count() }).from(departmentsTable);
  const [pendingApps] = await db.select({ cnt: count() }).from(applicationsTable)
    .where(eq(applicationsTable.status, "pending"));
  const [issuedCerts] = await db.select({ cnt: count() }).from(certificatesTable)
    .where(eq(certificatesTable.status, "issued"));

  const lowAttendance = await db.select({ cnt: count() }).from(attendanceTable)
    .where(lt(attendanceTable.percentage, "75"));

  const recentApps = await db.select().from(applicationsTable)
    .orderBy(applicationsTable.submittedAt)
    .limit(5);

  const certStatusRows = await db
    .select({ status: certificatesTable.status, count: count() })
    .from(certificatesTable)
    .groupBy(certificatesTable.status);

  res.json({
    totalStudents: Number(studentCount?.cnt ?? 0),
    totalTeachers: Number(teacherCount?.cnt ?? 0),
    totalDepartments: Number(deptCount?.cnt ?? 0),
    pendingApplications: Number(pendingApps?.cnt ?? 0),
    certificatesIssued: Number(issuedCerts?.cnt ?? 0),
    lowAttendanceCount: Number(lowAttendance[0]?.cnt ?? 0),
    recentApplications: recentApps.map((a) => ({
      ...a,
      submittedAt: a.submittedAt.toISOString(),
      reviewedAt: a.reviewedAt?.toISOString() ?? null,
    })),
    certificatesByStatus: certStatusRows.map((r) => ({ status: r.status, count: Number(r.count) })),
  });
});

router.get("/dashboard/student-summary/:studentId", requireAuth, async (req, res) => {
  const studentId = Number(req.params.studentId);

  const studentRows = await db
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
    .where(eq(studentsTable.id, studentId))
    .limit(1);

  if (!studentRows[0]) { res.status(404).json({ message: "Not found" }); return; }
  const student = studentRows[0];

  const attendanceRows = await db.select({ pct: attendanceTable.percentage })
    .from(attendanceTable).where(eq(attendanceTable.studentId, studentId));

  const attendanceAvg = attendanceRows.length > 0
    ? attendanceRows.reduce((sum, r) => sum + Number(r.pct), 0) / attendanceRows.length
    : 0;

  const [subjectCount] = await db.select({ cnt: count() }).from(studentSubjectsTable)
    .where(eq(studentSubjectsTable.studentId, studentId));

  const subjectRows = await db.select({ credits: subjectsTable.credits })
    .from(studentSubjectsTable)
    .innerJoin(subjectsTable, eq(studentSubjectsTable.subjectId, subjectsTable.id))
    .where(eq(studentSubjectsTable.studentId, studentId));

  const totalCredits = subjectRows.reduce((sum, r) => sum + r.credits, 0);

  const [lrCount] = await db.select({ cnt: count() }).from(learningRecordsTable)
    .where(eq(learningRecordsTable.studentId, studentId));
  const [prCount] = await db.select({ cnt: count() }).from(peerRecordsTable)
    .where(eq(peerRecordsTable.studentId, studentId));
  const [certCount] = await db.select({ cnt: count() }).from(certificatesTable)
    .where(eq(certificatesTable.studentId, studentId));

  const announcements = await db.select({
    id: announcementsTable.id,
    title: announcementsTable.title,
    content: announcementsTable.content,
    targetRole: announcementsTable.targetRole,
    createdBy: announcementsTable.createdBy,
    createdAt: announcementsTable.createdAt,
    createdByName: usersTable.name,
  })
    .from(announcementsTable)
    .leftJoin(usersTable, eq(announcementsTable.createdBy, usersTable.id))
    .where(or(eq(announcementsTable.targetRole, "all"), eq(announcementsTable.targetRole, "student")))
    .limit(5);

  const recentMarks = await db.select({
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
    subjectName: subjectsTable.name,
  })
    .from(marksTable)
    .leftJoin(subjectsTable, eq(marksTable.subjectId, subjectsTable.id))
    .where(eq(marksTable.studentId, studentId))
    .limit(5);

  res.json({
    student: {
      id: student.id, userId: student.userId, name: student.name, email: student.email,
      registerNo: student.registerNo, departmentId: student.departmentId, departmentName: student.departmentName,
      courseId: student.courseId, courseName: student.courseName, year: student.year,
      semester: student.semester, dob: student.dob, gender: student.gender, address: student.address,
      admissionYear: student.admissionYear, guardianName: student.guardianName, guardianPhone: student.guardianPhone,
      status: student.status,
    },
    attendanceAvg,
    subjectCount: Number(subjectCount?.cnt ?? 0),
    totalCredits,
    learningRecordCount: Number(lrCount?.cnt ?? 0),
    peerRecordCount: Number(prCount?.cnt ?? 0),
    certificateCount: Number(certCount?.cnt ?? 0),
    announcements: announcements.map((a) => ({
      ...a, createdAt: a.createdAt.toISOString(), createdByName: a.createdByName ?? null,
    })),
    recentMarks: recentMarks.map((m) => ({
      ...m,
      studentName: null,
      subjectName: m.subjectName ?? null,
      internal1: m.internal1 ? Number(m.internal1) : null,
      internal2: m.internal2 ? Number(m.internal2) : null,
      assignment: m.assignment ? Number(m.assignment) : null,
      modelExam: m.modelExam ? Number(m.modelExam) : null,
      semesterExam: m.semesterExam ? Number(m.semesterExam) : null,
      total: m.total ? Number(m.total) : null,
      updatedAt: m.updatedAt?.toISOString() ?? null,
    })),
  });
});

router.get("/dashboard/teacher-summary/:teacherId", requireAuth, async (req, res) => {
  const teacherId = Number(req.params.teacherId);

  const teacherRows = await db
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
    .where(eq(teachersTable.id, teacherId))
    .limit(1);

  if (!teacherRows[0]) { res.status(404).json({ message: "Not found" }); return; }
  const teacher = teacherRows[0];

  const studentCond = teacher.departmentId
    ? [eq(studentsTable.departmentId, teacher.departmentId)]
    : [];

  const [studentCount] = await db.select({ cnt: count() }).from(studentsTable)
    .where(studentCond.length > 0 ? and(...studentCond) : undefined);

  const [pendingCerts] = await db.select({ cnt: count() }).from(certificatesTable)
    .where(eq(certificatesTable.status, "pending"));

  const recentStudents = await db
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
    .where(studentCond.length > 0 ? and(...studentCond) : undefined)
    .limit(5);

  const announcements = await db.select({
    id: announcementsTable.id,
    title: announcementsTable.title,
    content: announcementsTable.content,
    targetRole: announcementsTable.targetRole,
    createdBy: announcementsTable.createdBy,
    createdAt: announcementsTable.createdAt,
    createdByName: usersTable.name,
  })
    .from(announcementsTable)
    .leftJoin(usersTable, eq(announcementsTable.createdBy, usersTable.id))
    .where(or(eq(announcementsTable.targetRole, "all"), eq(announcementsTable.targetRole, "teacher")))
    .limit(5);

  res.json({
    teacher: {
      id: teacher.id, userId: teacher.userId, name: teacher.name, email: teacher.email,
      employeeId: teacher.employeeId, departmentId: teacher.departmentId, departmentName: teacher.departmentName,
      designation: teacher.designation, specialization: teacher.specialization, status: teacher.status,
    },
    totalStudents: Number(studentCount?.cnt ?? 0),
    pendingAttendanceUpdates: 0,
    pendingCertificateApprovals: Number(pendingCerts?.cnt ?? 0),
    recentStudents: recentStudents.map((s) => ({ ...s, courseName: null })),
    announcements: announcements.map((a) => ({
      ...a, createdAt: a.createdAt.toISOString(), createdByName: a.createdByName ?? null,
    })),
  });
});

router.get("/dashboard/department-stats", requireAuth, async (_req, res) => {
  const depts = await db.select().from(departmentsTable);
  const studentCounts = await db.select({ deptId: studentsTable.departmentId, cnt: count() })
    .from(studentsTable).groupBy(studentsTable.departmentId);
  const teacherCounts = await db.select({ deptId: teachersTable.departmentId, cnt: count() })
    .from(teachersTable).groupBy(teachersTable.departmentId);
  const courseCounts = await db.select({ deptId: coursesTable.departmentId, cnt: count() })
    .from(coursesTable).groupBy(coursesTable.departmentId);

  const scMap = new Map(studentCounts.map((r) => [r.deptId, Number(r.cnt)]));
  const tcMap = new Map(teacherCounts.map((r) => [r.deptId, Number(r.cnt)]));
  const ccMap = new Map(courseCounts.map((r) => [r.deptId, Number(r.cnt)]));

  res.json(depts.map((d) => ({
    departmentId: d.id,
    departmentName: d.name,
    studentCount: scMap.get(d.id) ?? 0,
    teacherCount: tcMap.get(d.id) ?? 0,
    courseCount: ccMap.get(d.id) ?? 0,
  })));
});

export default router;
