import { PDFDocument } from 'pdf-lib';
import * as fs from 'fs';
import * as path from 'path';
import { app } from 'electron';
import { v4 as uuidv4 } from 'uuid';

// Get storage directory for PDFs
export function getStorageDir(): string {
  const userDataPath = app.getPath('userData');
  const storageDir = path.join(userDataPath, 'pdf-storage');
  
  if (!fs.existsSync(storageDir)) {
    fs.mkdirSync(storageDir, { recursive: true });
  }
  
  return storageDir;
}

// Get packets directory
export function getPacketsDir(): string {
  const packetsDir = path.join(getStorageDir(), 'packets');
  
  if (!fs.existsSync(packetsDir)) {
    fs.mkdirSync(packetsDir, { recursive: true });
  }
  
  return packetsDir;
}

// Save PDF from base64 or buffer
export async function savePdf(data: Buffer | string, filename?: string): Promise<{ path: string; pageCount: number }> {
  const storageDir = getStorageDir();
  const pdfFilename = filename || `${uuidv4()}.pdf`;
  const pdfPath = path.join(storageDir, pdfFilename);
  
  let buffer: Buffer;
  if (typeof data === 'string') {
    // Assume base64
    buffer = Buffer.from(data, 'base64');
  } else {
    buffer = data;
  }
  
  fs.writeFileSync(pdfPath, buffer);
  
  // Get page count
  const pageCount = await getPdfPageCount(pdfPath);
  
  return { path: pdfPath, pageCount };
}

// Get page count from PDF file
export async function getPdfPageCount(pdfPath: string): Promise<number> {
  try {
    const pdfBytes = fs.readFileSync(pdfPath);
    const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    return pdfDoc.getPageCount();
  } catch (error) {
    console.error('Error getting PDF page count:', error);
    return 0;
  }
}

// Parse page selection string to array of page numbers
export function parsePageSelection(selection: string, pageCount: number): number[] {
  if (selection === 'all') {
    return Array.from({ length: pageCount }, (_, i) => i); // 0-indexed
  }
  
  const pages: Set<number> = new Set();
  const tokens = selection.split(',').map(t => t.trim());
  
  for (const token of tokens) {
    if (token.includes('-')) {
      const [startStr, endStr] = token.split('-');
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      
      if (!isNaN(start) && !isNaN(end)) {
        for (let i = start; i <= end; i++) {
          if (i >= 1 && i <= pageCount) {
            pages.add(i - 1); // Convert to 0-indexed
          }
        }
      }
    } else {
      const page = parseInt(token, 10);
      if (!isNaN(page) && page >= 1 && page <= pageCount) {
        pages.add(page - 1); // Convert to 0-indexed
      }
    }
  }
  
  return Array.from(pages).sort((a, b) => a - b);
}

// Selection item for building packets
export interface PageSelection {
  pdfPath: string;
  itemId: string;
  itemTitle: string;
  pages: string; // "all" or "1-3,5"
  pageCount: number;
}

// Build a merged PDF packet from multiple selections
export async function buildPacketPdf(
  selections: PageSelection[],
  packetTitle: string
): Promise<{ path: string; pageCount: number }> {
  const mergedPdf = await PDFDocument.create();
  
  for (const selection of selections) {
    if (!fs.existsSync(selection.pdfPath)) {
      throw new Error(`PDF file not found: ${selection.pdfPath}`);
    }
    
    const pdfBytes = fs.readFileSync(selection.pdfPath);
    const sourcePdf = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    
    const pageIndices = parsePageSelection(selection.pages, selection.pageCount);
    
    if (pageIndices.length === 0) {
      continue;
    }
    
    const copiedPages = await mergedPdf.copyPages(sourcePdf, pageIndices);
    
    for (const page of copiedPages) {
      mergedPdf.addPage(page);
    }
  }
  
  const totalPages = mergedPdf.getPageCount();
  
  if (totalPages === 0) {
    throw new Error('No pages selected for packet');
  }
  
  // Save the merged PDF
  const packetsDir = getPacketsDir();
  const packetFilename = `${uuidv4()}.pdf`;
  const packetPath = path.join(packetsDir, packetFilename);
  
  const mergedPdfBytes = await mergedPdf.save();
  fs.writeFileSync(packetPath, mergedPdfBytes);
  
  return { path: packetPath, pageCount: totalPages };
}

// Convert HTML content to PDF (using Electron's printToPDF)
export async function htmlToPdf(
  htmlContent: string,
  window: Electron.BrowserWindow
): Promise<Buffer> {
  // Create a hidden window to render HTML
  const { BrowserWindow } = require('electron');
  
  const printWindow = new BrowserWindow({
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });
  
  await printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`);
  
  // Wait for content to load
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const pdfBuffer = await printWindow.webContents.printToPDF({
    printBackground: true,
    pageSize: 'Letter',
  });
  
  printWindow.close();
  
  return pdfBuffer;
}

// Delete a PDF file
export function deletePdfFile(pdfPath: string): boolean {
  try {
    if (fs.existsSync(pdfPath)) {
      fs.unlinkSync(pdfPath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting PDF file:', error);
    return false;
  }
}

// Get PDF as base64 for preview
export function getPdfAsBase64(pdfPath: string): string | null {
  try {
    if (fs.existsSync(pdfPath)) {
      const buffer = fs.readFileSync(pdfPath);
      return buffer.toString('base64');
    }
    return null;
  } catch (error) {
    console.error('Error reading PDF file:', error);
    return null;
  }
}
