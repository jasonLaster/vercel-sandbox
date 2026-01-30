import { config } from 'dotenv';
import { Sandbox } from '@vercel/sandbox';
import { dirToTarballUrl } from './util';

config({ path: '.env.local' });

export type CreateSandboxOptions = {
    /** Create from an existing snapshot. */
    snapshotId?: string;
    /** HTTP(S) URL to a tarball to mount as source. */
    tarballUrl?: string;
    /** Path to a directory: tarballed then uploaded to get an HTTP URL (util.dirToTarballUrl). */
    dir?: string;
};

export async function createSandbox(opts: CreateSandboxOptions = {}) {
    // requireVercelEnv();
    const { snapshotId, tarballUrl, dir } = opts;

    const creds = {
        teamId: process.env.VERCEL_TEAM_ID!,
        projectId: process.env.VERCEL_PROJECT_ID!,
        token: process.env.VERCEL_TOKEN!,
    };

    if (snapshotId) {
        return Sandbox.create({ ...creds, source: { type: 'snapshot' as const, snapshotId } });
    }

    const tarball = tarballUrl ?? (dir ? await dirToTarballUrl(dir) : undefined);
    if (tarball) {
        return Sandbox.create({ ...creds, source: { type: 'tarball' as const, url: tarball } });
    }

    return Sandbox.create(creds);
}

// Demo: create sandbox from ./code and run fib
const sandbox = await createSandbox({ dir: './code' });
console.log('Sandbox created:', sandbox.sandboxId);

const nodeResult = await sandbox.runCommand('node', ['--version']);
console.log('node --version:', (await nodeResult.stdout()).trim(), '| exitCode:', nodeResult.exitCode);

const fibResult = await sandbox.runCommand('node', ['./code/fib.js', '10']);
console.log('node ./code/fib.js 10 | exitCode:', fibResult.exitCode);
console.log((await fibResult.stdout()).trim());
const err = await fibResult.stderr();
if (err) console.error('stderr:', err);

await sandbox.stop();
console.log('Sandbox stopped.');



