import * as vscode from "vscode";
import { RouteDefinitionProvider } from "./definition";
import { RouteFormattingProvider } from "./formatting";

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.languages.registerDefinitionProvider(
      { language: "routes" },
      new RouteDefinitionProvider()
    ),
    vscode.languages.registerDocumentFormattingEditProvider(
      { language: "routes" },
      new RouteFormattingProvider()
    )
  );
}

export function deactivate(): void {}
