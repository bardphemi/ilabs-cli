# insighta

TypeScript npm library + CLI portal for Insighta API authentication via GitHub OAuth (PKCE).

## Implemented command

```bash
insighta login
```

Flow implemented in this repo:

1. CLI generates `state`, `code_verifier`, and `code_challenge`.
2. CLI starts a temporary local callback server.
3. CLI opens GitHub OAuth page.
4. User authenticates with GitHub.
5. GitHub redirects to local callback URL.
6. CLI validates `state`.
7. CLI sends `code + code_verifier` to backend.
8. Backend returns `access_token` + `refresh_token` (+ optional user data).
9. CLI stores tokens locally and confirms login.

## Install

Global CLI:

```bash
npm install -g insighta
```

Local project install:

```bash
npm install insighta
```

From source (this repo):

```bash
npm install
npm run build
npm link
```

## Quick start (CLI)

1. Install dependencies (none besides Node runtime):

```bash
npm install
```

2. Configure environment:

```bash
cp .env.example .env
```

Set at least:

- `INSIGHTA_API_BASE_URL`
- `INSIGHTA_GITHUB_CLIENT_ID`

3. Run:

```bash
INSIGHTA_API_BASE_URL=http://localhost:8989 \
INSIGHTA_GITHUB_CLIENT_ID=xxxx \
insighta login
```

If locally installed (not global), run:

```bash
npx insighta login
```

## Build

```bash
npm run build
```

Compiled output is generated in `dist/`.

## Library usage

```ts
import { loginWithGithub, runCli } from "insighta";

await loginWithGithub();
await runCli(["login"]);
```

## Backend API contract for CLI exchange

Default endpoint used by CLI:

- `POST {INSIGHTA_API_BASE_URL}/api/v1/auth/cli/github/exchange`

Request body sent by CLI:

```json
{
  "code": "<oauth_code>",
  "code_verifier": "<pkce_verifier>",
  "state": "<state>",
  "redirect_uri": "http://127.0.0.1:<port>/callback"
}
```

Expected response body:

```json
{
  "access_token": "<jwt-or-token>",
  "refresh_token": "<refresh-token>",
  "username": "github-handle"
}
```

Also supported:

- envelope shape `{ "data": { ...tokens... } }`
- camelCase keys: `accessToken` / `refreshToken`
- username fallback in `user.username` or `github_username`

## Local token storage

Tokens are saved to:

- `~/.insighta/tokens.json`

This file is written with user-only permissions.

## Environment variables

Required:

- `INSIGHTA_API_BASE_URL`
- `INSIGHTA_GITHUB_CLIENT_ID`

Optional:

- `INSIGHTA_OAUTH_AUTHORIZE_URL` (default: GitHub authorize URL)
- `INSIGHTA_OAUTH_SCOPE` (default: `read:user user:email`)
- `INSIGHTA_OAUTH_EXCHANGE_PATH` (default: `/api/v1/auth/cli/github/exchange`)
- `INSIGHTA_OAUTH_CALLBACK_HOST` (default: `127.0.0.1`)
- `INSIGHTA_OAUTH_CALLBACK_PATH` (default: `/callback`)
- `INSIGHTA_OAUTH_TIMEOUT_MS` (default: `300000`)
- `INSIGHTA_OAUTH_OPEN_BROWSER` (`false` to disable auto-open)
