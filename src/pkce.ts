// node libraries
import crypto from "node:crypto";

const base64UrlEncode = (buffer: Buffer): string => {
  return buffer
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

/**
 * @description handles state
 * @returns 
 */
export const generateState = (): string => {
  return base64UrlEncode(crypto.randomBytes(24));
}

/**
 * @description
 * @returns 
 */
export const generateCodeVerifier = (): string => {
  return base64UrlEncode(crypto.randomBytes(64));
}

/**
 * @description 
 * @param codeVerifier 
 * @returns 
 */
export const createCodeChallenge = (codeVerifier: string): string => {
  const digest = crypto.createHash("sha256").update(codeVerifier).digest();
  return base64UrlEncode(digest);
}

