import { pgTable, serial, integer, text, numeric, date, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";

export const learningCategoryEnum = pgEnum("learning_category", [
  "workshop", "online-course", "lab", "mini-project", "seminar", "internship", "skill-badge", "other"
]);

export const learningRecordsTable = pgTable("learning_records", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  title: text("title").notNull(),
  category: learningCategoryEnum("category").notNull(),
  description: text("description"),
  score: numeric("score", { precision: 5, scale: 2 }),
  date: date("date"),
  addedBy: integer("added_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLearningRecordSchema = createInsertSchema(learningRecordsTable).omit({ id: true, createdAt: true });
export type InsertLearningRecord = z.infer<typeof insertLearningRecordSchema>;
export type LearningRecord = typeof learningRecordsTable.$inferSelect;
