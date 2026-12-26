# Contributing

Thank you for helping. Small pull requests with one change are the easiest to review.

## Set up

You need Node.js 22 and VS Code.

```bash
git clone https://github.com/nguyenhuy158/xml-format.git
cd xml-format
npm ci
```

Press `F5` in VS Code to open a window with the extension loaded.

## Check your change

| Command | What it does |
|---|---|
| `npm run compile` | Build the code and the tests |
| `npm run lint` | Check the code style |
| `npm run test:unit` | Run the formatter tests. Run `compile` first |
| `npm run test:integration` | Run the tests inside VS Code. The first run downloads it |
| `npm test` | Run all of the above |
| `npm run package` | Build the `.vsix` file |

## Send a pull request

1. Open an issue first for a new option or a big change.
2. Add a test that fails without your change.
3. Read the rules in [AGENTS.md](AGENTS.md).
4. Add a line under `Unreleased` in [CHANGELOG.md](CHANGELOG.md) when users can see the change.
5. Use a title like `fix(formatter): keep CDATA`.

CI runs the same checks on Linux, Windows and macOS.

## Release

For maintainers:

1. Move the `Unreleased` lines in `CHANGELOG.md` to a new version, and set the same version with `npm version <version> --no-git-tag-version`.
2. Merge that change to `main`.
3. Push the tag: `git tag v<version> && git push origin v<version>`.

The release workflow runs the tests, creates the GitHub release and publishes to both stores. It needs the repository secrets `VSCE_PAT` and `OVSX_PAT`. A store without a secret is skipped.
