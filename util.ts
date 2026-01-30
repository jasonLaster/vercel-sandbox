import { join, dirname, basename } from 'path';
import { existsSync } from 'fs';
import { tmpdir } from 'os';

/** Tar a directory (same approach as archive-code.ts): -C parentDir dirName → outFile. */
export function tarDir(dirPath: string, outFile: string): Promise<void> {
    const parentDir = dirname(dirPath);
    const dirName = basename(dirPath);
    const proc = Bun.spawn(['tar', '-czvf', outFile, '-C', parentDir, dirName], {
        stdout: 'pipe',
        stderr: 'inherit',
        cwd: parentDir,
    });
    return proc.exited.then((code) => {
        if (code !== 0) throw new Error(`tar exited with ${code}`);
    });
}

async function uploadTarballToBlob(tarballPath: string): Promise<string> {
    const { put } = await import('@vercel/blob');
    const blob = await put(`sandbox-${Date.now()}.tar.gz`, Bun.file(tarballPath), {
        access: 'public',
        contentType: 'application/gzip',
    });
    return blob.url;
}

async function uploadTarballTo0x0(tarballPath: string): Promise<string> {
    const form = new FormData();
    form.append('file', Bun.file(tarballPath), 'code.tar.gz');
    const res = await fetch('https://0x0.st', { method: 'POST', body: form });
    if (!res.ok) throw new Error(`0x0.st upload failed: ${res.status}`);
    return (await res.text()).trim();
}

/**
 * Tarball a directory and return a public HTTP(S) URL.
 * Tries @vercel/blob (BLOB_READ_WRITE_TOKEN), then 0x0.st.
 */
export async function dirToTarballUrl(dir: string): Promise<string> {
    if (!existsSync(dir)) throw new Error(`Directory not found: ${dir}`);
    const outFile = join(tmpdir(), `sandbox-${Date.now()}-${basename(dir)}.tar.gz`);
    await tarDir(dir, outFile);
    try {
        return await uploadTarballToBlob(outFile);
    } catch {
        try {
            return await uploadTarballTo0x0(outFile);
        } catch (err) {
            throw new Error(
                'Set BLOB_READ_WRITE_TOKEN or ensure 0x0.st is reachable.\n' +
                    (err instanceof Error ? err.message : String(err))
            );
        }
    }
}
