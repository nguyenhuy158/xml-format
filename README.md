# Odoo XML Formatter

[![CI](https://github.com/nguyenhuy158/xml-format/actions/workflows/ci.yml/badge.svg)](https://github.com/nguyenhuy158/xml-format/actions/workflows/ci.yml)
[![Open VSX](https://img.shields.io/open-vsx/v/nguyenhuy158/xml-formater)](https://open-vsx.org/extension/nguyenhuy158/xml-formater)

Format XML files in VS Code. It is made for Odoo views and data files, and works with other XML files too.

- Works with **Format Document**, format on save and `editor.defaultFormatter`.
- Keeps attributes, comments and `CDATA` as you wrote them.
- Can put long attributes on separate lines and sort them.
- Shows the line with the error when the XML is not valid, and does not change the file.

## Example

Before:

```xml
<form><!-- Main fields --><group><field name="partner_id" options='{"no_create": true}'/>
<field name="amount_total" invisible="state == 'draft' or amount_total > 0" readonly="1" string="Total amount" widget="monetary"></field></group></form>
```

After, with `formatAttributes` on and `maxLineLength` set to 80:

```xml
<form>
    <!-- Main fields -->
    <group>
        <field name="partner_id" options='{"no_create": true}'/>
        <field
            name="amount_total"
            invisible="state == 'draft' or amount_total > 0"
            readonly="1"
            string="Total amount"
            widget="monetary"/>
    </group>
</form>
```

## Install

- VS Code: [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=nguyenhuy158.xml-formater)
- VSCodium, Cursor and others: [Open VSX](https://open-vsx.org/extension/nguyenhuy158/xml-formater)

## Use

Open an XML file, then run **Format Document** (`Shift+Alt+F`, or `Shift+Option+F` on macOS).

To format each time you save, add this to your settings:

```json
{
    "[xml]": {
        "editor.defaultFormatter": "nguyenhuy158.xml-formater",
        "editor.formatOnSave": true
    }
}
```

The command **XML Formatter: Show Configuration** prints the options in use.

## Settings

| Setting | Default | What it does |
|---|---|---|
| `xml-formater.indentSize` | `4` | Number of spaces for one level |
| `xml-formater.indentType` | `"spaces"` | `"spaces"` or `"tabs"` |
| `xml-formater.maxLineLength` | `120` | A longer line can be split |
| `xml-formater.formatAttributes` | `false` | Put each attribute of a long line on its own line |
| `xml-formater.sortAttributes` | `false` | Sort attributes by name when a line is split |
| `xml-formater.closeTagOnNewLine` | `false` | Put `>` or `/>` on its own line when a line is split |
| `xml-formater.selfClosingTags` | `true` | Write empty elements as `<a/>` |
| `xml-formater.preserveComments` | `true` | Keep comments. When off, comments are deleted |
| `xml-formater.maximumBlankLines` | `0` | Number of blank lines to keep between elements |
| `xml-formater.formatOnSave` | `false` | Format on save without `editor.formatOnSave` |
| `xml-formater.highlightErrorDuration` | `5000` | How long an error line stays marked, in milliseconds |

Long `<xpath>` tags, empty `<button/>` tags and `inherit_id` fields are always split, also when `formatAttributes` is off.

## Share options with your team

Put a `.xmlformatterrc` file in the root folder of the project. It wins over the VS Code settings.

```json
{
    "tabSize": 4,
    "useTabs": false,
    "maxLineLength": 120,
    "alignAttributes": true,
    "sortAttributes": false,
    "closeTagOnNewLine": false,
    "emptyElementHandling": "selfClosing",
    "preserveComments": true,
    "maximumBlankLines": 1
}
```

`alignAttributes` is the same as `formatAttributes`. `emptyElementHandling` can be `"selfClosing"` or `"expand"`.

## Limits

- The formatter adds line breaks and spaces between elements. Do not use it on files where every space matters, such as text mixed with inline tags.
- With `formatAttributes` on, the text of a long element moves to its own line. This adds spaces around the text.

## Help and contributing

- Found a bug or have an idea? [Open an issue](https://github.com/nguyenhuy158/xml-format/issues/new/choose).
- Want to change the code? Read [CONTRIBUTING.md](https://github.com/nguyenhuy158/xml-format/blob/main/CONTRIBUTING.md).
- Found a security problem? Read [SECURITY.md](https://github.com/nguyenhuy158/xml-format/blob/main/SECURITY.md).

[MIT license](https://github.com/nguyenhuy158/xml-format/blob/main/LICENSE.md)
