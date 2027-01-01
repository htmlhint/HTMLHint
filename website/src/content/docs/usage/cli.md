---
id: cli
title: Command-Line Interface (CLI)
description: Use HTMLHint from the command line to lint your HTML files. There are several options available to customize the behavior of the linter.
sidebar:
  order: 1
---

You can use HTMLHint on the command-line. For example:

```shell
npx htmlhint index.html
```

Use `npx htmlhint --help` to print the CLI documentation.

If a URL can't be fetched, HTMLHint prints the reason to stderr and exits with 1, unless `--warn` is used.

## Options

In addition to the [standard options](/usage/options/), the CLI accepts:

### `--nocolor`

Disable color in the output.

### `--init`

Create a new HTMLHint configuration file (`.htmlhintrc`) in the current directory with default rules. If a configuration file already exists, this command will exit successfully without making changes.

```shell
npx htmlhint --init
```

### `--list, -l`

Show all the rules available

### `--rules, -r`

Set all of the rules available, as a comma-separated list. For example, `--rules="tag-pair,id-class-value=underline"`

Spaces around the commas are ignored. Values are set with `=`, and if a name doesn't match any rule, HTMLHint prints an error to stderr and exits with 1. A rule with the value `false` is turned off.

### `--rulesdir, -R`

Load custom rules from file or folder. See the [custom rules documentation](/usage/custom-rules/) for detailed information on creating and using custom rules.

```shell
# Load a single custom rule file
npx htmlhint --rulesdir ./my-custom-rule.js index.html

# Load all custom rules from a directory
npx htmlhint --rulesdir ./custom-rules/ index.html
```

### `--version, -V`

Show the currently installed version of HTMLHint.
