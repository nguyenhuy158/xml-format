import * as assert from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as vscode from 'vscode';
import { COMMANDS, EXTENSION_FULL_ID, EXTENSION_ID } from '../../constants';

const UNFORMATTED = '<odoo><record id="a" model="res.partner"><field name="name">A</field></record></odoo>';
const FORMATTED_LINE = '    <record id="a" model="res.partner">';
const INVALID = '<odoo><record></odoo>';
suite('Extension Test Suite', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'xml-formater-'));

    const openFile = async (name: string, content: string) => {
        const target = path.join(directory, name);
        fs.writeFileSync(target, content);
        const document = await vscode.workspace.openTextDocument(target);
        await vscode.window.showTextDocument(document);
        return document;
    };

    suiteSetup(async () => {
        await vscode.extensions.getExtension(EXTENSION_FULL_ID)?.activate();
    });

    suiteTeardown(async () => {
        await vscode.commands.executeCommand('workbench.action.closeAllEditors');
    });

    test('Format Document works for XML files', async () => {
        const document = await openFile('provider.xml', UNFORMATTED);
        const edits = await vscode.commands.executeCommand<vscode.TextEdit[]>(
            'vscode.executeFormatDocumentProvider', document.uri, { tabSize: 4, insertSpaces: true }
        );
        assert.strictEqual(edits?.length > 0, true);
        const formatted = new vscode.WorkspaceEdit();
        formatted.set(document.uri, edits);
        await vscode.workspace.applyEdit(formatted);
        assert.ok(document.getText().includes(FORMATTED_LINE), document.getText());
    });

    test('The extension command formats the open file', async () => {
        const document = await openFile('command.xml', UNFORMATTED);
        await vscode.commands.executeCommand(COMMANDS.formatDocument);
        assert.ok(document.getText().includes(FORMATTED_LINE), document.getText());
    });

    test('Invalid XML is left as it is', async () => {
        const document = await openFile('invalid.xml', INVALID);
        await vscode.commands.executeCommand(COMMANDS.formatDocument);
        assert.strictEqual(document.getText(), INVALID);
    });

    const formatsOnSave = async (section: string) => {
        const settings = vscode.workspace.getConfiguration(section);
        await settings.update('formatOnSave', true, vscode.ConfigurationTarget.Global);
        try {
            const document = await openFile(`${section}-save.xml`, UNFORMATTED);
            const edit = new vscode.WorkspaceEdit();
            edit.insert(document.uri, document.positionAt(UNFORMATTED.length), '\n');
            await vscode.workspace.applyEdit(edit);
            await document.save();
            assert.ok(fs.readFileSync(document.fileName, 'utf8').includes(FORMATTED_LINE), document.getText());
        } finally {
            await settings.update('formatOnSave', undefined, vscode.ConfigurationTarget.Global);
        }
    };

    test('The format on save setting of the extension formats the file', () => formatsOnSave(EXTENSION_ID));

    test('Only user commands are public', async () => {
        const commands = (await vscode.commands.getCommands(true)).filter(name => name.startsWith(`${EXTENSION_ID}.`));
        assert.deepStrictEqual(commands.sort(), Object.values(COMMANDS).sort());
    });
});
