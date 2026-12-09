"""Campaign-artifact input fingerprinting — the Python side of
tools/lib/artifact-inputs.js (ONE home: the Node module computes every
fingerprint; this module calls its command line).

    "inputs": {
      "generator": "python tools/fit/python/eval_precession_physical.py --write",
      "files": { "<repo-relative path>": "<fingerprint>", ... }
    }

The fingerprint's convention is the Node module's: a JavaScript source by its
tokens (`sha256-tokens:`), any JSON file by its content minus the stamp, the
underscore-prefixed documentation keys and the record-only keys
(`sha256-content:`), everything else by its bytes (`sha256:`). A Python-written
stamp therefore goes stale on the same edits as a Node-written one, and on no
others — the byte-only twin this module replaced re-staled its artifacts on a
description edit and on an upstream artifact's re-written stamp (plan 62 A).

The generator script itself MUST be listed — an edited generator with an
un-regenerated artifact is stale by definition. The freshness gate
(tools/verify/artifact-freshness.js, in `npm run check`) re-reads every
listed path in the convention its record carries and fails on any mismatch.
"""

import hashlib
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent.parent
NODE_MODULE = ROOT / 'tools' / 'lib' / 'artifact-inputs.js'


def hash_file(rel_path: str) -> str:
    """The byte hash, `sha256:<hex>` — what a data file records; kept for callers that name it."""
    digest = hashlib.sha256((ROOT / rel_path).read_bytes()).hexdigest()
    return f'sha256:{digest}'


def fingerprints(rel_paths) -> dict:
    """The Node module's fingerprint of every path, in one process."""
    rels = sorted(set(rel_paths))
    if not rels:
        return {}
    out = subprocess.run(['node', str(NODE_MODULE), '--fingerprint', *rels],
                         cwd=ROOT, capture_output=True, text=True, check=True)
    result = {}
    for line in out.stdout.splitlines():
        rel, _, fp = line.partition('\t')
        if rel and fp:
            result[rel] = fp
    missing = [r for r in rels if r not in result]
    if missing:
        raise RuntimeError(f'artifact_inputs: no fingerprint returned for {missing}')
    return result


def build_inputs_block(generator_command: str, rel_paths) -> dict:
    fps = fingerprints(rel_paths)
    return {
        'generator': generator_command,
        'files': {rel: fps[rel] for rel in sorted(fps)},
    }
