import * as vscode from "vscode";

const ROUTE_LINE =
  /^(GET|POST|PUT|DELETE|PATCH|HEAD|OPTIONS|->)\s+(\S+)\s+(.+)$/;

interface RouteLine {
  lineIndex: number;
  method: string;
  path: string;
  rest: string;
}

export class RouteFormattingProvider
  implements vscode.DocumentFormattingEditProvider
{
  provideDocumentFormattingEdits(
    document: vscode.TextDocument
  ): vscode.TextEdit[] {
    const config = vscode.workspace.getConfiguration(
      "playRoutes.formatting"
    );
    const minPadding: number = config.get("paddingSpaces", 3);
    const methodColumnWidth: number = config.get("methodColumnWidth", 8);
    const pathColumnWidth: number = config.get("pathColumnWidth", 80);

    const routes: RouteLine[] = [];

    for (let i = 0; i < document.lineCount; i++) {
      const text = document.lineAt(i).text.trim();
      if (!text || text.startsWith("#")) continue;

      const match = text.match(ROUTE_LINE);
      if (!match) continue;

      const [, method, path, rest] = match;
      routes.push({ lineIndex: i, method, path, rest });
    }

    return routes.flatMap(({ lineIndex, method, path, rest }) => {
      const methodPadded = method.padEnd(methodColumnWidth);
      // If path fits within fixed column, pad to it; otherwise use minimum padding
      const pathPadded =
        path.length + minPadding <= pathColumnWidth
          ? path.padEnd(pathColumnWidth)
          : path + " ".repeat(minPadding);
      const formatted = methodPadded + pathPadded + rest;
      const original = document.lineAt(lineIndex).text;
      if (formatted === original) return [];
      return [
        vscode.TextEdit.replace(document.lineAt(lineIndex).range, formatted),
      ];
    });
  }
}
