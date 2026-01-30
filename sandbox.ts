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

    let source:
        | { type: 'snapshot'; snapshotId: string }
        | { type: 'tarball'; url: string }
        | undefined;

    if (snapshotId) {
        source = { type: 'snapshot', snapshotId };
    } else if (tarballUrl) {
        source = { type: 'tarball', url: tarballUrl };
    } else if (dir) {
        source = { type: 'tarball', url: await dirToTarballUrl(dir) };
    }

    return Sandbox.create({
        teamId: process.env.VERCEL_TEAM_ID!,
        projectId: process.env.VERCEL_PROJECT_ID!,
        token: process.env.VERCEL_TOKEN!,
        ...(source && { source }),
    });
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
