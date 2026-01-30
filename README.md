# Vercel Sandbox + directory source

Create [Vercel Sandbox](https://vercel.com/docs/vercel-sandbox) microVMs from a local directory: the directory is tarballed, uploaded to get an HTTP URL, then used as the sandbox source.

**Stack:** Bun, TypeScript, [@vercel/sandbox](https://vercel.com/docs/vercel-sandbox/sdk-reference), [@vercel/blob](https://vercel.com/docs/vercel-blob), [dotenv](https://github.com/motdotla/dotenv).

## Prerequisites

- [Bun](https://bun.sh)
- A Vercel account and (optionally) a Blob store for uploading tarballs

## Setup

1. **Install dependencies**

   ```bash
   bun install
   ```

2. **Link the project and pull env**

   ```bash
   vercel link
   vercel env pull .env.local
   ```

3. **Environment variables** (in `.env.local` or your environment)

   | Variable | Required | Description |
   |----------|----------|-------------|
   | `VERCEL_TEAM_ID` | Yes | From Vercel dashboard or `vercel link` |
   | `VERCEL_PROJECT_ID` | Yes | From project settings |
   | `VERCEL_TOKEN` | Yes | [Vercel access token](https://vercel.com/docs/rest-api#creating-an-access-token) |
   | `BLOB_READ_WRITE_TOKEN` | For `dir` source | From a Vercel Blob store; if unset, upload falls back to 0x0.st |

## Usage

**Run the demo** (creates a sandbox from `./code`, runs `node ./code/fib.js 10`, then stops):

```bash
bun run sandbox.ts
```

**Python equivalent** (no Bun required; uses empty sandbox + writeFiles, so no external upload):

```bash
uv run sandbox.py 10
```

**Use `createSandbox` in your own code:**

```ts
import { createSandbox } from './sandbox';

// From a local directory (tarballed + uploaded via Blob or 0x0.st)
const sandbox = await createSandbox({ dir: './code' });

// From a tarball URL
const sandbox = await createSandbox({ tarballUrl: 'https://example.com/code.tar.gz' });

// From a snapshot
const sandbox = await createSandbox({ snapshotId: 'snap_xxx' });

const result = await sandbox.runCommand('node', ['./code/fib.js', '10']);
console.log(await result.stdout());
await sandbox.stop();
```

## Project structure

| Path | Description |
|------|-------------|
| `sandbox.ts` | `createSandbox(opts)` and demo: create sandbox from `./code`, run Node/fib, stop |
| `util.ts` | `tarDir()`, `dirToTarballUrl(dir)` — tarball a directory and upload (Blob or 0x0.st) to get an HTTP URL |
| `code/` | Example code mounted into the sandbox (e.g. `code/fib.js`) |
| `archive-code.ts` | Standalone script to archive `code/` to `code.tar.gz` (same tar logic as util) |
| `sandbox.py` | Python client using [vercel](https://pypi.org/project/vercel/) SDK: creates sandbox, writes `code/`, runs fib |
| `util.py` | `collect_files(dir, prefix)` — build WriteFile list for sandbox |

## How `dir` works

When you pass `dir` (e.g. `{ dir: './code' }`):

1. **util.ts** tarballs the directory (same approach as `archive-code.ts`: `tar -czvf ... -C parentDir dirName`).
2. The tarball is uploaded to get a public HTTP URL: **@vercel/blob** if `BLOB_READ_WRITE_TOKEN` is set, otherwise **0x0.st**.
3. That URL is passed to `Sandbox.create({ source: { type: 'tarball', url } })`.

The Sandbox API requires an HTTP(S) URL for tarball source; data URLs are not supported.
