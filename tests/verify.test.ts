import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import ExcelJS from "exceljs";
import {
  EXCEL_LAST_NAME,
  GOOGLE_WORKSPACE_HEADERS,
  generateCsvContent,
  generateXlsxBuffer,
  validateSubmission,
} from "../src/lib/excel-schema.ts";
import {
  addSubmission,
  clearSubmissions,
  listSubmissions,
  verifyDeveloperPasscode,
} from "../src/lib/storage.ts";

async function run() {
  // 1. Validate normalization & constraints
  const valid = validateSubmission({
    fullName: "test",
    collegeId: "test123@sdmayurbangalore.in",
    password: "Sdmiah@74",
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.normalized.email, "test123@sdmayurbangalore.in");

  const badDomain = validateSubmission({
    fullName: "Test User",
    collegeId: "user@gmail.com",
    password: "Password@1",
  });
  assert.equal(badDomain.valid, false);
  assert.ok(badDomain.errors.collegeId);

  const shortPass = validateSubmission({
    fullName: "Test User",
    collegeId: "sdm01",
    password: "123",
  });
  assert.equal(shortPass.valid, false);
  assert.ok(shortPass.errors.password);

  // 2. Verify CSV matches exact Google Workspace template format
  const sampleRecord = {
    id: "1",
    fullName: "test",
    collegeId: "test123",
    email: "test123@sdmayurbangalore.in",
    password: "Sdmiah@74",
    createdAt: "2026-12-26T00:00:00.000Z",
  };
  const csv = generateCsvContent([sampleRecord]);
  const [headerLine, dataLine] = csv.trim().split("\r\n");

  assert.equal(GOOGLE_WORKSPACE_HEADERS.length, 28);
  assert.equal(
    headerLine,
    "First Name [Required],Last Name [Required],Email Address [Required],Password [Required],Password Hash Function [UPLOAD ONLY],Org Unit Path [Required],New Primary Email [UPLOAD ONLY],Recovery Email,Home Secondary Email,Work Secondary Email,Recovery Phone [MUST BE IN THE E.164 FORMAT],Work Phone,Home Phone,Mobile Phone,Work Address,Home Address,Employee ID,Employee Type,Employee Title,Manager Email,Department,Cost Center,Building ID,Floor Name,Floor Section,Change Password at Next Sign-In,New Status [UPLOAD ONLY],Advanced Protection Program enrollment"
  );
  assert.equal(
    dataLine,
    'test,"SDM Institute of Ayurveda & Hospital, Bangaluru",test123@sdmayurbangalore.in,Sdmiah@74,,/,,,,,,,,,,,,,,,,,,,,TRUE,,FALSE'
  );

  // 3. Verify XLSX workbook round-trip
  const buffer = await generateXlsxBuffer([sampleRecord]);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(new Uint8Array(buffer).buffer);
  const ws = wb.getWorksheet("Google Workspace Users");
  assert.ok(ws);
  assert.equal(ws.getRow(1).getCell(1).value, "First Name [Required]");
  assert.equal(ws.getRow(2).getCell(1).value, "test");
  assert.equal(ws.getRow(2).getCell(2).value, EXCEL_LAST_NAME);
  assert.equal(ws.getRow(2).getCell(3).value, "test123@sdmayurbangalore.in");
  assert.equal(ws.getRow(2).getCell(4).value, "Sdmiah@74");
  assert.equal(ws.getRow(2).getCell(6).value, "/");
  assert.equal(ws.getRow(2).getCell(26).value, "TRUE");
  assert.equal(ws.getRow(2).getCell(28).value, "FALSE");

  // 4. Verify developer passcode check
  assert.equal(verifyDeveloperPasscode("Darshan@262"), true);
  assert.equal(verifyDeveloperPasscode("wrong"), false);

  // 5. Verify add + clear storage lifecycle (only when no remote Redis env is set)
  if (!process.env.KV_REST_API_URL && !process.env.UPSTASH_REDIS_REST_URL) {
    const dataPath = path.join(process.cwd(), "data", "submissions.json");
    await clearSubmissions();
    await addSubmission({
      fullName: "Clear Test",
      collegeId: "cleartest",
      email: "cleartest@sdmayurbangalore.in",
      password: "Password@1",
    });
    assert.equal((await listSubmissions()).records.length, 1);
    await clearSubmissions();
    assert.equal((await listSubmissions()).records.length, 0);
    await fs.rm(dataPath, { force: true });
  }

  console.log("All verification assertions passed.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
