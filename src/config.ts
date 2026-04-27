// interface
export interface InsightaConfig {
  apiBaseUrl: string;
  githubClientId: string;
  authorizeUrl: string;
  oauthScopes: string;
  exchangePath: string;
  callbackHost: string;
  callbackPath: string;
  callbackTimeoutMs: number;
  openBrowser: boolean;
}

const requiredEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name}. Set it before login. See README.md for required variables.`);
  }
  return value;
}

export const getConfig = (): InsightaConfig => {
  return {
    apiBaseUrl: requiredEnv("INSIGHTA_API_BASE_URL"),
    githubClientId: requiredEnv("INSIGHTA_GITHUB_CLIENT_ID"),
    authorizeUrl:
      process.env.INSIGHTA_OAUTH_AUTHORIZE_URL ??
      "https://github.com/login/oauth/authorize",
    oauthScopes: process.env.INSIGHTA_OAUTH_SCOPE ?? "read:user user:email",
    exchangePath:
      process.env.INSIGHTA_OAUTH_EXCHANGE_PATH ?? "/api/v1/auth/cli/github/exchange",
    callbackHost: process.env.INSIGHTA_OAUTH_CALLBACK_HOST ?? "127.0.0.1",
    callbackPath: process.env.INSIGHTA_OAUTH_CALLBACK_PATH ?? "/callback",
    callbackTimeoutMs: Number(process.env.INSIGHTA_OAUTH_TIMEOUT_MS ?? "300000"),
    openBrowser: process.env.INSIGHTA_OAUTH_OPEN_BROWSER !== "false"
  };
}
