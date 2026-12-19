# Python

> [!NOTE]
> This chapter is mainly documentation for myself as a single source of truth
> for configurations.
> 
> If you are looking for setup documentation for Python, see [here](../standard/tools.html#python)

## Tools

Python projects use:
- `uv` for package/dependency management
- `basedpyright` for language service and type checking
- `ruff` for linting and formatting

`mono-dev` packages itself as a python package.
In Python projects, add `mono-dev` as a depedency which will get all
dev tools installed as transitive dependencies. However,
because the python packaging ecosystem is very bad, `mono-dev` has
to be added as a submodule:

```sh
magoo install https://github.com/Pistonight/mono-dev mono-dev --branch main --name mono-dev
```

#### Template: `pyproject.toml`
-   ```toml
    [project]
    name = "my-package"
    version = "0.1.0"
    description = "CHANGE"
    requires-python = ">=3.14"
    dependencies = [
    ]

    [dependency-groups]
    dev = [
        "mono-dev"
    ]

    [tool.uv.sources]
    mono-dev = { path = "mono-dev", editable = true }

    [project.scripts] # if the project has a runnable CLI
    my-package = "my_package.cli:main"

    [tool.mono-dev]
    include = ["src"] # directories that should be type checked

    [tool.ruff]
    extend-exclude = ["path/to/exclude"] # directories excluded from type checking and linting
    ```

#### Template: `.gitignore`
-   ```gitignore
    # mono-dev: pyuv gitignores
    pyrightconfig.json
    __pycache__
    .venv
    .ruff_cache
    /dist
    /docs
    ```

#### Template: `Taskfile.yml`
-   ```yaml
    version: '3'

    includes:
      pyuv:
        taskfile: ./mono-dev/task/pyuv.yaml
        internal: true
        optional: true

    tasks:
      install:
        - magoo install
        - uv sync
      check:
        - task: pyuv:check
      fix:
        - task: pyuv:fix
    ```

## Pyright configuration
The Pyright configuration `pyrightconfig.json` is automatically generated
by `mono-dev`, and is git-ignored. The `[tool.mono-dev]` section
provides way to customize the generated config:

- `include = []`: array of source directories, becomes the `include` field in pyright config.
- `reports = {}`: object of rule to values. The key are the pyright rules without the `report` prefix,
  and the value is the override (like `"none"`). This is mostly used to turn off annoying pyright warnings
  when needed.
- `exec-roots = []`: array of directories that gets generated as `root` of `executionEnvironments`
