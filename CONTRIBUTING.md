# Contributing to Print Later

Thank you for considering contributing to Print Later!

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Pull Request Process](#pull-request-process)
- [Style Guidelines](#style-guidelines)

---

## Code of Conduct

This project and everyone participating in it is governed by our commitment to creating a welcoming environment. Please be respectful and constructive in all interactions.

---

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates.

**When reporting a bug, include:**
- Windows version (e.g., Windows 11 22H2)
- Print Later version
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable

### Suggesting Features

Feature requests are welcome! Please:
- Check if the feature already exists or is planned
- Describe the use case clearly
- Explain why this would benefit users

### Code Contributions

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## Development Setup

### Prerequisites

- **Node.js** 18 or higher
- **npm** 9 or higher
- **Git**
- **Windows 10/11** (for testing)

### Getting Started

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/print-later.git
cd print-later

# Install dependencies
npm install

# Start development mode
npm run dev
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start in development mode |
| `npm run build` | Build for production |
| `npm run package` | Create Windows installer |
| `npm run lint` | Run ESLint |

### Project Structure

```
src/
├── main/           # Electron main process
│   ├── main.ts     # Entry point
│   ├── preload.ts  # IPC bridge
│   └── ...
└── renderer/       # React frontend
    ├── App.tsx
    └── components/
```

---

## Pull Request Process

1. **Update documentation** if you're changing functionality
2. **Follow the style guide** (see below)
3. **Test your changes** on Windows
4. **Write a clear PR description** explaining what and why

### PR Title Format

```
type: brief description

Examples:
feat: add dark mode support
fix: resolve print queue crash
docs: update installation guide
```

### Types

- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation only
- `style` - Formatting, no code change
- `refactor` - Code restructuring
- `test` - Adding tests
- `chore` - Maintenance tasks

---

## Style Guidelines

### TypeScript

- Use TypeScript strict mode
- Prefer `const` over `let`
- Use meaningful variable names
- Add types to function parameters and returns

```typescript
// Good
const printDocument = async (documentId: string): Promise<boolean> => {
  // ...
};

// Avoid
const print = async (id) => {
  // ...
};
```

### React Components

- Use functional components with hooks
- Keep components focused and small
- Use descriptive prop names

```tsx
// Good
interface PrintQueueItemProps {
  item: PrintItem;
  onPrint: (id: string) => void;
  onDelete: (id: string) => void;
}

export function PrintQueueItem({ item, onPrint, onDelete }: PrintQueueItemProps) {
  // ...
}
```

### CSS (Tailwind)

- Use Tailwind utility classes
- Keep class lists readable
- Extract repeated patterns to components

---

## Thank You

Every contribution helps make Print Later better. Whether it's reporting a bug, suggesting a feature, improving documentation, or writing code — your help is appreciated!

---

**Questions?** Open an issue or reach out at [subodhkc.com](https://subodhkc.com)

---

**Author:** [Subodh KC](https://subodhkc.com)
