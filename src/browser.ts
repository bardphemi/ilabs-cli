// node library imports
import { spawn } from "node:child_process";


/**
 * @description opens brower to conclude request
 * @param url 
 * @returns 
 */
export  const openInBrowser = (url: string): void  =>{
  const platform = process.platform;
  const command =
    platform === "darwin" ? "open" : platform === "win32" ? "start" : "xdg-open";
  if (platform === "win32") {
    spawn("cmd", ["/c", "start", "", url], { stdio: "ignore", detached: true }).unref();
    return;
  }

  spawn(command, [url], { stdio: "ignore", detached: true }).unref();
}

