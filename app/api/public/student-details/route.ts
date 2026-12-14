import { isValidDate } from "./date";
import { lookupStudentDetails } from "./lookup";
import { studentDetailsLookupSchema } from "./schema";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { success: false, message: "Invalid JSON body" },
      { status: 400, headers: noStore },
    );
  }

  const parsed = studentDetailsLookupSchema.safeParse(body);
  if (!parsed.success || !isValidDate(parsed.data.dateOfBirth)) {
    return Response.json(
      {
        success: false,
        message:
          "universityRollNo, mobileNo, and a valid dateOfBirth are required",
      },
      { status: 400, headers: noStore },
    );
  }

  try {
    const result = await lookupStudentDetails(parsed.data);
    if (result.kind === "not_found") {
      return Response.json(
        { success: false, message: "No matching student found" },
        { status: 404, headers: noStore },
      );
    }
    if (result.kind === "ambiguous") {
      return Response.json(
        {
          success: false,
          message: "Multiple student records match these details",
        },
        { status: 409, headers: noStore },
      );
    }
    return Response.json(
      { success: true, data: result.data },
      { headers: noStore },
    );
  } catch (error) {
    console.error("Student details lookup failed", error);
    return Response.json(
      { success: false, message: "Unable to retrieve student details" },
      { status: 500, headers: noStore },
    );
  }
}
