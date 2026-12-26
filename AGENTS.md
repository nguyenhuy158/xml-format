# Rules for this repository

These rules are for people and for coding agents. The steps for a change are in [CONTRIBUTING.md](CONTRIBUTING.md).

## What must stay true

- Formatting never changes the meaning of a file: same elements, attributes, comments, `CDATA` and text. Only spaces and line breaks can change.
- With the default options, formatting a formatted file changes nothing.
- An invalid file is never changed.
- The extension ID `nguyenhuy158.xml-formater`, the `xml-formater.*` settings and the `.xmlformatterrc` options are public. The spelling stays. Do not rename or remove one without a major version.

## Code

- `src/formatters/` does not import `vscode`. Unit tests run it in plain Node.js.
- Read tags with `src/formatters/processors/markup.ts`. Do not search for tags with a new pattern: a value can contain `>` and quotes.
- Put user messages in `src/messages.ts` and shared names and limits in `src/constants.ts`.
- Write code, messages and docs in simple English. Let names explain the code, and add a comment only when the reason is not clear.
- A new option needs four changes: `package.json`, `src/utils/config.ts`, `.xmlformatterrc` and the table in `README.md`.

## Tests

- A bug fix starts with a test that fails.
- Do not edit an existing file in `src/test/fixtures/` to make a test pass. Fix the code. If the fixture is wrong, say so in the pull request.
- Put long XML in fixtures: `src/test/fixtures/<category>/<name>-input.xml` and `<name>-expected.xml`.
- Only `src/test/core/extension.test.ts` can use `vscode`. It runs inside a real VS Code.

## Git

- Change `main` only with a pull request.
- Title of a commit and a pull request: `type(scope): what changes`, for example `fix(formatter): keep CDATA`. Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`.
- Use npm, and commit `package-lock.json` when dependencies change.
- Never commit a token or a `.vsix` file.
