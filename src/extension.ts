import * as vscode from 'vscode';
import {
    COMMANDS,
    EXTENSION_FULL_ID,
    EXTENSION_ID,
    OUTPUT_CHANNEL_NAME,
    RC_FILE_PATTERN,
    XML_FILE_EXTENSION,
    XML_FILE_PATTERN,
    XML_LANGUAGE_ID
} from './constants';
import { ErrorHighlighter } from './errorHighlighter';
import { XmlFormatter } from './formatters/xmlFormatter';
import { MESSAGES } from './messages';
import { ConfigManager } from './utils/config';

const XML_SELECTOR: vscode.DocumentSelector = [
    { language: XML_LANGUAGE_ID },
    { pattern: XML_FILE_PATTERN }
];

function isXmlDocument(document: vscode.TextDocument): boolean {
    return document.languageId === XML_LANGUAGE_ID || document.fileName.endsWith(XML_FILE_EXTENSION);
}

function createFormattingEdits(
    document: vscode.TextDocument,
    highlighter: ErrorHighlighter,
    log: vscode.LogOutputChannel
): vscode.TextEdit[] {
    const source = document.getText();
    if (!source.trim()) {
        return [];
    }
    if (!XmlFormatter.isXmlContent(source)) {
        vscode.window.showWarningMessage(MESSAGES.notXmlContent);
        return [];
    }

    try {
        const formatter = new XmlFormatter(ConfigManager.getFormatterOptions());
        const validation = formatter.validateXml(source);
        if (!validation.isValid) {
            const message = MESSAGES.invalidXml(validation.error ?? '', validation.line, validation.lineContent);
            log.warn(document.fileName, message);
            vscode.window.showWarningMessage(message);
            if (validation.line !== undefined) {
                highlighter.show(document, validation.line);
            }
            return [];
        }

        const formatted = formatter.formatXml(source);
        if (formatted === source) {
            return [];
        }
        const wholeDocument = new vscode.Range(document.positionAt(0), document.positionAt(source.length));
        return [vscode.TextEdit.replace(wholeDocument, formatted)];
    } catch (error) {
        const message = MESSAGES.formatFailed(error instanceof Error ? error.message : String(error));
        log.error(document.fileName, message);
        vscode.window.showErrorMessage(message);
        return [];
    }
}

function editorFormatsOnSave(document: vscode.TextDocument): boolean {
    const editorConfig = vscode.workspace.getConfiguration('editor', document);
    const defaultFormatter = editorConfig.get<string | null>('defaultFormatter');
    return editorConfig.get<boolean>('formatOnSave', false)
        && (!defaultFormatter || defaultFormatter === EXTENSION_FULL_ID);
}

export function activate(context: vscode.ExtensionContext): void {
    const log = vscode.window.createOutputChannel(OUTPUT_CHANNEL_NAME, { log: true });
    const highlighter = new ErrorHighlighter();
    const rcFileWatcher = vscode.workspace.createFileSystemWatcher(RC_FILE_PATTERN);
    const reloadConfiguration = () => ConfigManager.clearRcCache();

    const formatActiveDocument = async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage(MESSAGES.noActiveEditor);
            return;
        }
        if (!isXmlDocument(editor.document)) {
            vscode.window.showWarningMessage(MESSAGES.notXmlFile);
            return;
        }
        const edits = createFormattingEdits(editor.document, highlighter, log);
        if (edits.length > 0) {
            await editor.edit(builder => edits.forEach(edit => builder.replace(edit.range, edit.newText)));
        }
    };

    const showConfiguration = () => {
        log.info(MESSAGES.configuration(ConfigManager.getFormatterOptions()));
        log.show();
    };

    context.subscriptions.push(
        log,
        highlighter,
        rcFileWatcher,
        rcFileWatcher.onDidChange(reloadConfiguration),
        rcFileWatcher.onDidCreate(reloadConfiguration),
        rcFileWatcher.onDidDelete(reloadConfiguration),
        vscode.workspace.onDidChangeConfiguration(event => {
            if (event.affectsConfiguration(EXTENSION_ID)) {
                reloadConfiguration();
            }
        }),
        vscode.workspace.onDidChangeTextDocument(() => highlighter.clear()),
        vscode.window.onDidChangeActiveTextEditor(() => highlighter.clear()),
        vscode.languages.registerDocumentFormattingEditProvider(XML_SELECTOR, {
            provideDocumentFormattingEdits: document => createFormattingEdits(document, highlighter, log)
        }),
        vscode.workspace.onWillSaveTextDocument(event => {
            const { document } = event;
            if (isXmlDocument(document) && ConfigManager.getFormatOnSave() && !editorFormatsOnSave(document)) {
                event.waitUntil(Promise.resolve(createFormattingEdits(document, highlighter, log)));
            }
        }),
        vscode.commands.registerCommand(COMMANDS.formatDocument, formatActiveDocument),
        vscode.commands.registerCommand(COMMANDS.showConfiguration, showConfiguration)
    );
}

export function deactivate(): void {}
