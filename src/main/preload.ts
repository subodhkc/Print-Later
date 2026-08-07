import { contextBridge, ipcRenderer } from 'electron';

export interface PrintItem {
  id: string;
  title: string;
  url: string;
  content: string;
  thumbnail?: string;
  createdAt: string;
  scheduledAt?: string;
  status: 'pending' | 'printed' | 'failed';
  copies: number;
  color: boolean;
  duplex: boolean;
  tags: string[];
  pdfPath?: string;
  pageCount?: number;
  fileType: 'html' | 'pdf';
}

export interface PrintPacket {
  id: string;
  title: string;
  createdAt: string;
  pdfPath: string;
  pageCount: number;
  sourceItems: PacketSourceItem[];
}

export interface PacketSourceItem {
  itemId: string;
  itemTitle: string;
  pages: string;
}

export interface PageSelection {
  pdfPath: string;
  itemId: string;
  itemTitle: string;
  pages: string;
  pageCount: number;
}

export interface Settings {
  minimizeToTray: boolean;
  defaultPrinter: string;
  autoStart: boolean;
  printCopies: number;
  printColor: boolean;
  printDuplex: boolean;
  defaultSaveLocation: string;
  autoImport: boolean;
}

export interface PrinterInfo {
  name: string;
  displayName: string;
  description: string;
  status: number;
  isDefault: boolean;
}

const electronAPI = {
  // Print Queue
  getPrintItems: (): Promise<PrintItem[]> => ipcRenderer.invoke('get-print-items'),
  addPrintItem: (item: Omit<PrintItem, 'id' | 'createdAt' | 'status'>): Promise<PrintItem> => 
    ipcRenderer.invoke('add-print-item', item),
  updatePrintItem: (id: string, updates: Partial<PrintItem>): Promise<PrintItem> => 
    ipcRenderer.invoke('update-print-item', id, updates),
  deletePrintItem: (id: string): Promise<boolean> => 
    ipcRenderer.invoke('delete-print-item', id),
  printItem: (id: string): Promise<boolean> => 
    ipcRenderer.invoke('print-item', id),
  printAll: (): Promise<{ success: number; failed: number }> => 
    ipcRenderer.invoke('print-all'),

  // Settings
  getSettings: (): Promise<Settings> => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings: Partial<Settings>): Promise<boolean> => 
    ipcRenderer.invoke('save-settings', settings),

  // Printers
  getPrinters: (): Promise<PrinterInfo[]> => ipcRenderer.invoke('get-printers'),

  // Utilities
  openExternal: (url: string): Promise<void> => ipcRenderer.invoke('open-external', url),
  showSaveDialog: (options: any): Promise<{ canceled: boolean; filePath?: string }> => 
    ipcRenderer.invoke('show-save-dialog', options),

  // Navigation events from tray
  onNavigate: (callback: (route: string) => void) => {
    ipcRenderer.on('navigate', (_, route) => callback(route));
    return () => {
      ipcRenderer.removeAllListeners('navigate');
    };
  },

  // Auto-import notification (when a PDF is auto-imported from the watched folder)
  onAutoImported: (callback: (data: { fileName: string; filePath: string }) => void) => {
    ipcRenderer.on('auto-imported', (_, data) => callback(data));
    return () => {
      ipcRenderer.removeAllListeners('auto-imported');
    };
  },

  // ============ PDF & Packet APIs ============

  // Get PDF preview as base64
  getPdfPreview: (pdfPath: string): Promise<string | null> => 
    ipcRenderer.invoke('get-pdf-preview', pdfPath),

  // Get PDF page count
  getPdfPageCount: (pdfPath: string): Promise<number> => 
    ipcRenderer.invoke('get-pdf-page-count', pdfPath),

  // Import PDF files
  importPdf: (): Promise<PrintItem[] | null> => 
    ipcRenderer.invoke('import-pdf'),

  // Get all packets
  getPackets: (): Promise<PrintPacket[]> => 
    ipcRenderer.invoke('get-packets'),

  // Create packet from selections
  createPacket: (selections: PageSelection[], title?: string): Promise<PrintPacket> => 
    ipcRenderer.invoke('create-packet', selections, title),

  // Delete packet
  deletePacket: (id: string): Promise<boolean> => 
    ipcRenderer.invoke('delete-packet', id),

  // Print packet
  printPacket: (id: string): Promise<boolean> => 
    ipcRenderer.invoke('print-packet', id),

  // Open PDF in external viewer
  openPdfExternal: (pdfPath: string): Promise<void> => 
    ipcRenderer.invoke('open-pdf-external', pdfPath),
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

declare global {
  interface Window {
    electronAPI: typeof electronAPI;
  }
}
