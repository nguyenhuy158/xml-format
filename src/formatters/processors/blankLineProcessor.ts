import { mapMarkup } from './markup';

const BLANK_LINES = /\n(?:[^\S\n]*\n)+/g;
const BLANK_LINES_MARKER = /^<!--__BLANK_LINES_(\d+)__-->$/;

function countLineBreaks(text: string): number {
    return text.split('\n').length - 1;
}

export function preserveBlankLinesAsComments(xml: string): string {
    return mapMarkup(xml, {
        text: text => text.replace(BLANK_LINES, lines => `\n<!--__BLANK_LINES_${countLineBreaks(lines) - 1}__-->\n`)
    });
}

export function restoreBlankLinesFromComments(xml: string, maximumBlankLines: number): string {
    return xml
        .split('\n')
        .filter(line => line.trim() !== '')
        .flatMap(line => {
            const marker = BLANK_LINES_MARKER.exec(line.trim());
            return marker ? Array<string>(Math.min(Number(marker[1]), maximumBlankLines)).fill('') : [line];
        })
        .join('\n');
}
