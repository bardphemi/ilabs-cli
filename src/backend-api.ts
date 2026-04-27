interface ExchangeGithubCodeParams {
  apiBaseUrl: string;
  exchangePath: string;
  code: string;
  codeVerifier: string;
  state: string;
  redirectUri: string;
}

interface ExchangeResponsePayload {
  access_token?: string;
  accessToken?: string;
  refresh_token?: string;
  refreshToken?: string;
  username?: string;
  github_username?: string;
  user?: {
    username?: string;
  };
  [key: string]: unknown;
}

export interface ExchangeGithubCodeResult {
  raw: ExchangeResponsePayload;
  accessToken: string;
  refreshToken: string;
  username: string;
}

/**
 * @description handles data exchange
 * @param json 
 * @returns 
 */
const maybeDataEnvelope = (json: unknown): ExchangeResponsePayload => {
  if (json && typeof json === "object" && "data" in json) {
    const data = (json as { data: unknown }).data;
    if (data && typeof data === "object") {
      return data as ExchangeResponsePayload;
    }
  }

  if (json && typeof json === "object") {
    return json as ExchangeResponsePayload;
  }

  return {};
}

export async function exchangeGithubCode({
  apiBaseUrl,
  exchangePath,
  code,
  codeVerifier,
  state,
  redirectUri
}: ExchangeGithubCodeParams): Promise<ExchangeGithubCodeResult> {
  const url = new URL(exchangePath, apiBaseUrl);
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      code,
      code_verifier: codeVerifier,
      state,
      redirect_uri: redirectUri
    })
  });

  const text = await response.text();
  let json: unknown;
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = {};
  }

  if (!response.ok) {
    const err = json as { message?: string; error?: string };
    const message =
      err?.message ?? err?.error ?? `Token exchange failed with status ${response.status}.`;
    throw new Error(message);
  }

  const payload = maybeDataEnvelope(json);

  const accessToken = payload.access_token ?? payload.accessToken;
  const refreshToken = payload.refresh_token ?? payload.refreshToken;
  const username = payload.username ?? payload.user?.username ?? payload.github_username;

  if (!accessToken || !refreshToken) {
    throw new Error("Backend response missing access_token/refresh_token.");
  }

  return {
    raw: payload,
    accessToken,
    refreshToken,
    username: username ?? "unknown"
  };
}
