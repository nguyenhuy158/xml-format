# Changelog

This file lists the changes that users can see. The format follows [Keep a Changelog](https://keepachangelog.com/), and versions follow [Semantic Versioning](https://semver.org/).

## [1.1.0] - Unreleased

### Added

- Format Document, `editor.formatOnSave` and `editor.defaultFormatter` work with this extension ([#2](https://github.com/nguyenhuy158/xml-format/issues/2)).
- An icon.

### Fixed

- Formatting no longer drops attributes, removes `CDATA` or writes broken XML. This happened with `>` or double quotes inside a value, and with names such as `data-hotkey` ([#3](https://github.com/nguyenhuy158/xml-format/issues/3)).
- Elements such as `<img></img>` and `<link>text</link>` are accepted.
- `indentSize` and `indentType` are used for every file. Before, files with deep indentation always got 4 spaces.
- With the default options, formatting a formatted file changes nothing.
- The links to the repository are correct ([#1](https://github.com/nguyenhuy158/xml-format/issues/1)).

### Changed

- All messages are in English.
- The Output panel no longer opens when the extension starts or when a setting changes.
- The package is smaller, and `fast-xml-parser` is updated to a version without known security problems.

### Removed

- The commands Test Formatter, Debug Output Channel and Test Format On Save.
- The `odooSpecific` setting, which did nothing. The README also described `odooTagSpacing`, `odooSpacingTags` and `keepCDATA`, which did nothing in 1.0. `CDATA` is now always kept.

### Deprecated

- The `preserveAttributes` setting, which does nothing.

## [1.0.0 to 1.0.11] - 2025-10-17 to 2025-10-20

### Added

- The XML is checked before formatting. An error shows its line and column, and the line is marked for a short time.
- `closeTagOnNewLine`, `preserveComments`, `maximumBlankLines` and `highlightErrorDuration` settings.
- Options from a `.xmlformatterrc` file.

### Fixed

- Comments keep their text and blank lines.

## [0.0.8] - 2025-10-17

### Added
- **Odoo Tag Spacing**: New feature to automatically add blank lines between important Odoo tags
  - Added `odooTagSpacing` setting (default: `true`) to enable/disable the feature
  - Added `odooSpacingTags` setting with default tags: `['record', 'menuitem', 'template', 'function', 'delete', 'report']`
  - Tags in the spacing list will have at least one blank line after them
  - Improves readability for large Odoo XML files
  - Fully customizable - add or remove tags from the list based on your workflow
- Comprehensive test suite for Odoo tag spacing functionality
- Documentation and examples in README

### Changed
- Updated default formatting behavior for Odoo XML files to include tag spacing

## [0.0.7] - 2025-10-16

### Added
- **Comment Preservation**: New `preserveComments` option to control XML comment handling (default: `true`)
  - When `true`: Comments are preserved and properly formatted
  - When `false`: Comments are automatically removed during formatting

### Fixed
- **Quote Entity Handling**: Fixed issue where single quotes (`'`) in XPath expressions and Odoo domains were being converted to `&apos;` entities
- **Smart Quote Selection**: Attributes containing double quotes now automatically use single-quote wrapping for better readability
- Text content entities (`&apos;` and `&quot;`) are now properly decoded for cleaner output

### Examples
Before fix:
```xml
<xpath expr="//field[@name=&apos;partner_id&apos;]" position="before"/>
<field name="domain">[(&apos;name&apos;, &apos;=&apos;, &apos;test&apos;)]</field>
```

After fix:
```xml
<xpath expr="//field[@name='partner_id']" position="before"/>
<field name="domain">[('name', '=', 'test')]</field>
```

## [0.0.4] - 2025-10-17

### Added
- **Attribute Sorting**: New `sortAttributes` option to sort attributes alphabetically
- **Smart Attribute Formatting**: Attributes are only broken into separate lines when line exceeds `maxLineLength`
- **Enhanced Logging**: Detailed output channel logging for debugging format on save issues
- **Test Commands**: New command `xml-formater: Test Format On Save` for debugging
- **Auto-activation**: Extension now activates automatically when opening XML files

### Fixed
- Fixed format on save not working issue
- Improved attribute parsing for complex attribute values
- Better handling of nested quotes in attributes

### Changed
- Updated activation events to include `onLanguage:xml`
- Improved error messages and user feedback

## [0.0.3] - 2025-10-16

### Added
- Format on save functionality
- Configuration change logging
- Debug output commands

## [0.0.2] - 2025-10-15

### Added
- Configuration management system
- Multiple formatting options

## [0.0.1] - 2025-10-14

### Added
- Initial release
- Basic XML formatting support
- Odoo-specific formatting rules
