import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type DecodedIdToken } from "firebase-admin/auth";

export interface AuthenticatedUser {
  uid: string;
  email: string;
  name: string;
  picture?: string;
}

let adminApp: App | null = null;

/**
 * Parses FIREBASE_SERVICE_ACCOUNT_JSON resiliently:
 * - Supports raw single-line JSON, base64-encoded JSON, OR double-quoted .env values
 *   where dotenv expanded `\n` into literal newlines inside the private_key field.
 */
export function parseServiceAccountJson(raw: string): Record<string, string> {
  const trimmed = raw.trim();
  const jsonText = trimmed.startsWith("{")
    ? trimmed
    : Buffer.from(trimmed, "base64").toString("utf8");

  try {
    return JSON.parse(jsonText);
  } catch {
    // Dotenv expands \n inside double-quoted values into raw newlines, which breaks JSON.parse
    // inside the "private_key" string. Escape raw newlines inside JSON string literals safely.
    let inString = false;
    let escaped = false;
    let fixed = "";
    for (let i = 0; i < jsonText.length; i++) {
      const ch = jsonText[i];
      if (escaped) {
        fixed += ch;
        escaped = false;
        continue;
      }
      if (ch === "\\" && inString) {
        fixed += ch;
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inString = !inString;
        fixed += ch;
        continue;
      }
      if (inString && ch === "\n") {
        fixed += "\\n";
        continue;
      }
      if (inString && ch === "\r") {
        continue;
      }
      fixed += ch;
    }
    return JSON.parse(fixed);
  }
}

function getAdminApp(): App {
  if (adminApp) return adminApp;
  if (getApps().length > 0) {
    adminApp = getApps()[0];
    return adminApp;
  }

  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (rawJson && rawJson.trim().length > 0) {
    let parsed: Record<string, string>;
    try {
      parsed = parseServiceAccountJson(rawJson);
    } catch {
      throw new Error(
        "FIREBASE_SERVICE_ACCOUNT_JSON is invalid JSON (or invalid base64 JSON)."
      );
    }

    adminApp = initializeApp({
      credential: cert({
        projectId: parsed.project_id ?? parsed.projectId,
        clientEmail: parsed.client_email ?? parsed.clientEmail,
        privateKey: (parsed.private_key ?? parsed.privateKey ?? "").replace(
          /\\n/g,
          "\n"
        ),
      }),
    });
    return adminApp;
  }

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (projectId && clientEmail && privateKey) {
    adminApp = initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
    return adminApp;
  }

  throw new Error(
    "Firebase Admin SDK credentials are not configured. Set FIREBASE_SERVICE_ACCOUNT_JSON (or FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY) in .env.local."
  );
}

/**
 * Cryptographically verifies the Firebase ID token from the Authorization header.
 * Guarantees that callers cannot spoof another user's UID to peek at matches or messages.
 */
export async function verifyAuthRequest(
  request: Request
): Promise<AuthenticatedUser> {
  const authHeader = request.headers.get("authorization") ?? "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    throw new AuthError("Missing Authorization Bearer token", 401);
  }

  const token = match[1].trim();
  if (!token) {
    throw new AuthError("Empty Authorization token", 401);
  }

  try {
    const app = getAdminApp();
    const decoded: DecodedIdToken = await getAuth(app).verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: decoded.email ?? "",
      name: decoded.name ?? decoded.email?.split("@")[0] ?? "Holiday Friend",
      picture: decoded.picture,
    };
  } catch (err) {
    if (err instanceof AuthError) throw err;
    console.error("[firebase-admin] verifyIdToken failed:", err);
    const message = err instanceof Error ? err.message : "Invalid token";
    if (message.includes("not configured")) {
      throw new AuthError(message, 503);
    }
    if (
      message.includes("Error while making request") ||
      message.includes("ECONNREFUSED") ||
      message.includes("ENOTFOUND") ||
      message.includes("public keys")
    ) {
      throw new AuthError(
        "Server could not reach Google Auth servers to verify sign-in. Check network connectivity.",
        503
      );
    }
    throw new AuthError("Invalid or expired Firebase sign-in token", 401);
  }
}

export class AuthError extends Error {
  public status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}
