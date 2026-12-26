export const EXTENSION_ID = 'xml-formater';
export const EXTENSION_FULL_ID = 'nguyenhuy158.xml-formater';
export const OUTPUT_CHANNEL_NAME = 'XML Formatter';
export const XML_LANGUAGE_ID = 'xml';
export const XML_FILE_PATTERN = '**/*.xml';
export const XML_FILE_EXTENSION = '.xml';
export const RC_FILE_NAME = '.xmlformatterrc';
export const RC_FILE_PATTERN = `**/${RC_FILE_NAME}`;

export const COMMANDS = {
    formatDocument: `${EXTENSION_ID}.formatDocument`,
    showConfiguration: `${EXTENSION_ID}.showConfiguration`
} as const;

export const DEFAULT_HIGHLIGHT_DURATION_MS = 5000;
