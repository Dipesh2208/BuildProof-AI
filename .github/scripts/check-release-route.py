import json
import os
from pathlib import Path


def validate_route(base, head, same_repository):
    if not same_repository:
        return "Use a branch in this repository."
    if base == "dev":
        prefix, _, task = head.partition("/")
        if prefix in {"codex", "feature"} and task:
            return None
        return "PRs into dev must come from codex/<task> or feature/<task>."
    if base == "beta" and head == "dev":
        return None
    if base == "prod" and head == "beta":
        return "Production is blocked until CI verifies cloud beta evidence and release approval."
    return f"Unsupported promotion route into {base}."


if __name__ == "__main__":
    event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text(encoding="utf-8"))
    pr = event["pull_request"]
    error = validate_route(
        pr["base"]["ref"],
        pr["head"]["ref"],
        pr["base"]["repo"]["id"] == pr["head"]["repo"]["id"],
    )
    if error:
        raise SystemExit(error)
