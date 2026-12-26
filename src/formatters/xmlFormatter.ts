import { XMLParser, XMLBuilder, XMLValidator } from 'fast-xml-parser';
import { XmlFormatterOptions } from './types';
import { preserveBlankLinesAsComments, restoreBlankLinesFromComments } from './processors/blankLineProcessor';
import {
    decodeQuotes,
    mapMarkup,
    printAttribute,
    printRawAttribute,
    printStartTag,
    readLeadingStartTag,
    StartTag
} from './processors/markup';
import { dropComments, protectContent, restoreContent } from './processors/protectedContent';

export { XmlFormatterOptions } from './types';

const EMPTY_VOID_ELEMENT = /(<(br|hr|img|input|meta|link)(?:\s(?:[^"'>]|"[^"]*"|'[^']*')*)?)><\/\2>/g;
const TEXT_WITH_CLOSING_TAG = /^([^<]+)(<\/[^>]+>)$/;

export class XmlFormatter {
    private options: XmlFormatterOptions;

    constructor(options: Partial<XmlFormatterOptions> = {}) {
        this.options = {
            indentSize: options.tabSize || 4,  // Use tabSize if provided, fallback to 4
            indentType: 'spaces',
            maxLineLength: 80,
            preserveAttributes: true,
            formatAttributes: false,
            sortAttributes: false,
            selfClosingTags: true,
            closeTagOnNewLine: false,
            preserveComments: true,
            maximumBlankLines: 1,
            ...options
        };
    }

    public formatXml(xmlContent: string): string {
        const validation = this.validateXml(xmlContent);
        if (!validation.isValid) {
            throw new Error(`XML formatting failed: ${validation.error}`);
        }

        try {
            const { xml, blocks } = protectContent(xmlContent);
            const visibleXml = this.options.preserveComments ? xml : dropComments(xml, blocks);
            const { prefix, mainContent, suffix } = this.extractPrefixSuffix(visibleXml);
            const parseable = mapMarkup(preserveBlankLinesAsComments(mainContent), {
                startTag: tag => printStartTag(tag, printRawAttribute)
            });
            const indented = this.indent(this.indent(parseable));
            const formatted = this.breakLongTags(this.useReadableQuotes(indented));
            const withBlankLines = restoreBlankLinesFromComments(formatted, this.options.maximumBlankLines);
            const trimmed = withBlankLines.split('\n').map(line => line.trimEnd()).join('\n');
            return restoreContent(prefix + trimmed + suffix, blocks);
        } catch (error) {
            throw new Error(`XML formatting failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    private indent(xml: string): string {
        const sharedOptions = {
            ignoreAttributes: false,
            preserveOrder: true,
            commentPropName: '#comment',
            processEntities: false
        };
        const parsed = new XMLParser({
            ...sharedOptions,
            trimValues: false,
            parseTagValue: false,
            parseAttributeValue: false,
            allowBooleanAttributes: true
        }).parse(xml);
        const built = new XMLBuilder({
            ...sharedOptions,
            format: true,
            indentBy: this.getIndentString(),
            suppressEmptyNode: this.options.selfClosingTags,
            suppressBooleanAttributes: false
        }).build(parsed);
        return built.replace(EMPTY_VOID_ELEMENT, (_: string, start: string) => `${start}/>`);
    }

    private useReadableQuotes(xml: string): string {
        return mapMarkup(xml, {
            startTag: tag => printStartTag(tag, printAttribute),
            text: decodeQuotes
        });
    }

    private extractPrefixSuffix(xml: string): { prefix: string; mainContent: string; suffix: string } {
        const rootStart = xml.search(/<[^!?]/);
        const root = rootStart === -1 ? null : readLeadingStartTag(xml.slice(rootStart));
        if (!root) {
            return { prefix: '', mainContent: xml, suffix: '' };
        }
        const closingTag = `</${root.tag.name}>`;
        const closingStart = xml.lastIndexOf(closingTag);
        const rootEnd = closingStart === -1 ? rootStart + root.source.length : closingStart + closingTag.length;
        return {
            prefix: xml.slice(0, rootStart),
            mainContent: xml.slice(rootStart, rootEnd),
            suffix: xml.slice(rootEnd)
        };
    }

    private getIndentString(): string {
        return this.options.indentType === 'tabs' ? '\t' : ' '.repeat(this.options.indentSize);
    }

    private breakLongTags(xml: string): string {
        return xml.split('\n').map(line => this.breakLongTag(line)).join('\n');
    }

    private breakLongTag(line: string): string {
        const content = line.trimStart();
        const start = line.length > this.options.maxLineLength ? readLeadingStartTag(content) : null;
        if (!start || start.tag.attributes.length === 0) {
            return line;
        }
        const indent = line.slice(0, line.length - content.length);
        const rest = content.slice(start.source.length);
        if (this.options.formatAttributes) {
            const attributes = this.options.sortAttributes
                ? [...start.tag.attributes].sort((first, second) => first.name.localeCompare(second.name))
                : start.tag.attributes;
            return this.printTagOverLines({ ...start.tag, attributes }, indent, this.options.closeTagOnNewLine)
                + this.moveTextToOwnLine(rest, indent);
        }
        return this.isAlwaysBroken(start.tag) ? this.printTagOverLines(start.tag, indent, true) + rest : line;
    }

    private moveTextToOwnLine(rest: string, indent: string): string {
        return rest.replace(TEXT_WITH_CLOSING_TAG, (_, text: string, closingTag: string) =>
            `\n${indent}${this.getIndentString()}${text}\n${indent}${closingTag}`
        );
    }

    private isAlwaysBroken(tag: StartTag): boolean {
        return tag.name === 'xpath'
            || (tag.name === 'button' && tag.selfClosing)
            || (tag.name === 'field' && tag.attributes.some(({ value }) => value === 'inherit_id'));
    }

    private printTagOverLines(tag: StartTag, indent: string, closeOnNewLine: boolean): string {
        const attributeIndent = `\n${indent}${this.getIndentString()}`;
        const attributes = tag.attributes.map(attribute => attributeIndent + printAttribute(attribute)).join('');
        return `${indent}<${tag.name}${attributes}${closeOnNewLine ? `\n${indent}` : ''}${tag.selfClosing ? '/' : ''}>`;
    }

    /**
     * Validate XML syntax before formatting
     */
    public validateXml(xmlContent: string): { isValid: boolean; error?: string; line?: number; lineContent?: string } {
        try {
            // Use XMLValidator for strict validation
            const validationResult = XMLValidator.validate(xmlContent, {
                allowBooleanAttributes: true
            });

            if (validationResult !== true) {
                // validationResult is an error object when validation fails
                const error = validationResult as any;
                const errorMessage = error.err?.msg || 'Unknown validation error';
                const lineNumber = error.err?.line;
                const columnNumber = error.err?.col;

                let lineContent: string | undefined;
                if (lineNumber !== undefined) {
                    const lines = xmlContent.split('\n');
                    if (lineNumber > 0 && lineNumber <= lines.length) {
                        const fullLineContent = lines[lineNumber - 1].trim();
                        // Truncate to 20 characters and add ellipsis if longer
                        lineContent = fullLineContent.length > 20
                            ? fullLineContent.substring(0, 20) + '...'
                            : fullLineContent;
                    }
                }

                // Build detailed error message
                let detailedError = errorMessage;
                if (columnNumber !== undefined) {
                    detailedError += ` (column ${columnNumber})`;
                }

                return {
                    isValid: false,
                    error: detailedError,
                    line: lineNumber,
                    lineContent
                };
            }

            // Double-check by trying to parse
            const parser = new XMLParser({
                ignoreAttributes: false,
                stopNodes: ['*.#text'],
                commentPropName: this.options.preserveComments ? '#comment' : undefined
            });
            parser.parse(xmlContent);

            return { isValid: true };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown validation error';

            // Try to extract line number from error message
            const lineMatch = errorMessage.match(/(?:line|Line)\s*(\d+)/i);
            const lineNumber = lineMatch ? parseInt(lineMatch[1], 10) : undefined;

            let lineContent: string | undefined;
            if (lineNumber !== undefined) {
                const lines = xmlContent.split('\n');
                if (lineNumber > 0 && lineNumber <= lines.length) {
                    const fullLineContent = lines[lineNumber - 1].trim();
                    lineContent = fullLineContent.length > 20
                        ? fullLineContent.substring(0, 20) + '...'
                        : fullLineContent;
                }
            }

            return {
                isValid: false,
                error: errorMessage,
                line: lineNumber,
                lineContent
            };
        }
    }

    /**
     * Check if content appears to be XML
     */
    public static isXmlContent(content: string): boolean {
        const trimmed = content.trim();
        return trimmed.startsWith('<') && (
            trimmed.includes('<?xml') ||
            trimmed.match(/<[a-zA-Z][^>]*>/) !== null
        );
    }

    /**
     * Get default formatting options
     */
    public static getDefaultOptions(): XmlFormatterOptions {
        return {
            indentSize: 2,
            indentType: 'spaces',
            maxLineLength: 120,
            preserveAttributes: true,
            formatAttributes: false,
            sortAttributes: false,
            selfClosingTags: true,
            closeTagOnNewLine: false,
            preserveComments: true,
            maximumBlankLines: 1
        };
    }
}

/**
 * Quick format function for simple use cases
 */
export function formatXml(xmlContent: string, options?: Partial<XmlFormatterOptions>): string {
    const formatter = new XmlFormatter(options);
    return formatter.formatXml(xmlContent);
}

/**
 * Validate XML content
 */
export function validateXml(xmlContent: string): { isValid: boolean; error?: string; line?: number; lineContent?: string } {
    const formatter = new XmlFormatter();
    return formatter.validateXml(xmlContent);
}