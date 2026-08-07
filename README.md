# Branch PR Status

Shows the current branch's GitHub pull request in the VS Code status bar. Click it to open the PR on GitHub.

## Requirements

- [GitHub CLI](https://cli.github.com) (`gh`) installed and authenticated (`gh auth login`).

## How it works

- On startup, branch change, or every 60s, it runs `gh pr view` in the workspace to find a PR for the current branch.
- If a PR exists, the status bar shows `PR #<number>` with a highlighted (warning-colored) background (icon reflects open/merged/closed). Clicking opens it in your browser.
- If there's no PR, the item is hidden.

## Commands

- `Branch PR: Refresh` — manually re-check for a PR.

## Install locally

```sh
npm run package        # builds branch-pr-status-0.0.1.vsix
code --install-extension branch-pr-status-0.0.1.vsix
```

Or press F5 in this folder to try it in an Extension Development Host.
