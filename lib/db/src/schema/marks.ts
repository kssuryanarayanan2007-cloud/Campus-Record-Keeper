import { pgTable, serial, integer, numeric, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";
import { subjectsTable } from "./subjects";

export const marksTable = pgTable("marks", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  subjectId: integer("subject_id").notNull().references(() => subjectsTable.id),
  internal1: numeric("internal1", { precision: 5, scale: 2 }),
  internal2: numeric("internal2", { precision: 5, scale: 2 }),
  assignment: numeric("assignment", { precision: 5, scale: 2 }),
  modelExam: numeric("model_exam", { precision: 5, scale: 2 }),
  semesterExam: numeric("semester_exam", { precision: 5, scale: 2 }),
  total: numeric("total", { precision: 5, scale: 2 }),
  grade: text("grade"),
  updatedBy: integer("updated_by"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMarksSchema = createInsertSchema(marksTable).omit({ id: true, updatedAt: true });
export type InsertMarks = z.infer<typeof insertMarksSchema>;
export type Marks = typeof marksTable.$inferSelect;
