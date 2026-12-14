import { z } from "zod";

export const studentDetailsLookupSchema = z.object({
  universityRollNo: z
    .string()
    .trim()
    .min(1, "University roll number is required"),
  mobileNo: z.string().trim().min(1, "Mobile number is required"),
  dateOfBirth: z.string().trim().min(1, "Date of birth is required"),
});

export type StudentDetailsLookup = z.infer<typeof studentDetailsLookupSchema>;
