import { pgTable, serial, integer, text, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { departmentsTable } from "./departments";
import { coursesTable } from "./courses";

export const studentsTable = pgTable("students", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  registerNo: text("register_no").notNull().unique(),
  departmentId: integer("department_id").references(() => departmentsTable.id),
  courseId: integer("course_id").references(() => coursesTable.id),
  year: integer("year"),
  semester: integer("semester"),
  dob: date("dob"),
  gender: text("gender"),
  address: text("address"),
  admissionYear: integer("admission_year"),
  guardianName: text("guardian_name"),
  guardianPhone: text("guardian_phone"),
});

export const insertStudentSchema = createInsertSchema(studentsTable).omit({ id: true });
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof studentsTable.$inferSelect;
