import { Router } from "express";
import { db } from "@workspace/db";
import { applicationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateApplicationBody, UpdateApplicationBody, GetApplicationsQueryParams } from "@workspace/api-zod";
import { requireRole } from "../middlewares/auth";

const router = Router();

function formatApp(app: typeof applicationsTable.$inferSelect) {
  return {
    ...app,
    submittedAt: app.submittedAt.toISOString(),
    reviewedAt: app.reviewedAt?.toISOString() ?? null,
  };
}

router.get("/applications", requireRole("admin"), async (req, res) => {
  const qp = GetApplicationsQueryParams.safeParse(req.query);
  const status = qp.success ? qp.data.status : undefined;

  const rows = status
    ? await db.select().from(applicationsTable).where(eq(applicationsTable.status, status))
    : await db.select().from(applicationsTable).orderBy(applicationsTable.submittedAt);

  res.json(rows.map(formatApp));
});

router.post("/applications", async (req, res) => {
  const parsed = CreateApplicationBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [app] = await db.insert(applicationsTable).values({
    ...parsed.data,
    status: "pending",
  }).returning();
  res.status(201).json(formatApp(app));
});

router.get("/applications/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  const [app] = await db.select().from(applicationsTable).where(eq(applicationsTable.id, id)).limit(1);
  if (!app) { res.status(404).json({ message: "Not found" }); return; }
  res.json(formatApp(app));
});

router.put("/applications/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = UpdateApplicationBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [app] = await db.update(applicationsTable).set({
    ...parsed.data,
    reviewedAt: new Date(),
  }).where(eq(applicationsTable.id, id)).returning();
  if (!app) { res.status(404).json({ message: "Not found" }); return; }
  res.json(formatApp(app));
});

export default router;
