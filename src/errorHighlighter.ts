import * as vscode from 'vscode';
import { DEFAULT_HIGHLIGHT_DURATION_MS, EXTENSION_ID } from './constants';

export class ErrorHighlighter implements vscode.Disposable {
    private timer: NodeJS.Timeout | undefined;
    private readonly decoration = vscode.window.createTextEditorDecorationType({
        backgroundColor: 'rgba(255, 0, 0, 0.15)',
        border: '1px solid rgba(255, 0, 0, 0.8)',
        borderWidth: '0 0 0 3px',
        isWholeLine: true,
        overviewRulerColor: 'rgba(255, 0, 0, 0.8)',
        overviewRulerLane: vscode.OverviewRulerLane.Left
    });

    public show(document: vscode.TextDocument, lineNumber: number): void {
        const editor = vscode.window.activeTextEditor;
        if (editor?.document !== document || lineNumber < 1 || lineNumber > document.lineCount) {
            return;
        }
        const { range } = document.lineAt(lineNumber - 1);
        editor.setDecorations(this.decoration, [range]);
        editor.revealRange(range, vscode.TextEditorRevealType.InCenterIfOutsideViewport);
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.clear(), this.duration());
    }

    public clear(): void {
        clearTimeout(this.timer);
        vscode.window.visibleTextEditors.forEach(editor => editor.setDecorations(this.decoration, []));
    }

    public dispose(): void {
        clearTimeout(this.timer);
        this.decoration.dispose();
    }

    private duration(): number {
        return vscode.workspace
            .getConfiguration(EXTENSION_ID)
            .get<number>('highlightErrorDuration', DEFAULT_HIGHLIGHT_DURATION_MS);
    }
}
