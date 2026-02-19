import * as vscode from "vscode";

const ROUTE_PATTERN =
  /^(GET|POST|PUT|DELETE|PATCH|HEAD|OPTIONS|->)\s+\S+\s+([\w.]+)\.(\w+)/;

const EXCLUDE_GLOB = "{**/target/**,**/.metals/**,**/.bloop/**}";

export class RouteDefinitionProvider implements vscode.DefinitionProvider {
  async provideDefinition(
    document: vscode.TextDocument,
    position: vscode.Position
  ): Promise<vscode.Location | undefined> {
    const lineText = document.lineAt(position).text;
    const routeMatch = lineText.match(ROUTE_PATTERN);
    if (!routeMatch) return;

    const [, , controllerFqn, methodName] = routeMatch;
    const parts = controllerFqn.split(".");
    const className = parts[parts.length - 1];
    const packagePath = parts.slice(0, -1).join("/");

    // Only provide definition when cursor is in the controller portion, not the URL path
    const controllerStart = lineText.indexOf(controllerFqn);
    if (controllerStart < 0 || position.character < controllerStart) return;

    const wordRange = document.getWordRangeAtPosition(position);
    if (!wordRange) return;
    const word = document.getText(wordRange);

    // Use VS Code's built-in file search — works regardless of project layout
    const files = await vscode.workspace.findFiles(
      `**/${packagePath}/${className}.scala`,
      EXCLUDE_GLOB
    );
    if (files.length === 0) return;

    const fileDoc = await vscode.workspace.openTextDocument(files[0]);

    if (word === methodName) {
      return findMethod(fileDoc, files[0], methodName) ?? findClass(fileDoc, files[0], className);
    } else {
      return findClass(fileDoc, files[0], className);
    }
  }
}

function findClass(
  doc: vscode.TextDocument,
  uri: vscode.Uri,
  className: string
): vscode.Location | undefined {
  const pattern = new RegExp(`\\b(?:class|object|trait)\\s+${className}\\b`);
  for (let i = 0; i < doc.lineCount; i++) {
    const line = doc.lineAt(i).text;
    if (pattern.test(line)) {
      const col = line.indexOf(className);
      return new vscode.Location(uri, new vscode.Position(i, col));
    }
  }
}

function findMethod(
  doc: vscode.TextDocument,
  uri: vscode.Uri,
  methodName: string
): vscode.Location | undefined {
  const pattern = new RegExp(`\\bdef\\s+${methodName}\\b`);
  for (let i = 0; i < doc.lineCount; i++) {
    const line = doc.lineAt(i).text;
    if (pattern.test(line)) {
      const col = line.indexOf(methodName);
      return new vscode.Location(uri, new vscode.Position(i, col));
    }
  }
}
