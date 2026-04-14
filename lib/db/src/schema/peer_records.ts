import { pgTable, serial, integer, text, numeric, date, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";

export const peerTypeEnum = pgEnum("peer_type", [
  "peer-tutoring", "club", "mentoring", "team-project", "peer-evaluation", "other"
]);

export const peerRecordsTable = pgTable("peer_records", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  activityName: text("activity_name").notNull(),
  peerType: peerTypeEnum("peer_type").notNull(),
  remarks: text("remarks"),
  points: numeric("points", { precision: 5, scale: 2 }),
  date: date("date"),
  updatedBy: integer("updated_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPeerRecordSchema = createInsertSchema(peerRecordsTable).omit({ id: true, createdAt: true });
export type InsertPeerRecord = z.infer<typeof insertPeerRecordSchema>;
export type PeerRecord = typeof peerRecordsTable.$inferSelect;
