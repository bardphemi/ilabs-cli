//node library imports
import http from "node:http";
import { Request, Response } from "express";

// interface
interface CallbackResult {
  code: string;
}
interface StartOAuthCallbackServerOptions {
  host: string;
  path: string;
  expectedState: string;
  timeoutMs: number;
}
export interface OAuthCallbackServer {
  callbackUrl: string;
  close: () => void;
  waitForCode: () => Promise<CallbackResult>;
}

const sendHtml = (res: http.ServerResponse, statusCode: number, body: string): void => {
  res.writeHead(
    statusCode,
    {
      "content-type": "text/html; charset=utf-8"

    });
  res.end(body);
}

export const startOAuthCallbackServer = async ({
  host,
  path,
  expectedState,
  timeoutMs
}: StartOAuthCallbackServerOptions): Promise<OAuthCallbackServer> => {
  let resolveCode!: (value: CallbackResult) => void;
  let rejectCode!: (reason: Error) => void;

  const waitForCode = new Promise<CallbackResult>((resolve, reject) => {
    resolveCode = resolve;
    rejectCode = (reason: Error) => reject(reason);
  });

  const server = http.createServer((req, res) => {
    const requestUrl = new URL(req.url ?? "/", `http://${host}`);

    if (requestUrl.pathname !== path) {
      sendHtml(res, 404, "<h3>Not found</h3>");
      return;
    }

    const code = requestUrl.searchParams.get("code");
    const returnedState = requestUrl.searchParams.get("state");
    const error = requestUrl.searchParams.get("error");
    const errorDescription = requestUrl.searchParams.get("error_description");

    if (error) {
      sendHtml(
        res,
        400,
        `<h3>Authentication failed</h3><p>${errorDescription ?? error}</p>`
      );
      rejectCode(new Error(`OAuth error: ${errorDescription ?? error}`));
      return;
    }

    if (!code || !returnedState) {
      sendHtml(res, 400, "<h3>Missing code/state in callback.</h3>");
      rejectCode(new Error("OAuth callback missing code or state."));
      return;
    }

    if (returnedState !== expectedState) {
      sendHtml(res, 400, "<h3>Invalid state.</h3>");
      rejectCode(new Error("State mismatch. Please try login again."));
      return;
    }

    sendHtml(
      res,
      200,
      "<h3>Login successful.</h3><p>You can close this tab and return to the CLI.</p>"
    );
    resolveCode({ code });
  });

  const callbackUrl = await new Promise<string>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, host, () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        reject(new Error("Could not start local callback server."));
        return;
      }
      resolve(`http://${host}:${address.port}${path}`);
    });
  });

  const timeoutId = setTimeout(() => {
    rejectCode(new Error("Timed out waiting for OAuth callback."));
  }, timeoutMs);


  const close = (): void => {
    clearTimeout(timeoutId);
    server.close();
  }

  return {
    callbackUrl,
    close,
    waitForCode: async () => {
      try {
        return await waitForCode;
      } finally {
        close();
      }
    }
  };
}
