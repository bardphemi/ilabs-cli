import crypto from "node:crypto";

function base64UrlEncode(buffer: Buffer): string {
  return buffer
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

export function generateState(): string {
  return base64UrlEncode(crypto.randomBytes(24));
}

export function generateCodeVerifier(): string {
  return base64UrlEncode(crypto.randomBytes(64));
}

export function createCodeChallenge(codeVerifier: string): string {
  const digest = crypto.createHash("sha256").update(codeVerifier).digest();
  return base64UrlEncode(digest);
}
