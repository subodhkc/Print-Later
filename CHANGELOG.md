# Changelog

All notable changes to Print Later will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2024-11-30

### Initial Release

First public release of Print Later.

### Added

- **Desktop Application**
  - System tray integration with quick access menu
  - Print queue management with status tracking
  - PDF import and preview support
  - Packet Builder for combining multiple documents
  - Settings panel for print preferences
  - Setup Wizard for first-time configuration
  - Help & About section with documentation

- **Browser Extension**
  - One-click page saving from Chrome/Edge
  - Visual confirmation of saved pages
  - Connection status indicator

- **Print Features**
  - Batch printing support
  - Configurable copies, color, and duplex settings
  - Print to PDF support
  - Page selection for PDF documents

- **Privacy & Security**
  - 100% local storage (no cloud)
  - No telemetry or tracking
  - No admin rights required
  - Clean uninstaller

### Technical

- Built with Electron + React + TypeScript
- Tailwind CSS for styling
- PDF handling with pdf-lib
- Local HTTP API for extension communication

---

## [Unreleased]

### Added

- **PDF Auto-Import (Folder Watcher)**: Print Later now watches your designated PDF save location and automatically imports any new PDF files. This enables a seamless Ctrl+P workflow: press Ctrl+P in any browser, select "Microsoft Print to PDF", save to your watched folder, and the PDF appears in your queue automatically.
- **Auto-Import toggle** in Settings to enable/disable folder watching
- **defaultSaveLocation** is now properly returned by the get-settings handler (was missing before)

### Fixed

- Fixed `defaultSaveLocation` not being returned by the `get-settings` IPC handler (the Settings UI was using it but the backend was not providing it)
- Fixed mojibake encoding issues in README.md

### Planned Features

- [ ] Dark mode support
- [ ] Keyboard shortcuts
- [ ] Print scheduling
- [ ] Multiple printer profiles
- [ ] Chrome Web Store publication
- [ ] Auto-update functionality

---

## Version History

| Version | Date | Highlights |
|---------|------|------------|
| 1.0.0 | 2024-11-30 | Initial release |

---

**Full Changelog**: https://github.com/subodhkc/Print-Later/commits/main

---

**Author:** [Subodh KC](https://subodhkc.com)
