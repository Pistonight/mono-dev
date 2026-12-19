import json
import sys
from typing import cast

import tomli


def main() -> None:

    command = sys.argv[1]
    if not command:
        raise RuntimeError("a command is needed")

    match command:
        case "config":
            return _config()
        case "dump-format-dir":
            return _dump_format_dir()
        case other:
            raise RuntimeError("unknown command: " + other)


def _config() -> None:
    with open("pyproject.toml", "rb") as config_file:
        config = tomli.load(config_file)
    # figure out include and ignore
    out_ignore: list[str] = []
    if (
        "tool" in config
        and "ruff" in config["tool"]
        and "extend-exclude" in config["tool"]["ruff"]
    ):
        extend_exclude_raw = config["tool"]["ruff"]["extend-exclude"]  # pyright: ignore[reportAny]
        if isinstance(extend_exclude_raw, list):
            extend_exclude = cast(list[str], extend_exclude_raw)
            for entry in extend_exclude:
                entry = str(entry)
                if entry.endswith(("/", "\\")):
                    out_ignore.append(entry)
                    out_ignore.append(entry + "**/*")
                else:
                    out_ignore.append(entry)
                    out_ignore.append(entry + "/")
                    out_ignore.append(entry + "/**/*")

    out_exclude = ["**/dist", "**/target", "**/__pycache__", "**/node_modules", "**/.*"]

    out_include: list[str] = []
    if (
        "tool" in config
        and "mono-dev" in config["tool"]
        and "include" in config["tool"]["mono-dev"]
    ):
        include_raw = config["tool"]["mono-dev"]["include"]  # pyright: ignore[reportAny]
        if isinstance(include_raw, list):
            include = cast(list[str], include_raw)
            for entry in include:
                entry = str(entry)
                out_include.append(entry)

    out_exec_envs: list[dict[str, str]] = []
    if (
        "tool" in config
        and "mono-dev" in config["tool"]
        and "exec-roots" in config["tool"]["mono-dev"]
    ):
        exec_roots_raw = config["tool"]["mono-dev"]["exec-roots"]  # pyright: ignore[reportAny]
        if isinstance(exec_roots_raw, list):
            exec_roots = cast(list[str], exec_roots_raw)
            for entry in exec_roots:
                out_exec_envs.append({"root": str(entry)})

    pyright_config: dict[str, str | list[str] | list[dict[str, str]]] = {
        "venvPath": ".",
        "venv": ".venv",
        "include": out_include,
        "exclude": out_exclude,
        "ignore": out_ignore,
        "reportUnusedCallResult": "none",
        "reportExplicitAny": "none",
        "reportMissingTypeStubs": "none",
    }

    if out_exec_envs:
        pyright_config["executionEnvironments"] = out_exec_envs

    if (
        "tool" in config
        and "mono-dev" in config["tool"]
        and "reports" in config["tool"]["mono-dev"]
    ):
        reports_raw = config["tool"]["mono-dev"]["reports"]  # pyright: ignore[reportAny]
        if isinstance(reports_raw, dict):
            include = cast(dict[str, str], reports_raw)
            for key, value in include.items():
                pyright_config[f"report{key}"] = str(value)

    with open(
        "pyrightconfig.json", "w", encoding="utf8", newline="\n"
    ) as pyright_config_file:
        json.dump(
            pyright_config,
            pyright_config_file,
            ensure_ascii=True,
            indent=4,
            sort_keys=True,
        )


def _dump_format_dir() -> None:
    with open("pyproject.toml", "rb") as config_file:
        config = tomli.load(config_file)
    out_include: list[str] = []
    if (
        "tool" in config
        and "mono-dev" in config["tool"]
        and "include" in config["tool"]["mono-dev"]
    ):
        include_raw = config["tool"]["mono-dev"]["include"]  # pyright: ignore[reportAny]
        if isinstance(include_raw, list):
            include = cast(list[str], include_raw)
            for entry in include:
                entry = str(entry)
                out_include.append(entry)
    if not out_include:
        raise RuntimeError("must specify tool.mono-dev.include")

    # must ensure no newline is written
    sys.stdout.buffer.write(" ".join(out_include).encode("utf-8"))
