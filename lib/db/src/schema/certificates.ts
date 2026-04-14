import { pgTable, serial, integer, text, numeric, date, timestamp, pgEnum, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";

export const certificateStatusEnum = pgEnum("certificate_status", ["pending", "approved", "issued", "revoked"]);

export const certificatesTable = pgTable("certificates", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  certificateNo: text("certificate_no").notNull().unique(),
  semester: integer("semester").notNull(),
  academicYear: text("academic_year").notNull(),
  totalCredits: numeric("total_credits", { precision: 5, scale: 2 }),
  issueDate: date("issue_date"),
  approvedBy: integer("approved_by"),
  status: certificateStatusEnum("status").notNull().default("pending"),
  subjects: jsonb("subjects"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCertificateSchema = createInsertSchema(certificatesTable).omit({ id: true, createdAt: true });
export type InsertCertificate = z.infer<typeof insertCertificateSchema>;
export type Certificate = typeof certificatesTable.$inferSelect;
