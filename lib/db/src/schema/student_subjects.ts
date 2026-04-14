import { pgTable, serial, integer, text } from "drizzle-orm/pg-core";
import { studentsTable } from "./students";
import { subjectsTable } from "./subjects";

export const studentSubjectsTable = pgTable("student_subjects", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  subjectId: integer("subject_id").notNull().references(() => subjectsTable.id),
  academicYear: text("academic_year"),
  semester: integer("semester"),
  status: text("status").notNull().default("enrolled"),
});

export type StudentSubject = typeof studentSubjectsTable.$inferSelect;
