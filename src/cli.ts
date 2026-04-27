import { loginWithGithub } from "./login.js";

function printHelp(): void {
  console.log("Insighta CLI");
  console.log("");
  console.log("Usage:");
  console.log("  insighta login");
  console.log("  insighta help");
}

/**
 * @description run CLI
 * @param argv 
 * @returns 
 */
export async function runCli(argv: string[]): Promise<void> {
  const [command] = argv;
  if (!command || command === "help" || command === "--help" || command === "-h") {
    printHelp();
    return;
  }

  if (command === "login") {
    await loginWithGithub();
    return;
  }

  throw new Error(`Unknown command: ${command}`);
}

