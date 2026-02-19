# Play Routes

VS Code extension for Play Framework `.routes` files.

## Features

- **Syntax highlighting** — HTTP methods, URL paths, path params (`:id`, `*id`), controller namespaces, method names, parameter names/types, and `### swagger ###` doc blocks
- **Go to definition** — Cmd+click on the controller class name to jump to the class definition, or Cmd+click on the method name to jump directly to that method. Clicking on the URL path does not trigger navigation.
- **Formatting** — Aligns `METHOD`, `path`, and `controller` to fixed column positions across all routes in the file

## Installation

### Locally

1. `npm run package`
2. within VSCode `shift + command + p` "Extensions: Install from vsix..."

### Production

Download the latest `.vsix` from the [Releases](../../releases) tab and install via **Extensions: Install from VSIX...** (`Cmd+Shift+P`).

## Formatting

To disable format-on-save, add to `.vscode/settings.json`:

```json
"[routes]": {
  "editor.formatOnSave": false
}
```

Run **Format Document** (`Shift+Option+F`) to align all routes to fixed column positions.

Column widths are fixed, so routes align consistently regardless of outliers. Routes with paths that exceed `pathColumnWidth` fall back to `paddingSpaces` minimum spacing. Configurable in VS Code settings:

| Setting                                   | Default | Description                                                                                       |
| ----------------------------------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `playRoutes.formatting.methodColumnWidth` | `8`     | Width of the HTTP method column (`OPTIONS` is 7 chars)                                            |
| `playRoutes.formatting.pathColumnWidth`   | `80`    | Where the controller column starts. Tune this if the controller feels too far right or too close. |
| `playRoutes.formatting.paddingSpaces`     | `3`     | Minimum spaces between columns for routes that exceed `pathColumnWidth`                           |

## Releasing a new version

Prerequisites: `node` and `gh` (GitHub CLI) installed, run `npm install` once from this directory.

1. Bump `version` in `package.json`
2. Build, commit, and publish:

```bash
npm run package  # compiles and creates .vsix

VERSION=$(node -p "require('./package.json').version")
git add package.json
git commit -m "v$VERSION"
git push
gh release create "v$VERSION" "play-routes-$VERSION.vsix" --title "v$VERSION" --notes ""
```

The `.vsix` is attached to the GitHub release. Others install it via **Extensions: Install from VSIX...** after downloading from the Releases tab.
