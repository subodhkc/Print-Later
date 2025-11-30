import { v4 as uuidv4 } from 'uuid';
import { BrowserWindow } from 'electron';
import * as db from './database';
import { PrintItem } from './database';

export { PrintItem };

export class PrintQueue {
  getAllItems(): PrintItem[] {
    return db.getAllItems();
  }

  getItemById(id: string): PrintItem | null {
    return db.getItemById(id) || null;
  }

  addItem(item: Omit<PrintItem, 'id' | 'createdAt' | 'status'>): PrintItem {
    const newItem: PrintItem = {
      ...item,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      status: 'pending',
    };

    db.addItem(newItem);
    return newItem;
  }

  updateItem(id: string, updates: Partial<PrintItem>): PrintItem | null {
    return db.updateItem(id, updates);
  }

  deleteItem(id: string): boolean {
    return db.deleteItem(id);
  }

  async printItem(id: string): Promise<boolean> {
    const item = this.getItemById(id);
    if (!item) return false;

    try {
      // Create a hidden window to print the content
      const printWindow = new BrowserWindow({
        show: false,
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true,
        },
      });

      // Load the content based on file type
      if (item.fileType === 'pdf' && item.pdfPath) {
        await printWindow.loadFile(item.pdfPath);
      } else {
        await printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(item.content)}`);
      }

      // Print
      const success = await new Promise<boolean>((resolve) => {
        printWindow.webContents.print(
          {
            silent: false,
            printBackground: true,
            copies: item.copies,
            color: item.color,
            duplexMode: item.duplex ? 'longEdge' : 'simplex',
          },
          (success, failureReason) => {
            if (!success) {
              console.error('Print failed:', failureReason);
            }
            resolve(success);
          }
        );
      });

      printWindow.close();

      // Update status
      this.updateItem(id, { status: success ? 'printed' : 'failed' });

      return success;
    } catch (error) {
      console.error('Print error:', error);
      this.updateItem(id, { status: 'failed' });
      return false;
    }
  }

  async printAll(): Promise<{ success: number; failed: number }> {
    const items = this.getAllItems().filter((item) => item.status === 'pending');
    let success = 0;
    let failed = 0;

    for (const item of items) {
      const result = await this.printItem(item.id);
      if (result) {
        success++;
      } else {
        failed++;
      }
    }

    return { success, failed };
  }

  getPendingCount(): number {
    return db.getPendingCount();
  }
}
