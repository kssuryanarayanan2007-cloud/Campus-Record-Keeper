import { Router } from "express";
import { db } from "@workspace/db";
import { departmentsTable, studentsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { CreateDepartmentBody } from "@workspace/api-zod";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

router.get("/departments", async (_req, res) => {
  const depts = await db.select().from(departmentsTable);
  const counts = await db
    .select({ deptId: studentsTable.departmentId, cnt: count() })
    .from(studentsTable)
    .groupBy(studentsTable.departmentId);

  const countMap = new Map(counts.map((c) => [c.deptId, Number(c.cnt)]));

  res.json(depts.map((d) => ({ ...d, studentCount: countMap.get(d.id) ?? 0 })));
});

router.post("/departments", requireRole("admin"), async (req, res) => {
  const parsed = CreateDepartmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid body" });
    return;
  }
  const [dept] = await db.insert(departmentsTable).values(parsed.data).returning();
  res.status(201).json({ ...dept, studentCount: 0 });
});

router.get("/departments/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [dept] = await db.select().from(departmentsTable).where(eq(departmentsTable.id, id)).limit(1);
  if (!dept) { res.status(404).json({ message: "Not found" }); return; }
  res.json({ ...dept, studentCount: 0 });
});

router.put("/departments/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = CreateDepartmentBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [dept] = await db.update(departmentsTable).set(parsed.data).where(eq(departmentsTable.id, id)).returning();
  if (!dept) { res.status(404).json({ message: "Not found" }); return; }
  res.json({ ...dept, studentCount: 0 });
});

router.delete("/departments/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(departmentsTable).where(eq(departmentsTable.id, id));
  res.json({ message: "Deleted" });
});

export default router;
