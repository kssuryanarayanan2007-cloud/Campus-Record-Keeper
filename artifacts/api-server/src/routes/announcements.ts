import { Router } from "express";
import { db } from "@workspace/db";
import { announcementsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateAnnouncementBody, GetAnnouncementsQueryParams } from "@workspace/api-zod";
import { requireRole } from "../middlewares/auth";

const router = Router();

router.get("/announcements", async (req, res) => {
  const qp = GetAnnouncementsQueryParams.safeParse(req.query);
  const targetRole = qp.success ? qp.data.targetRole : undefined;

  const rows = await db
    .select({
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
    .where(targetRole ? eq(announcementsTable.targetRole, targetRole) : undefined)
    .orderBy(announcementsTable.createdAt);

  res.json(rows.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    createdByName: r.createdByName ?? null,
  })));
});

router.post("/announcements", requireRole("admin"), async (req, res) => {
  const parsed = CreateAnnouncementBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [ann] = await db.insert(announcementsTable).values({
    ...parsed.data,
    createdBy: req.session.userId,
  }).returning();
  res.status(201).json({ ...ann, createdAt: ann.createdAt.toISOString(), createdByName: null });
});

router.put("/announcements/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = CreateAnnouncementBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [ann] = await db.update(announcementsTable).set(parsed.data).where(eq(announcementsTable.id, id)).returning();
  if (!ann) { res.status(404).json({ message: "Not found" }); return; }
  res.json({ ...ann, createdAt: ann.createdAt.toISOString(), createdByName: null });
});

router.delete("/announcements/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(announcementsTable).where(eq(announcementsTable.id, id));
  res.json({ message: "Deleted" });
});

export default router;
