#!/usr/bin/env python3
"""Run node ./code/fib.js in Vercel Sandbox. See: vercel.com/docs/vercel-sandbox/quickstart"""
import sys
from pathlib import Path

from dotenv import load_dotenv
from vercel.sandbox import Sandbox

from util import collect_files

load_dotenv(".env.local")

CODE_DIR = Path(__file__).parent / "code"


def main() -> None:
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    files = collect_files(CODE_DIR, "code/")

    with Sandbox.create(runtime="node24", timeout=5 * 60 * 1000) as sandbox:
        print(f"Sandbox created: {sandbox.sandbox_id}")
        sandbox.write_files(files)

        r = sandbox.run_command("node", ["--version"])
        print(f"node --version: {r.stdout().strip()} | exitCode: {r.exit_code}")

        r = sandbox.run_command("node", ["./code/fib.js", str(n)])
        print(f"node ./code/fib.js {n} | exitCode: {r.exit_code}")
        print(r.stdout().strip())
        if err := r.stderr():
            print("stderr:", err, file=sys.stderr)

    print("Sandbox stopped.")


if __name__ == "__main__":
    main()
