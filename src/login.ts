// module imports
import { openInBrowser } from "./browser.js";
import { exchangeGithubCode } from "./backend-api.js";
import { getConfig } from "./config.js";
import { startOAuthCallbackServer } from "./callback-server.js";
import { createCodeChallenge, generateCodeVerifier, generateState } from "./pkce.js";
import { getTokenFilePath, saveTokens } from "./token-store.js";

// interface
interface BuildGithubAuthorizeUrlParams {
  authorizeUrl: string;
  clientId: string;
  redirectUri: string;
  state: string;
  codeChallenge: string;
  scope: string;
}

const buildGithubAuthorizeUrl = ({
  authorizeUrl,
  clientId,
  redirectUri,
  state,
  codeChallenge,
  scope
}: BuildGithubAuthorizeUrlParams): string => {
  const url = new URL(authorizeUrl);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("scope", scope);
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");
  return url.toString();
}

export const loginWithGithub = async (): Promise<void> => {
  const config = getConfig();
  const state = generateState();
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = createCodeChallenge(codeVerifier);
  console.log("Starting Insighta GitHub login...");
  const callbackServer = await startOAuthCallbackServer({
    host: config.callbackHost,
    path: config.callbackPath,
    expectedState: state,
    timeoutMs: config.callbackTimeoutMs
  });
  const authorizeUrl = buildGithubAuthorizeUrl({
    authorizeUrl: config.authorizeUrl,
    clientId: config.githubClientId,
    redirectUri: callbackServer.callbackUrl,
    state,
    codeChallenge,
    scope: config.oauthScopes
  });

  console.log(`Callback server listening on ${callbackServer.callbackUrl}`);

  if (config.openBrowser) {
    console.log("Opening browser for GitHub authentication...");
    openInBrowser(authorizeUrl);
  } else {
    console.log("Browser auto-open disabled. Open this URL manually:");
    console.log(authorizeUrl);
  }
  console.log("Waiting for OAuth callback...");
  const { code } = await callbackServer.waitForCode();
  console.log("Verifying with backend...");
  const tokenResult = await exchangeGithubCode({
    apiBaseUrl: config.apiBaseUrl,
    exchangePath: config.exchangePath,
    code,
    codeVerifier,
    state,
    redirectUri: callbackServer.callbackUrl
  });

  await saveTokens({
    access_token: tokenResult.accessToken,
    refresh_token: tokenResult.refreshToken,
    username: tokenResult.username,
    provider: "github",
    backend_payload: tokenResult.raw
  });

  console.log(`Logged in as @${tokenResult.username}`);
  console.log(`Tokens saved to ${getTokenFilePath()}`);
};

