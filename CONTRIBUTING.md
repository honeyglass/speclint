# Contributing

Pull requests and ideas are welcome. Before you build a new feature or change how speclint behaves,
[open an issue](../../issues/new) so we can talk it through first.
Everyone here follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Prerequisites

- **pnpm**, in the version `packageManager` in [package.json](package.json) pins.

[flake.nix](flake.nix) brings Node and pnpm: run `nix develop` to open a shell with both.
Then install the dependencies:

```sh
pnpm install --frozen-lockfile
```

## Development

```sh
pnpm run format
pnpm run format:check
```

## Before you open a pull request

Make sure these pass:

```sh
pnpm run build
pnpm run typecheck
pnpm run test
pnpm run test:e2e
pnpm run lint
pnpm run speed
pnpm run format:check
```

Commit `dist/` as `pnpm run build` leaves it: a consumer installs it from GitHub without a build
step, and `pnpm run test` and CI fail when it differs from the build of the code.

Write each commit message as a [Conventional Commit](https://www.conventionalcommits.org), such as
`fix(core): refuse an empty name`. The description of a pull request is its commit message, so it
says what changes and why.

## License

By contributing, you agree that your contribution is licensed under the
[AGPL-3.0-only](LICENSE), the license of speclint. The files in [brand/](brand/) are the project's
identity and stay outside that license.
