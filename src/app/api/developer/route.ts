import { NextResponse } from "next/server";
import { clearSubmissions, listSubmissions, verifyDeveloperPasscode } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as { passcode?: unknown } | null;
    const passcode = typeof body?.passcode === "string" ? body.passcode : "";

    if (!verifyDeveloperPasscode(passcode)) {
      return NextResponse.json(
        { error: "Incorrect developer passcode." },
        { status: 401 }
      );
    }

    const { records, storageMode } = await listSubmissions();

    return NextResponse.json({
      count: records.length,
      storageMode,
      entries: records.map((r) => ({
        id: r.id,
        fullName: r.fullName,
        collegeId: r.collegeId,
        email: r.email,
        createdAt: r.createdAt,
      })),
    });
  } catch (err) {
    console.error("Developer auth error:", err);
    return NextResponse.json(
      { error: "Failed to load submissions." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as { passcode?: unknown } | null;
    const passcode = typeof body?.passcode === "string" ? body.passcode : "";

    if (!verifyDeveloperPasscode(passcode)) {
      return NextResponse.json(
        { error: "Incorrect developer passcode." },
        { status: 401 }
      );
    }

    const { storageMode } = await clearSubmissions();
    return NextResponse.json({ cleared: true, storageMode });
  } catch (err) {
    console.error("Developer clear error:", err);
    return NextResponse.json(
      { error: "Failed to clear submissions." },
      { status: 500 }
    );
  }
}
