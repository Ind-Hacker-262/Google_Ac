import { NextResponse } from "next/server";
import { validateSubmission } from "@/lib/excel-schema";
import { addSubmission, DuplicateEmailError } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const validation = validateSubmission({
      fullName: typeof body.fullName === "string" ? body.fullName : "",
      collegeId: typeof body.collegeId === "string" ? body.collegeId : "",
      password: typeof body.password === "string" ? body.password : "",
    });

    if (!validation.valid) {
      return NextResponse.json(
        { error: "Please fix the highlighted fields.", errors: validation.errors },
        { status: 400 }
      );
    }

    const { record } = await addSubmission(validation.normalized);

    return NextResponse.json(
      {
        message: "Account request saved successfully.",
        submission: {
          id: record.id,
          fullName: record.fullName,
          email: record.email,
          createdAt: record.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof DuplicateEmailError) {
      return NextResponse.json(
        {
          error: err.message,
          errors: { collegeId: err.message },
        },
        { status: 409 }
      );
    }
    console.error("Submission error:", err);
    return NextResponse.json(
      { error: "Unable to save your submission right now. Please try again." },
      { status: 500 }
    );
  }
}
