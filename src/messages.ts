export const MESSAGES = {
    noActiveEditor: 'Open an XML file first.',
    notXmlFile: 'This command only works with XML files.',
    notXmlContent: 'This file does not look like XML, so it was not formatted.',
    formatFailed: (reason: string) => `XML formatting failed: ${reason}`,
    invalidXml: (reason: string, line?: number, lineContent?: string) => {
        const place = line === undefined ? '' : ` Line ${line}${lineContent ? `: "${lineContent}"` : ''}.`;
        return `Invalid XML, so it was not formatted.${place} ${reason}`;
    },
    configuration: (options: object) => `Options in use:\n${JSON.stringify(options, null, 2)}`
};
