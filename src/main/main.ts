import { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, shell, dialog } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { initDatabase, getAllPackets, addPacket, deletePacket, PrintPacket } from './database';
import { startApiServer, stopApiServer } from './api-server';
import { PrintQueue } from './print-queue';
import * as pdfService from './pdf-service';
import Store from 'electron-store';
import { v4 as uuidv4 } from 'uuid';

const store = new Store();
let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let printQueue: PrintQueue;
let folderWatcher: fs.FSWatcher | null = null;
const pendingImports: Map<string, NodeJS.Timeout> = new Map();

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

// ============ Folder Watcher ============

function importPdfFromPath(filePath: string): Promise<void> {
  return new Promise(async (resolve) => {
    try {
      const fileName = path.basename(filePath, '.pdf');
      const buffer = fs.readFileSync(filePath);
      const { path: savedPath, pageCount } = await pdfService.savePdf(buffer);

      printQueue.addItem({
        title: fileName,
        url: `file://${filePath}`,
        content: '',
        copies: 1,
        color: true,
        duplex: false,
        tags: ['auto-imported'],
        pdfPath: savedPath,
        pageCount,
        fileType: 'pdf',
      });

      // Notify the renderer that a file was auto-imported
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('auto-imported', { fileName, filePath });
      }

      console.log(`[Print Later] Auto-imported PDF: ${fileName}`);
    } catch (error) {
      console.error('[Print Later] Error auto-importing PDF:', error);
    }
    resolve();
  });
}

function startFolderWatcher(watchPath: string) {
  // Stop any existing watcher
  stopFolderWatcher();

  if (!watchPath || !fs.existsSync(watchPath)) {
    console.log(`[Print Later] Watch folder does not exist: ${watchPath}`);
    return;
  }

  try {
    folderWatcher = fs.watch(watchPath, { recursive: false }, (eventType, filename) => {
      if (!filename || !filename.toLowerCase().endsWith('.pdf')) return;

      const filePath = path.join(watchPath, filename);

      // Debounce: wait 2 seconds after the last event before importing
      // This handles the case where "Microsoft Print to PDF" fires multiple
      // events while writing the file
      const existing = pendingImports.get(filePath);
      if (existing) {
        clearTimeout(existing);
      }

      const timer = setTimeout(async () => {
        pendingImports.delete(filePath);

        // Verify the file still exists (could have been a rename event)
        if (!fs.existsSync(filePath)) return;

        // Check if the file is fully written by trying to read it
        try {
          const buffer = fs.readFileSync(filePath);
          if (buffer.length === 0) return;

          await importPdfFromPath(filePath);
        } catch {
          // File might still be locked by the PDF writer, retry once after 1 second
          setTimeout(async () => {
            try {
              if (fs.existsSync(filePath)) {
                await importPdfFromPath(filePath);
              }
            } catch (retryError) {
              console.error('[Print Later] Retry failed for auto-import:', retryError);
            }
          }, 1000);
        }
      }, 2000);

      pendingImports.set(filePath, timer);
    });

    console.log(`[Print Later] Folder watcher started on: ${watchPath}`);
  } catch (error) {
    console.error('[Print Later] Failed to start folder watcher:', error);
  }
}

function stopFolderWatcher() {
  if (folderWatcher) {
    folderWatcher.close();
    folderWatcher = null;
  }
  // Clear all pending imports
  pendingImports.forEach((timer) => clearTimeout(timer));
  pendingImports.clear();
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    frame: true,
    titleBarStyle: 'default',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '../../assets/icon.png'),
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('close', (event) => {
    if (store.get('minimizeToTray', true)) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  const iconPath = path.join(__dirname, '../../assets/tray-icon.png');
  let trayIcon = nativeImage.createEmpty();
  
  try {
    const loadedIcon = nativeImage.createFromPath(iconPath);
    if (!loadedIcon.isEmpty()) {
      trayIcon = loadedIcon;
    }
  } catch {
    // Use empty icon
  }

  tray = new Tray(trayIcon);
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open Print Later',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        } else {
          createWindow();
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Print Queue',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.webContents.send('navigate', '/queue');
        }
      },
    },
    {
      label: 'Settings',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.webContents.send('navigate', '/settings');
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        store.set('minimizeToTray', false);
        app.quit();
      },
    },
  ]);

  tray.setToolTip('Print Later');
  tray.setContextMenu(contextMenu);

  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    } else {
      createWindow();
    }
  });
}

