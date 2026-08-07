const vscode = require("vscode");
const { execFile } = require("child_process");

let statusBarItem;
let prUrl = null;

function run(cmd, args, cwd) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { cwd, timeout: 15000 }, (err, stdout) => {
      if (err) reject(err);
      else resolve(stdout.trim());
    });
  });
}

function getWorkspaceFolder() {
  const folders = vscode.workspace.workspaceFolders;
  return folders && folders.length ? folders[0].uri.fsPath : null;
}

async function refresh() {
  const cwd = getWorkspaceFolder();
  if (!cwd) {
    statusBarItem.hide();
    return;
  }

  try {
    // gh pr view resolves the PR for the current branch, if any
    const out = await run(
      "gh",
      ["pr", "view", "--json", "number,title,url,state"],
      cwd
    );
    const pr = JSON.parse(out);
    prUrl = pr.url;
    const icon =
      pr.state === "MERGED"
        ? "$(git-merge)"
        : pr.state === "CLOSED"
        ? "$(git-pull-request-closed)"
        : "$(git-pull-request)";
    statusBarItem.text = `${icon} PR #${pr.number}`;
    // VS Code only permits warningBackground or errorBackground here
    statusBarItem.backgroundColor = new vscode.ThemeColor(
      "statusBarItem.warningBackground"
    );
    statusBarItem.tooltip = `${pr.title}\n${pr.url}\nClick to open on GitHub`;
    statusBarItem.show();
  } catch {
    // No PR for this branch, not a repo, or gh not authenticated
    prUrl = null;
    statusBarItem.hide();
  }
}

function watchBranchChanges(context) {
  const gitExt = vscode.extensions.getExtension("vscode.git");
  if (!gitExt) return;
  gitExt.activate().then((exports) => {
    const api = exports.getAPI(1);
    const hook = (repo) =>
      context.subscriptions.push(repo.state.onDidChange(() => refresh()));
    api.repositories.forEach(hook);
    context.subscriptions.push(api.onDidOpenRepository(hook));
  });
}

function activate(context) {
  statusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Left,
    100
  );
  statusBarItem.command = "branchPrStatus.open";
  context.subscriptions.push(statusBarItem);

  context.subscriptions.push(
    vscode.commands.registerCommand("branchPrStatus.open", () => {
      if (prUrl) vscode.env.openExternal(vscode.Uri.parse(prUrl));
    }),
    vscode.commands.registerCommand("branchPrStatus.refresh", refresh)
  );

  watchBranchChanges(context);
  refresh();
  // Periodic refresh so a newly opened PR shows up without a reload
  const interval = setInterval(refresh, 60000);
  context.subscriptions.push({ dispose: () => clearInterval(interval) });
}

function deactivate() {}

module.exports = { activate, deactivate };
