# User Guide

Complete guide to using Print Later effectively.

---

## Table of Contents

1. [Getting Started](#getting-started)
2. [Saving Pages](#saving-pages)
3. [Managing Your Queue](#managing-your-queue)
4. [Printing Documents](#printing-documents)
5. [Packet Builder](#packet-builder)
6. [Settings](#settings)
7. [Tips & Tricks](#tips--tricks)

---

## Getting Started

### The System Tray Icon

Print Later runs in your system tray (bottom-right corner of Windows). 

**Right-click the icon to:**
- Open Print Later
- View Print Queue
- Open Settings
- Exit the application

**Double-click to:**
- Open the main window

### The Main Window

The main window has four sections:

| Section | Purpose |
|---------|---------|
| **Dashboard** | Overview of your queue and quick actions |
| **Print Queue** | List of all saved documents |
| **Packet Builder** | Combine multiple PDFs into one |
| **Settings** | Configure preferences |

---

## Saving Pages

There are two ways to save pages to your print queue.

### Method 1: Browser Extension (One-Click)

1. Navigate to any web page you want to save
2. Click the **Print Later** extension icon in your toolbar
3. Click **"Save to Print Queue"**
4. You will see a confirmation message

You can also right-click any page and select **"Save to Print Later"** from the context menu.

### Method 2: Ctrl+P with Auto-Import (Any Browser)

This method works with any browser, including Firefox and others that do not support extensions.

1. Go to **Settings** in Print Later and set your **PDF Save Location**
2. Enable **Auto-Import PDFs**
3. Press **Ctrl+P** in your browser
4. Select **"Microsoft Print to PDF"** as the printer
5. Save the PDF file to the folder you set in step 1
6. Print Later automatically detects and imports the PDF into your queue

No manual import needed. The PDF appears in your queue within seconds.

### Importing Existing PDFs

You can also manually import PDF files from your computer:

1. Open Print Later and go to the **Print Queue** section
2. Click the **Import PDF** button
3. Select one or more PDF files from your computer
4. The files will be added to your queue

### What Gets Saved

- The full page content (text, images, formatting)
- Page title and URL
- Timestamp of when you saved it

### Tips for Better Saves

- Wait for the page to fully load before saving
- For articles, use "Reader Mode" first for cleaner output
- Long pages work fine - they'll print on multiple sheets

---

## Managing Your Queue

### Viewing Your Queue

1. Open Print Later from the system tray
2. Click **"Print Queue"** in the sidebar

### Queue Item Status

| Status | Meaning |
|--------|---------|
| **Pending** | Ready to print |
| **Printed** | Successfully printed |
| **Failed** | Print failed (try again) |

### Actions on Queue Items

- **Print** - Send to printer immediately
- **Preview** - Open in external viewer
- **Delete** - Remove from queue
- **Edit** - Change print settings

### Filtering & Sorting

- Use the search box to find specific documents
- Click column headers to sort
- Filter by status using the dropdown

---

## Printing Documents

### Print a Single Document

1. Find the document in your queue
2. Click the **Print** button (printer icon)
3. Choose your printer and settings
4. Click **Print**

### Print Multiple Documents

1. Select documents using checkboxes
2. Click **"Print Selected"** at the top
3. All selected documents will print in order

### Print Settings

Before printing, you can configure:

| Setting | Options |
|---------|---------|
| **Copies** | 1-99 copies |
| **Color** | Color or Black & White |
| **Duplex** | Single-sided or Double-sided |
| **Printer** | Choose from available printers |

### Print to PDF

1. Set "Microsoft Print to PDF" as your printer
2. Print the document
3. Choose where to save the PDF file

---

## Packet Builder

The Packet Builder lets you combine multiple documents into a single print job.

### Creating a Packet

1. Go to **Packet Builder** in the sidebar
2. Select documents from the left panel
3. Choose which pages to include from each
4. Click **"Create Packet"**
5. Name your packet

### Page Selection

For each document, you can:
- Include **all pages**
- Select **specific pages** (click page numbers)
- Use **page ranges** (e.g., 1-3, 5, 7-10)

### Managing Packets

- **Print Packet** - Print the combined document
- **Open Packet** - View in PDF viewer
- **Delete Packet** - Remove the packet

### Use Cases

- Combine related documents for a meeting
- Create a reading packet from multiple articles
- Merge receipts into a single document

---

## Settings

### General Settings

| Setting | Description |
|---------|-------------|
| **Minimize to Tray** | Hide to tray when closing window |
| **Start with Windows** | Launch automatically on startup |
| **Default Printer** | Printer to use by default |

### Storage & PDF Auto-Import

| Setting | Description |
|---------|-------------|
| **PDF Save Location** | Folder to watch for new PDFs (used with Ctrl+P workflow) |
| **Auto-Import PDFs** | Automatically import PDFs saved to the folder above |

When Auto-Import is enabled, Print Later watches your designated folder. When you press Ctrl+P in any browser, select "Microsoft Print to PDF", and save a file to that folder, it will automatically appear in your print queue.

### Print Defaults

| Setting | Description |
|---------|-------------|
| **Default Copies** | Number of copies for new items |
| **Default Color** | Color or B&W for new items |
| **Default Duplex** | Double-sided for new items |

### Setup Wizard

Click **"Run Setup Wizard"** to reconfigure:
- Default printer settings
- Save location
- Browser extension

---

## Tips and Tricks

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + P` | Print selected item |
| `Delete` | Remove selected item |
| `Ctrl + A` | Select all items |
| `Escape` | Close dialog |

### Best Practices

1. **Organize with tags** - Add tags to categorize documents
2. **Regular cleanup** - Delete printed items you no longer need
3. **Use packets** - Combine related documents to save paper
4. **Check before printing** - Preview documents first

### Saving Paper

- Use **duplex printing** (double-sided)
- Print in **black & white** when color isn't needed
- Use **packets** to combine small documents
- **Preview first** to avoid reprints

### Troubleshooting

**Document won't print?**
1. Check printer connection
2. Try a different printer
3. Restart Print Later

**Extension not connecting?**
1. Make sure Print Later is running
2. Check the system tray
3. Reload the extension

**Queue not updating?**
1. Click the refresh button
2. Check if the app is running
3. Restart the application

---

## FAQ

### Can I use Print Later offline?

Yes! Once installed, Print Later works completely offline. The browser extension only needs the desktop app running locally.

### Where are my documents stored?

Documents are stored in `%AppData%\Print Later`. Your PDFs are saved in your chosen folder (default: `Documents\Print Later`).

### Is my data backed up?

Print Later doesn't backup data automatically. Consider backing up your `%AppData%\Print Later` folder.

### Can I sync across computers?

Not currently. Print Later is designed for single-computer use. Each installation is independent.

### How do I update Print Later?

1. Download the latest installer from GitHub
2. Run the installer (it will update the existing installation)
3. Your queue and settings will be preserved

---

## Getting Help

- **Documentation**: You're reading it!
- **GitHub Issues**: [Report bugs or request features](https://github.com/subodhkc/Print-Later/issues)
- **Website**: [subodhkc.com](https://subodhkc.com)

---

**Author:** [Subodh KC](https://subodhkc.com)
