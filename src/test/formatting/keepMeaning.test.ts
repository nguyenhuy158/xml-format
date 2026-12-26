import * as assert from 'assert';
import { XmlFormatter } from '../../formatters/xmlFormatter';
import { XmlFormatterOptions } from '../../formatters/types';

const SPLIT_ATTRIBUTES: Partial<XmlFormatterOptions> = { formatAttributes: true, maxLineLength: 40 };

function format(xml: string, options: Partial<XmlFormatterOptions> = {}): string {
    return new XmlFormatter({ maxLineLength: 120, maximumBlankLines: 0, ...options }).formatXml(xml);
}

suite('Formatting keeps the meaning of the file', () => {
    test('A greater-than sign inside a value does not end the tag', () => {
        const xml = '<form><field name="amount" invisible="amount &gt; 0 or total > 10" string="Total"/></form>';
        assert.strictEqual(format(xml, SPLIT_ATTRIBUTES), [
            '<form>',
            '    <field',
            '        name="amount"',
            '        invisible="amount &gt; 0 or total > 10"',
            '        string="Total"/>',
            '</form>'
        ].join('\n'));
    });

    test('Attribute names with a dash, dot or colon are kept when a tag is split', () => {
        const xml = '<div><a class="btn" t-on-click.prevent="open" data-hotkey="q" xlink:href="#a"/></div>';
        const result = format(xml, SPLIT_ATTRIBUTES);
        ['t-on-click.prevent="open"', 'data-hotkey="q"', 'xlink:href="#a"', 'class="btn"']
            .forEach(attribute => assert.ok(result.includes(attribute), result));
    });

    test('A long button keeps all attributes with the default options', () => {
        const xml = `<form>\n    <header>\n        <button name="action_post" type="object" data-hotkey="v" context="{'validate': True}" string="Confirm the document"/>\n    </header>\n</form>`;
        assert.ok(format(xml).includes('data-hotkey="v"'));
    });

    test('Text after a long split tag is kept', () => {
        const xml = `<odoo>\n    <record>\n        <field name="inherit_id" ref="module_with_a_long_name.view_with_a_very_long_name_that_needs_many_characters_to_write">text</field>\n    </record>\n</odoo>`;
        assert.ok(/>text<\/field>/.test(format(xml)));
    });

    test('A value with double quotes stays in single quotes', () => {
        const xml = `<form><field name="partner_id" options='{"no_create": true}'/></form>`;
        assert.ok(format(xml).includes(`options='{"no_create": true}'`));
        assert.ok(format(xml, SPLIT_ATTRIBUTES).includes(`options='{"no_create": true}'`));
    });

    test('A value with both kinds of quotes stays valid', () => {
        const xml = '<a b="it&apos;s &quot;fine&quot;"/>';
        assert.strictEqual(format(xml), '<a b="it\'s &quot;fine&quot;"/>');
    });

    test('CDATA is kept as it is', () => {
        const block = '<![CDATA[<p>one</p>\n\n  <!-- two --> a="&quot;" $& ]]>';
        assert.ok(format(`<odoo><field name="body">${block}</field></odoo>`).includes(block));
    });

    test('Comments are kept as they are', () => {
        const comment = '<!-- <record> $& $1 <![CDATA[ -->';
        assert.strictEqual(format(`${comment}\n<odoo><a/></odoo>`), `${comment}\n<odoo>\n    <a/>\n</odoo>`);
        assert.ok(format(`<odoo>${comment}<a/></odoo>`).includes(comment));
    });

    test('Elements named like HTML void elements can have a closing tag', () => {
        assert.strictEqual(format('<a><img src="x"></img></a>'), '<a>\n    <img src="x"/>\n</a>');
        assert.strictEqual(format('<a><link>https://example.com</link></a>'), '<a>\n    <link>https://example.com</link>\n</a>');
        assert.strictEqual(format('<a><br/></a>', { selfClosingTags: false }), '<a>\n    <br/>\n</a>');
    });

    test('A blank line inside a tag is not content', () => {
        assert.strictEqual(format('<a><b c="1"\n\n d="2"/></a>'), '<a>\n    <b c="1" d="2"/>\n</a>');
    });

    test('The chosen indentation is used for deeply indented files', () => {
        assert.strictEqual(
            format('<a>\n        <b>\n            <c/>\n        </b>\n</a>', { indentSize: 2 }),
            '<a>\n  <b>\n    <c/>\n  </b>\n</a>'
        );
    });

    test('Formatting twice gives the same result', () => {
        const once = format('<odoo><h2>Total:\n    <span>1</span>\n</h2></odoo>');
        assert.strictEqual(format(once), once);
    });
});
