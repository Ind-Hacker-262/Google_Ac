import ExcelJS from "exceljs";

export const EMAIL_DOMAIN = "sdmayurbangalore.in";
export const INSTITUTION_NAME = "SDM Institute of Ayurveda & Hospital";
export const EXCEL_LAST_NAME = "SDM Institute of Ayurveda & Hospital, Bangaluru";
export const ORG_UNIT_PATH = "/";
export const CHANGE_PASSWORD_AT_NEXT_SIGN_IN = "TRUE";
export const ADVANCED_PROTECTION = "FALSE";

// Exact 28-column header order from the Google Workspace Bulk User Upload template.
export const GOOGLE_WORKSPACE_HEADERS = [
  "First Name [Required]",
  "Last Name [Required]",
  "Email Address [Required]",
  "Password [Required]",
  "Password Hash Function [UPLOAD ONLY]",
  "Org Unit Path [Required]",
  "New Primary Email [UPLOAD ONLY]",
  "Recovery Email",
  "Home Secondary Email",
  "Work Secondary Email",
  "Recovery Phone [MUST BE IN THE E.164 FORMAT]",
  "Work Phone",
  "Home Phone",
  "Mobile Phone",
  "Work Address",
  "Home Address",
  "Employee ID",
  "Employee Type",
  "Employee Title",
  "Manager Email",
  "Department",
  "Cost Center",
  "Building ID",
  "Floor Name",
  "Floor Section",
  "Change Password at Next Sign-In",
  "New Status [UPLOAD ONLY]",
  "Advanced Protection Program enrollment",
] as const;

export interface UserSubmission {
  id: string;
  fullName: string;
  collegeId: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface SubmissionInput {
  fullName: string;
  collegeId: string;
  password: string;
}

export interface ValidationErrors {
  fullName?: string;
  collegeId?: string;
  password?: string;
}

export function normalizeCollegeId(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  const suffix = `@${EMAIL_DOMAIN}`;
  return trimmed.endsWith(suffix) ? trimmed.slice(0, -suffix.length) : trimmed;
}

export function validateSubmission(input: SubmissionInput): {
  valid: boolean;
  errors: ValidationErrors;
  normalized: SubmissionInput & { email: string };
} {
  const errors: ValidationErrors = {};
  const fullName = input.fullName.replace(/[\r\n]+/g, " ").trim();
  const collegeId = normalizeCollegeId(input.collegeId);
  const password = input.password.replace(/[\r\n]+/g, "");

  if (!fullName) {
    errors.fullName = "Enter your full name.";
  } else if (fullName.length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  } else if (fullName.length > 100) {
    errors.fullName = "Full name must be 100 characters or fewer.";
  }

  if (!collegeId) {
    errors.collegeId = "Enter your College ID.";
  } else if (collegeId.includes("@")) {
    errors.collegeId = `Enter only your College ID (without another domain); @${EMAIL_DOMAIN} is added automatically.`;
  } else if (!/^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/.test(collegeId) || collegeId.includes("..")) {
    errors.collegeId = "College ID may only contain letters, numbers, dots, underscores, or hyphens.";
  } else if (collegeId.length > 64) {
    errors.collegeId = "College ID must be 64 characters or fewer.";
  }

  if (!password) {
    errors.password = "Enter a temporary password.";
  } else if (password.trim() !== password) {
    errors.password = "Password cannot start or end with spaces.";
  } else if (password.length < 8) {
    errors.password = "Temporary password must be at least 8 characters for Google Workspace.";
  } else if (password.length > 100) {
    errors.password = "Password must be 100 characters or fewer.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      fullName,
      collegeId,
      email: `${collegeId}@${EMAIL_DOMAIN}`,
      password,
    },
  };
}

export function toGoogleWorkspaceRow(record: UserSubmission): string[] {
  const row = new Array<string>(GOOGLE_WORKSPACE_HEADERS.length).fill("");
  row[0] = record.fullName;
  row[1] = EXCEL_LAST_NAME;
  row[2] = record.email;
  row[3] = record.password;
  row[5] = ORG_UNIT_PATH;
  row[25] = CHANGE_PASSWORD_AT_NEXT_SIGN_IN;
  row[27] = ADVANCED_PROTECTION;
  return row;
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function generateCsvContent(records: UserSubmission[]): string {
  const lines = [
    GOOGLE_WORKSPACE_HEADERS.map(escapeCsvCell).join(","),
    ...records.map((r) => toGoogleWorkspaceRow(r).map(escapeCsvCell).join(",")),
  ];
  return lines.join("\r\n") + "\r\n";
}

export async function generateXlsxBuffer(records: UserSubmission[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Darshan Rao (Sysadmin SDMIAH)";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Google Workspace Users", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  const headerRow = sheet.addRow([...GOOGLE_WORKSPACE_HEADERS]);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF14532D" },
  };
  headerRow.alignment = { vertical: "middle" };
  headerRow.height = 24;

  for (const record of records) {
    const row = sheet.addRow(toGoogleWorkspaceRow(record));
    row.alignment = { vertical: "middle" };
  }

  // Size columns cleanly so key populated columns are immediately readable in Excel.
  const customWidths: Record<number, number> = {
    1: 28, // First Name
    2: 48, // Last Name
    3: 36, // Email Address
    4: 22, // Password
    6: 22, // Org Unit Path
    26: 30, // Change Password at Next Sign-In
    28: 36, // Advanced Protection Program enrollment
  };

  GOOGLE_WORKSPACE_HEADERS.forEach((header, idx) => {
    const col = sheet.getColumn(idx + 1);
    col.width = customWidths[idx + 1] ?? Math.max(header.length + 4, 18);
  });

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
