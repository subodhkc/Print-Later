import express, { Request, Response } from 'express';
import cors from 'cors';
import { Server } from 'http';
import { PrintQueue } from './print-queue';

const PORT = 52849; // Random port for local communication
let server: Server | null = null;

export function startApiServer(printQueue: PrintQueue): void {
  const app = express();

  // Enable CORS for browser extension
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  app.use(express.json({ limit: '50mb' }));

  // Health check
  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', version: '1.0.0' });
  });

  // Get all print items
  app.get('/api/items', (_req: Request, res: Response) => {
    try {
      const items = printQueue.getAllItems();
      res.json({ success: true, data: items });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to get items' });
    }
  });

  // Add new print item (from browser extension)
  app.post('/api/items', (req: Request, res: Response) => {
    try {
      const { title, url, content, thumbnail, copies, color, duplex, tags } = req.body;

      if (!title || !url || !content) {
        res.status(400).json({ success: false, error: 'Missing required fields' });
        return;
      }

      const item = printQueue.addItem({
        title,
        url,
        content,
        thumbnail,
        copies: copies || 1,
        color: color !== false,
        duplex: duplex || false,
        tags: tags || [],
        fileType: 'html',
      });

      res.json({ success: true, data: item });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to add item' });
    }
  });

  // Update print item
  app.put('/api/items/:id', (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const item = printQueue.updateItem(id, updates);
      if (!item) {
        res.status(404).json({ success: false, error: 'Item not found' });
        return;
      }

      res.json({ success: true, data: item });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update item' });
    }
  });

  // Delete print item
  app.delete('/api/items/:id', (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const success = printQueue.deleteItem(id);

      if (!success) {
        res.status(404).json({ success: false, error: 'Item not found' });
        return;
      }

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete item' });
    }
  });

  // Print single item
  app.post('/api/items/:id/print', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const success = await printQueue.printItem(id);

      res.json({ success });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to print item' });
    }
  });

  // Print all pending items
  app.post('/api/print-all', async (_req: Request, res: Response) => {
    try {
      const result = await printQueue.printAll();
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to print items' });
    }
  });

  // Get pending count
  app.get('/api/pending-count', (_req: Request, res: Response) => {
    try {
      const count = printQueue.getPendingCount();
      res.json({ success: true, data: { count } });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to get count' });
    }
  });

  server = app.listen(PORT, '127.0.0.1', () => {
    console.log(`Print Later API server running on http://127.0.0.1:${PORT}`);
  });
}

export function stopApiServer(): void {
  if (server) {
    server.close();
    server = null;
  }
}
