export interface Attribute {
    name: string;
    value: string | null;
}

export interface StartTag {
    name: string;
    attributes: Attribute[];
    selfClosing: boolean;
}

interface MarkupHandlers {
    startTag?: (tag: StartTag, source: string) => string;
    text?: (text: string) => string;
}

const DOUBLE_QUOTE = '"';
const SINGLE_QUOTE = "'";
const DOUBLE_QUOTE_ENTITY = '&quot;';
const SINGLE_QUOTE_ENTITY = '&apos;';

const START_TAG = String.raw`<([^\s!?/>"'=]+)((?:[^"'>]|"[^"]*"|'[^']*')*)>`;
const OTHER_MARKUP = String.raw`<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<![^>]*>|</[^>]*>`;
const LEADING_START_TAG = new RegExp(`^${START_TAG}`);
const ATTRIBUTE = /([^\s=/"'>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g;

function escapeDoubleQuotes(value: string): string {
    return value.replaceAll(DOUBLE_QUOTE, DOUBLE_QUOTE_ENTITY);
}

function toStartTag(name: string, body: string): StartTag {
    const attributes = [...body.matchAll(ATTRIBUTE)].map(([, attributeName, doubleQuoted, singleQuoted]) => ({
        name: attributeName,
        value: doubleQuoted ?? (singleQuoted === undefined ? null : escapeDoubleQuotes(singleQuoted))
    }));
    return { name, attributes, selfClosing: body.endsWith('/') };
}

export function readLeadingStartTag(xml: string): { tag: StartTag; source: string } | null {
    const match = LEADING_START_TAG.exec(xml);
    return match && { tag: toStartTag(match[1], match[2]), source: match[0] };
}

export function mapMarkup(xml: string, handlers: MarkupHandlers): string {
    const markup = new RegExp(`${OTHER_MARKUP}|${START_TAG}`, 'g');
    const mapText = handlers.text ?? (text => text);
    let result = '';
    let position = 0;
    for (const match of xml.matchAll(markup)) {
        const [source, name, body] = match;
        result += mapText(xml.slice(position, match.index));
        result += name && handlers.startTag ? handlers.startTag(toStartTag(name, body), source) : source;
        position = match.index + source.length;
    }
    return result + mapText(xml.slice(position));
}

export function printAttribute({ name, value }: Attribute): string {
    if (value === null) {
        return name;
    }
    const withApostrophes = value.replaceAll(SINGLE_QUOTE_ENTITY, SINGLE_QUOTE);
    if (withApostrophes.includes(SINGLE_QUOTE) || !value.includes(DOUBLE_QUOTE_ENTITY)) {
        return `${name}="${withApostrophes}"`;
    }
    return `${name}='${value.replaceAll(DOUBLE_QUOTE_ENTITY, DOUBLE_QUOTE)}'`;
}

export function printRawAttribute({ name, value }: Attribute): string {
    return value === null ? name : `${name}="${value}"`;
}

export function printStartTag(tag: StartTag, print: (attribute: Attribute) => string): string {
    return `<${[tag.name, ...tag.attributes.map(print)].join(' ')}${tag.selfClosing ? '/' : ''}>`;
}

export function decodeQuotes(text: string): string {
    return text.replaceAll(SINGLE_QUOTE_ENTITY, SINGLE_QUOTE).replaceAll(DOUBLE_QUOTE_ENTITY, DOUBLE_QUOTE);
}
