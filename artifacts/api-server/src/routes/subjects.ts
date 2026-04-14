import { Router } from "express";
import { db } from "@workspace/db";
import { subjectsTable, departmentsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateSubjectBody, GetSubjectsQueryParams } from "@workspace/api-zod";
import { requireRole } from "../middlewares/auth";

const router = Router();

router.get("/subjects", async (req, res) => {
  const qp = GetSubjectsQueryParams.safeParse(req.query);
  const deptId = qp.success ? qp.data.departmentId : undefined;
  const sem = qp.success ? qp.data.semester : undefined;

  const conditions = [];
  if (deptId) conditions.push(eq(subjectsTable.departmentId, deptId));
  if (sem) conditions.push(eq(subjectsTable.semester, sem));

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
    .from(subjectsTable)
    .leftJoin(departmentsTable, eq(subjectsTable.departmentId, departmentsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined);
  res.json(rows);
});

router.post("/subjects", requireRole("admin"), async (req, res) => {
  const parsed = CreateSubjectBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [sub] = await db.insert(subjectsTable).values(parsed.data).returning();
  res.status(201).json({ ...sub, departmentName: null });
});

router.get("/subjects/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [sub] = await db.select().from(subjectsTable).where(eq(subjectsTable.id, id)).limit(1);
  if (!sub) { res.status(404).json({ message: "Not found" }); return; }
  res.json({ ...sub, departmentName: null });
});

router.put("/subjects/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = CreateSubjectBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [sub] = await db.update(subjectsTable).set(parsed.data).where(eq(subjectsTable.id, id)).returning();
  if (!sub) { res.status(404).json({ message: "Not found" }); return; }
  res.json({ ...sub, departmentName: null });
});

router.delete("/subjects/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(subjectsTable).where(eq(subjectsTable.id, id));
  res.json({ message: "Deleted" });
});

export default router;
