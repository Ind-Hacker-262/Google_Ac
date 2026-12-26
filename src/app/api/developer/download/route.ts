import { NextResponse } from "next/server";
import { generateCsvContent, generateXlsxBuffer } from "@/lib/excel-schema";
import { listSubmissions, verifyDeveloperPasscode } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      passcode?: unknown;
      format?: unknown;
    } | null;

    const passcode = typeof body?.passcode === "string" ? body.passcode : "";
    const format = body?.format === "csv" ? "csv" : "xlsx";

    if (!verifyDeveloperPasscode(passcode)) {
      return NextResponse.json(
        { error: "Incorrect developer passcode." },
        { status: 401 }
      );
    }

    const { records } = await listSubmissions();

    if (format === "csv") {
      const csv = generateCsvContent(records);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="SDMIAH_Google_Workspace_Users.csv"',
          "Cache-Control": "no-store",
        },
      });
    }

    const buffer = await generateXlsxBuffer(records);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="SDMIAH_Google_Workspace_Users.xlsx"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Download error:", err);
    return NextResponse.json(
      { error: "Unable to generate export file." },
      { status: 500 }
    );
  }
}
