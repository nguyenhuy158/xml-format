const COMMENT_START = '<!--';
const PROTECTED_MARKUP = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>/g;
const PLACEHOLDER = /__XMLFMT_KEEP_(\d+)__/g;

export function protectContent(xml: string): { xml: string; blocks: string[] } {
    const blocks: string[] = [];
    const withPlaceholders = xml.replace(PROTECTED_MARKUP, block => {
        blocks.push(block);
        return `__XMLFMT_KEEP_${blocks.length - 1}__`;
    });
    return { xml: withPlaceholders, blocks };
}

export function dropComments(xml: string, blocks: string[]): string {
    return xml.replace(PLACEHOLDER, (placeholder, index) =>
        blocks[Number(index)].startsWith(COMMENT_START) ? '' : placeholder
    );
}

export function restoreContent(xml: string, blocks: string[]): string {
    return xml.replace(PLACEHOLDER, (_, index) => blocks[Number(index)]);
}
