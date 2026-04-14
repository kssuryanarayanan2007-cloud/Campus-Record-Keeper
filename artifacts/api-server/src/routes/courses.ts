import { Router } from "express";
import { db } from "@workspace/db";
import { coursesTable, departmentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateCourseBody } from "@workspace/api-zod";
import { requireRole } from "../middlewares/auth";

const router = Router();

router.get("/courses", async (_req, res) => {
  const rows = await db
    .select({
      id: coursesTable.id,
      name: coursesTable.name,
      code: coursesTable.code,
      duration: coursesTable.duration,
      departmentId: coursesTable.departmentId,
      departmentName: departmentsTable.name,
    })
    .from(coursesTable)
    .leftJoin(departmentsTable, eq(coursesTable.departmentId, departmentsTable.id));
  res.json(rows);
});

router.post("/courses", requireRole("admin"), async (req, res) => {
  const parsed = CreateCourseBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [course] = await db.insert(coursesTable).values(parsed.data).returning();
  res.status(201).json({ ...course, departmentName: null });
});

router.get("/courses/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, id)).limit(1);
  if (!course) { res.status(404).json({ message: "Not found" }); return; }
  res.json({ ...course, departmentName: null });
});

router.put("/courses/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = CreateCourseBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [course] = await db.update(coursesTable).set(parsed.data).where(eq(coursesTable.id, id)).returning();
  if (!course) { res.status(404).json({ message: "Not found" }); return; }
  res.json({ ...course, departmentName: null });
});

router.delete("/courses/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(coursesTable).where(eq(coursesTable.id, id));
  res.json({ message: "Deleted" });
});

export default router;
