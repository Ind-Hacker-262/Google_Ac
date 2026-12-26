import { promises as fs } from "node:fs";
import path from "node:path";
import type { UserSubmission } from "./excel-schema";

export type StorageMode = "redis" | "local-file" | "ephemeral-tmp";

interface RedisConfig {
  url: string;
  token: string;
}

const REDIS_KEY = "sdmiah:google_ac_users";
const LOCAL_DATA_PATH = path.join(process.cwd(), "data", "submissions.json");
const TMP_DATA_PATH = "/tmp/sdmiah-submissions.json";

function getRedisConfig(): RedisConfig | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return { url: url.replace(/\/$/, ""), token };
  }
  return null;
}

async function redisCommand<T>(config: RedisConfig, command: (string | number)[]): Promise<T> {
  const res = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Redis REST error (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { result: T; error?: string };
  if (data.error) {
    throw new Error(`Redis command error: ${data.error}`);
  }
  return data.result;
}

async function readLocalFile(filePath: string): Promise<UserSubmission[]> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UserSubmission[]) : [];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw err;
  }
}

async function writeLocalFile(records: UserSubmission[]): Promise<StorageMode> {
  const payload = JSON.stringify(records, null, 2);
  try {
    await fs.mkdir(path.dirname(LOCAL_DATA_PATH), { recursive: true });
    await fs.writeFile(LOCAL_DATA_PATH, payload, "utf8");
    return "local-file";
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    // shortcut: fallback to /tmp on read-only serverless FS when Redis env vars are not set yet.
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      await fs.writeFile(TMP_DATA_PATH, payload, "utf8");
      return "ephemeral-tmp";
    }
    throw err;
  }
}

async function readActiveLocalFile(): Promise<{ records: UserSubmission[]; mode: StorageMode }> {
  try {
    await fs.access(LOCAL_DATA_PATH);
    return { records: await readLocalFile(LOCAL_DATA_PATH), mode: "local-file" };
  } catch {
    if (process.env.VERCEL) {
      return { records: await readLocalFile(TMP_DATA_PATH), mode: "ephemeral-tmp" };
    }
    return { records: await readLocalFile(LOCAL_DATA_PATH), mode: "local-file" };
  }
}

export async function listSubmissions(): Promise<{
  records: UserSubmission[];
  storageMode: StorageMode;
}> {
  const redis = getRedisConfig();
  if (redis) {
    const items = await redisCommand<string[]>(redis, ["LRANGE", REDIS_KEY, 0, -1]);
    const records = (items || []).map((item) => JSON.parse(item) as UserSubmission);
    return { records, storageMode: "redis" };
  }

  const { records, mode } = await readActiveLocalFile();
  return { records, storageMode: mode };
}

export async function addSubmission(
  entry: Omit<UserSubmission, "id" | "createdAt">
): Promise<{
  record: UserSubmission;
  storageMode: StorageMode;
}> {
  const record: UserSubmission = {
    ...entry,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  const redis = getRedisConfig();
  if (redis) {
    const existing = await redisCommand<string[]>(redis, ["LRANGE", REDIS_KEY, 0, -1]);
    const duplicate = (existing || []).some((raw) => {
      const parsed = JSON.parse(raw) as UserSubmission;
      return parsed.email.toLowerCase() === record.email.toLowerCase();
    });
    if (duplicate) {
      throw new DuplicateEmailError(record.email);
    }
    await redisCommand<number>(redis, ["RPUSH", REDIS_KEY, JSON.stringify(record)]);
    return { record, storageMode: "redis" };
  }

  const { records } = await readActiveLocalFile();
  if (records.some((r) => r.email.toLowerCase() === record.email.toLowerCase())) {
    throw new DuplicateEmailError(record.email);
  }
  records.push(record);
  const mode = await writeLocalFile(records);
  return { record, storageMode: mode };
}

export async function clearSubmissions(): Promise<{ storageMode: StorageMode }> {
  const redis = getRedisConfig();
  if (redis) {
    await redisCommand<number>(redis, ["DEL", REDIS_KEY]);
    return { storageMode: "redis" };
  }

  const mode = await writeLocalFile([]);
  return { storageMode: mode };
}

export class DuplicateEmailError extends Error {
  constructor(email: string) {
    super(`An account request for ${email} has already been submitted.`);
    this.name = "DuplicateEmailError";
  }
}

export function verifyDeveloperPasscode(passcode: string): boolean {
  const expected = process.env.ADMIN_PASSCODE || "Darshan@262";
  return passcode === expected;
}
