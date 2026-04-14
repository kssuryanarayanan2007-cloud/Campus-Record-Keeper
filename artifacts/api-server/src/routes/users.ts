import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateUserBody, UpdateUserBody, GetUsersQueryParams } from "@workspace/api-zod";
import { requireRole } from "../middlewares/auth";
import bcrypt from "bcryptjs";

const router = Router();

function formatUser(u: typeof usersTable.$inferSelect) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    status: u.status,
    createdAt: u.createdAt.toISOString(),
  };
}

router.get("/users", requireRole("admin"), async (req, res) => {
  const qp = GetUsersQueryParams.safeParse(req.query);
  const role = qp.success ? qp.data.role : undefined;
  const rows = role
    ? await db.select().from(usersTable).where(eq(usersTable.role, role))
    : await db.select().from(usersTable);
  res.json(rows.map(formatUser));
});

router.post("/users", requireRole("admin"), async (req, res) => {
  const parsed = CreateUserBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const [user] = await db.insert(usersTable).values({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone ?? null,
    passwordHash,
    role: parsed.data.role,
    status: "active",
  }).returning();
  res.status(201).json(formatUser(user));
});

router.get("/users/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!user) { res.status(404).json({ message: "Not found" }); return; }
  res.json(formatUser(user));
});

router.put("/users/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  const parsed = UpdateUserBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ message: "Invalid body" }); return; }
  const [user] = await db.update(usersTable).set(parsed.data).where(eq(usersTable.id, id)).returning();
  if (!user) { res.status(404).json({ message: "Not found" }); return; }
  res.json(formatUser(user));
});

router.delete("/users/:id", requireRole("admin"), async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(usersTable).where(eq(usersTable.id, id));
  res.json({ message: "Deleted" });
});

export default router;
