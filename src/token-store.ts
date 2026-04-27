// node libraries import
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

// 
const CONFIG_DIR = path.join(os.homedir(), ".insighta");
const TOKEN_FILE = path.join(CONFIG_DIR, "tokens.json");

// 
export interface StoredTokens {
  access_token: string;
  refresh_token: string;
  username: string;
  provider: "github";
  backend_payload: Record<string, unknown>;
}

export const saveTokens = async (payload: StoredTokens): Promise<void> => {
  await fs.mkdir(CONFIG_DIR, { recursive: true, mode: 0o700 });
  await fs.writeFile(
    TOKEN_FILE,
    JSON.stringify(
      {
        ...payload,
        saved_at: new Date().toISOString()
      },
      null,
      2
    ),
    { mode: 0o600 }
  );
}

/**
 * @description 
 * @returns 
 */
export const getTokenFilePath = (): string => {
  return TOKEN_FILE;
}
