# Installation Guide

Complete guide to installing Print Later on Windows.

---

## System Requirements

| Requirement | Minimum |
|-------------|---------|
| **OS** | Windows 10 (64-bit) or Windows 11 |
| **RAM** | 4 GB |
| **Disk Space** | 200 MB |
| **Browser** | Chrome 88+ or Edge 88+ |

---

## Step 1: Download the Installer

1. Go to the [Releases page](https://github.com/subodhkc/Print-Later/releases)
2. Download `Print Later Setup 1.0.0.exe`
3. Save it to your Downloads folder

---

## Step 2: Run the Installer

1. **Double-click** `Print Later Setup 1.0.0.exe`

2. **Windows SmartScreen** may appear:
   - Click **"More info"**
   - Click **"Run anyway"**
   
   > Note: This warning appears because the app isn't signed with an expensive certificate. It's safe to proceed.

3. **Choose installation options**:
   - Select installation directory (default is recommended)
   - Choose whether to create desktop shortcut
   - Click **Install**

4. **Complete installation**:
   - Click **Finish**
   - The app will start automatically

---

## Step 3: Setup Wizard

On first launch, the Setup Wizard will guide you through configuration:

### Step 3.1: Set Default Printer

1. Click **"Open Printer Settings"**
2. Find **"Microsoft Print to PDF"** in the list
3. Click it and select **"Set as default"**
4. Return to Print Later and click **Next**

### Step 3.2: Choose Save Location

1. Create a folder for your PDFs (e.g., `Documents\Print Later`)
2. When you press Ctrl+P and select "Microsoft Print to PDF", save files to this folder
3. Print Later will watch this folder and auto-import any new PDFs into your queue automatically
4. You can change this folder later in Settings under "Storage & PDF Auto-Import"
5. Click **Next**

### Step 3.3: Install Browser Extension

1. Click **"Open Chrome Extensions"** or **"Open Edge Extensions"**
2. Enable **Developer mode**
3. Click **"Load unpacked"**
4. Navigate to: `C:\Program Files\Print Later\extension`
5. Select the folder and click **OK**
6. Return to Print Later and click **Complete**

---

## Step 4: Browser Extension Setup

### For Google Chrome

1. Open Chrome
2. Go to `chrome://extensions`
3. Enable **Developer mode** (toggle in top-right)
4. Click **"Load unpacked"**
5. Select the `extension` folder from:
   - `C:\Program Files\Print Later\extension` (if installed)
   - Or the project's `extension` folder (if running from source)
6. The Print Later icon should appear in your toolbar

### For Microsoft Edge

1. Open Edge
2. Go to `edge://extensions`
3. Enable **Developer mode** (toggle in left sidebar)
4. Click **"Load unpacked"**
5. Select the `extension` folder
6. The Print Later icon should appear in your toolbar

### Pin the Extension

1. Click the puzzle piece icon (Extensions)
2. Find "Print Later"
3. Click the pin icon to keep it visible

---

## Step 5: Verify Installation

### Check the Desktop App

1. Look for the Print Later icon in your system tray (bottom-right)
2. Right-click the icon → you should see a menu
3. Click **"Open Print Later"** to open the main window

### Check the Extension

1. Open any web page
2. Click the Print Later extension icon
3. You should see "Connected" status
4. Click "Save Page" to test

### Test the Connection

1. Save a page using the extension
2. Open Print Later from the system tray
3. The saved page should appear in your queue

---

## Troubleshooting

### Extension shows "Disconnected"

1. Make sure Print Later desktop app is running
2. Check the system tray for the Print Later icon
3. Try restarting the desktop app

### SmartScreen blocks the installer

1. Click "More info"
2. Click "Run anyway"
3. This is normal for unsigned software

### App doesn't start

1. Check if another instance is running (system tray)
2. Try running as administrator (right-click → Run as administrator)
3. Check Windows Event Viewer for errors

### Extension doesn't appear

1. Make sure you selected the correct `extension` folder
2. Check that Developer mode is enabled
3. Try removing and re-adding the extension

---

## Uninstalling

### Remove the Desktop App

1. Open **Windows Settings** → **Apps** → **Apps & features**
2. Search for "Print Later"
3. Click **Uninstall**

### Remove the Extension

1. Go to `chrome://extensions` or `edge://extensions`
2. Find "Print Later"
3. Click **Remove**

### Remove App Data (Optional)

```powershell
# Delete configuration and cache
Remove-Item -Recurse "$env:APPDATA\Print Later"
```

### Remove Saved PDFs (Optional)

Your saved PDFs in `Documents\Print Later` are NOT deleted automatically. Delete manually if desired.

---

## Need Help?

- **GitHub Issues**: [Report a problem](https://github.com/subodhkc/Print-Later/issues)
- **Documentation**: [User Guide](USER_GUIDE.md)
- **Website**: [subodhkc.com](https://subodhkc.com)

---

**Author:** [Subodh KC](https://subodhkc.com)
