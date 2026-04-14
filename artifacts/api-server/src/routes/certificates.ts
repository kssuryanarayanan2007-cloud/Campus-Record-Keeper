import { Router } from "express";
import { db } from "@workspace/db";
import {
  certificatesTable, studentsTable, usersTable, departmentsTable
} from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateCertificateBody, UpdateCertificateBody, GetCertificatesQueryParams } from "@workspace/api-zod";
import { requireAuth, requireRole } from "../middlewares/auth";
import { and } from "drizzle-orm";

const router = Router();

function generateCertNo(): string {
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `CERT-${year}-${random}`;
}

function formatCert(row: {
  id: number;
  studentId: number;
  certificateNo: string;
  semester: number;
  academicYear: string;
  totalCredits: string | null;
  issueDate: string | null;
  approvedBy: number | null;
  status: string;
  subjects: unknown;
  createdAt: Date | null;
  studentName?: string | null;
  registerNo?: string;
  departmentName?: string | null;
  approvedByName?: string | null;
}) {
  return {
    id: row.id,
    studentId: row.studentId,
    certificateNo: row.certificateNo,
    semester: row.semester,
    academicYear: row.academicYear,
    totalCredits: row.totalCredits ? Number(row.totalCredits) : null,
    issueDate: row.issueDate,
    approvedBy: row.approvedBy,
    approvedByName: row.approvedByName ?? null,
    status: row.status,
    subjects: row.subjects as {name: string; code: string; credits: number}[] | null,
    studentName: row.studentName ?? null,
    registerNo: row.registerNo ?? null,
    departmentName: row.departmentName ?? null,
  };
}

router.get("/certificates", requireAuth, async (req, res) => {
  const qp = GetCertificatesQueryParams.safeParse(req.query);
  const studentId = qp.success ? qp.data.studentId : undefined;
  const status = qp.success ? qp.data.status : undefined;

  const conditions = [];
  if (studentId) conditions.push(eq(certificatesTable.studentId, studentId));
  if (status) conditions.push(eq(certificatesTable.status, status));

  const rows = await db
    .select({
      id: certificatesTable.id,
      studentId: certificatesTable.studentId,
      certificateNo: certificatesTable.certificateNo,
      semester: certificatesTable.semester,
      academicYear: certificatesTable.academicYear,
      totalCredits: certificatesTable.totalCredits,
      issueDate: certificatesTable.issueDate,
      approvedBy: certificatesTable.approvedBy,
      status: certificatesTable.status,
      subjects: certificatesTable.subjects,
      createdAt: certificatesTable.createdAt,
      studentName: usersTable.name,
      registerNo: studentsTable.registerNo,
      departmentName: departmentsTable.name,
    })
    .from(certificatesTable)
    .leftJoin(studentsTable, eq(certificatesTable.studentId, studentsTable.id))
    .leftJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .leftJoin(departmentsTable, eq(studentsTable.departmentId, departmentsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  res.json(rows.map((r) => formatCert({ ...r, approvedByName: null })));
});

router.post("/certificates", requireRole("admin", "teacher"), async (req, res) => {
  const parsed = CreateCertificateBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }

  const certNo = generateCertNo();
  const [cert] = await db.insert(certificatesTable).values({
    studentId: parsed.data.studentId,
    certificateNo: certNo,
    semester: parsed.data.semester,
    academicYear: parsed.data.academicYear,
    status: "pending",
  }).returning();
  res.status(201).json(formatCert({ ...cert, studentName: null, registerNo: undefined, departmentName: null, approvedByName: null }));
});

router.get("/certificates/verify/:certificateNo", async (req, res) => {
  const certNo = req.params.certificateNo;
  const rows = await db
    .select({
      id: certificatesTable.id,
      studentId: certificatesTable.studentId,
      certificateNo: certificatesTable.certificateNo,
      semester: certificatesTable.semester,
      academicYear: certificatesTable.academicYear,
      totalCredits: certificatesTable.totalCredits,
      issueDate: certificatesTable.issueDate,
      approvedBy: certificatesTable.approvedBy,
      status: certificatesTable.status,
      subjects: certificatesTable.subjects,
      createdAt: certificatesTable.createdAt,
      studentName: usersTable.name,
      registerNo: studentsTable.registerNo,
      departmentName: departmentsTable.name,
    })
    .from(certificatesTable)
    .leftJoin(studentsTable, eq(certificatesTable.studentId, studentsTable.id))
    .leftJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .leftJoin(departmentsTable, eq(studentsTable.departmentId, departmentsTable.id))
    .where(eq(certificatesTable.certificateNo, certNo))
    .limit(1);

  const cert = rows[0];
  if (!cert || cert.status !== "issued") {
    res.json({ valid: false, certificate: null, message: "Certificate not found or not issued" });
    return;
  }
  res.json({ valid: true, certificate: formatCert({ ...cert, approvedByName: null }), message: "Certificate is valid" });
});

router.get("/certificates/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const rows = await db
    .select({
      id: certificatesTable.id,
      studentId: certificatesTable.studentId,
      certificateNo: certificatesTable.certificateNo,
      semester: certificatesTable.semester,
      academicYear: certificatesTable.academicYear,
      totalCredits: certificatesTable.totalCredits,
      issueDate: certificatesTable.issueDate,
      approvedBy: certificatesTable.approvedBy,
      status: certificatesTable.status,
      subjects: certificatesTable.subjects,
      createdAt: certificatesTable.createdAt,
      studentName: usersTable.name,
      registerNo: studentsTable.registerNo,
      departmentName: departmentsTable.name,
    })
    .from(certificatesTable)
    .leftJoin(studentsTable, eq(certificatesTable.studentId, studentsTable.id))
    .leftJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .leftJoin(departmentsTable, eq(studentsTable.departmentId, departmentsTable.id))
    .where(eq(certificatesTable.id, id))
    .limit(1);
  if (!rows[0]) { res.status(404).json({ message: "Not found" }); return; }
  res.json(formatCert({ ...rows[0], approvedByName: null }));
});

router.put("/certificates/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = UpdateCertificateBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }

  const updateData: {status: string; approvedBy?: number; issueDate?: string} = { status: parsed.data.status };
  if (parsed.data.status === "issued" || parsed.data.status === "approved") {
    updateData.approvedBy = req.session.userId;
    if (parsed.data.status === "issued") {
      updateData.issueDate = new Date().toISOString().split("T")[0];
    }
  }

  const [cert] = await db.update(certificatesTable).set(updateData).where(eq(certificatesTable.id, id)).returning();
  if (!cert) { res.status(404).json({ message: "Not found" }); return; }
  res.json(formatCert({ ...cert, studentName: null, registerNo: undefined, departmentName: null, approvedByName: null }));
});

export default router;
