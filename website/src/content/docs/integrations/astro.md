---
id: astro
title: Astro
description: Lint the static HTML that Astro generates with HTMLHint.
sidebar:
  order: 2
---

HTMLHint checks HTML, not `.astro` component syntax. Run it after building your Astro site to catch issues in the generated pages.

## Check a static Astro build

Add HTMLHint as a development dependency in your Astro project:

```shell
npm install --save-dev htmlhint
```

Add a `lint:html` script alongside your existing build script in `package.json`:

```json
{
  "scripts": {
    "build": "astro build",
    "lint:html": "htmlhint \"dist/**/*.html\""
  }
}
```

Run the build and lint the result:

```shell
npm run build && npm run lint:html
```

The quotes let HTMLHint expand the glob. If you set a different Astro `outDir`, replace `dist` with that directory. Keep your [`.htmlhintrc` configuration](/configuration/) in the project root, and run the command from there.

## Use the results

For example, enable [`alt-require`](/rules/alt-require/) to detect an image in a generated page that is missing an `alt` attribute. HTMLHint reports the output file and line, not the original Astro source. Fix the corresponding component or layout, then build and check again. Do not edit the files in `dist` directly.

For server-rendered routes, there may be no HTML file in the build output to lint. This workflow checks only the pages Astro writes to disk, such as prerendered routes.