function setupIpcHandlers() {
  // Get all print items
  ipcMain.handle('get-print-items', async () => {
    return printQueue.getAllItems();
  });

  // Add print item
  ipcMain.handle('add-print-item', async (_, item) => {
    return printQueue.addItem(item);
  });

  // Update print item
  ipcMain.handle('update-print-item', async (_, id, updates) => {
    return printQueue.updateItem(id, updates);
  });

  // Delete print item
  ipcMain.handle('delete-print-item', async (_, id) => {
    return printQueue.deleteItem(id);
  });

  // Print item
  ipcMain.handle('print-item', async (_, id) => {
    return printQueue.printItem(id);
  });

  // Print all
  ipcMain.handle('print-all', async () => {
    return printQueue.printAll();
  });

  // Get settings
  ipcMain.handle('get-settings', async () => {
    return {
      minimizeToTray: store.get('minimizeToTray', true),
      defaultPrinter: store.get('defaultPrinter', ''),
      autoStart: store.get('autoStart', false),
      printCopies: store.get('printCopies', 1),
      printColor: store.get('printColor', true),
      printDuplex: store.get('printDuplex', false),
      defaultSaveLocation: store.get('defaultSaveLocation', ''),
      autoImport: store.get('autoImport', true),
    };
  });

  // Save settings
  ipcMain.handle('save-settings', async (_, settings) => {
    const oldSaveLocation = store.get('defaultSaveLocation', '') as string;
    const oldAutoImport = store.get('autoImport', true) as boolean;

    Object.entries(settings).forEach(([key, value]) => {
      store.set(key, value);
    });

    // Restart folder watcher if save location or auto-import setting changed
    const newSaveLocation = (settings.defaultSaveLocation ?? oldSaveLocation) as string;
    const newAutoImport = (settings.autoImport ?? oldAutoImport) as boolean;

    if (newAutoImport && newSaveLocation) {
      startFolderWatcher(newSaveLocation);
    } else {
      stopFolderWatcher();
    }

    return true;
  });

  // Get available printers
  ipcMain.handle('get-printers', async () => {
    if (mainWindow) {
      return mainWindow.webContents.getPrintersAsync();
    }
    return [];
  });

  // Open external URL
  ipcMain.handle('open-external', async (_, url) => {
    shell.openExternal(url);
  });

  // Show save dialog
  ipcMain.handle('show-save-dialog', async (_, options) => {
    if (mainWindow) {
      return dialog.showSaveDialog(mainWindow, options);
    }
    return { canceled: true };
  });

  // ============ PDF & Packet Handlers ============

  // Get PDF as base64 for preview
  ipcMain.handle('get-pdf-preview', async (_, pdfPath: string) => {
    return pdfService.getPdfAsBase64(pdfPath);
  });

  // Get PDF page count
  ipcMain.handle('get-pdf-page-count', async (_, pdfPath: string) => {
    return pdfService.getPdfPageCount(pdfPath);
  });

  // Import PDF file from file system
  ipcMain.handle('import-pdf', async () => {
    if (!mainWindow) return null;

    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'PDF Files', extensions: ['pdf'] }],
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    const importedItems = [];

    for (const filePath of result.filePaths) {
      try {
        const fileName = path.basename(filePath, '.pdf');
        const buffer = fs.readFileSync(filePath);
        const { path: savedPath, pageCount } = await pdfService.savePdf(buffer);

        const item = printQueue.addItem({
          title: fileName,
          url: `file://${filePath}`,
          content: '',
          copies: 1,
          color: true,
          duplex: false,
          tags: [],
          pdfPath: savedPath,
          pageCount,
          fileType: 'pdf',
        });

        importedItems.push(item);
      } catch (error) {
        console.error('Error importing PDF:', error);
      }
    }

    return importedItems;
  });

  // Get all packets
  ipcMain.handle('get-packets', async () => {
    return getAllPackets();
  });

  // Create packet from selections
  ipcMain.handle('create-packet', async (_, selections: pdfService.PageSelection[], title?: string) => {
    try {
      const packetTitle = title || `Packet - ${new Date().toLocaleString()}`;
      const { path: packetPath, pageCount } = await pdfService.buildPacketPdf(selections, packetTitle);

      const packet: PrintPacket = {
        id: uuidv4(),
        title: packetTitle,
        createdAt: new Date().toISOString(),
        pdfPath: packetPath,
        pageCount,
        sourceItems: selections.map((s) => ({
          itemId: s.itemId,
          itemTitle: s.itemTitle,
          pages: s.pages,
        })),
      };

      addPacket(packet);
      return packet;
    } catch (error) {
      console.error('Error creating packet:', error);
      throw error;
    }
  });

  // Delete packet
  ipcMain.handle('delete-packet', async (_, id: string) => {
    const packet = getAllPackets().find((p) => p.id === id);
    if (packet) {
      pdfService.deletePdfFile(packet.pdfPath);
    }
    return deletePacket(id);
  });

  // Print packet
  ipcMain.handle('print-packet', async (_, id: string) => {
    const packet = getAllPackets().find((p) => p.id === id);
    if (!packet) return false;

    try {
      const printWindow = new BrowserWindow({
        show: false,
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true,
        },
      });

      await printWindow.loadFile(packet.pdfPath);

      const success = await new Promise<boolean>((resolve) => {
        printWindow.webContents.print(
          {
            silent: false,
            printBackground: true,
          },
          (success) => {
            resolve(success);
          }
        );
      });

      printWindow.close();
      return success;
    } catch (error) {
      console.error('Error printing packet:', error);
      return false;
    }
  });

  // Open PDF in default viewer
  ipcMain.handle('open-pdf-external', async (_, pdfPath: string) => {
    shell.openPath(pdfPath);
  });
}

app.whenReady().then(async () => {
  // Initialize database
  initDatabase();

  // Initialize print queue
  printQueue = new PrintQueue();

  // Start API server for browser extension communication
  startApiServer(printQueue);

  // Setup IPC handlers
  setupIpcHandlers();

  // Create window and tray
  createWindow();
  createTray();

  // Start folder watcher if auto-import is enabled and a save location is set
  const autoImport = store.get('autoImport', true) as boolean;
  const saveLocation = store.get('defaultSaveLocation', '') as string;
  if (autoImport && saveLocation) {
    startFolderWatcher(saveLocation);
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Don't quit, keep running in tray
  }
});

app.on('before-quit', () => {
  stopFolderWatcher();
  stopApiServer();
});
