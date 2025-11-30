import Store from 'electron-store';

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
  // PDF-specific fields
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
  pages: string; // "all" or "1-3,5,7"
}

interface StoreSchema {
  printItems: PrintItem[];
  printPackets: PrintPacket[];
}

let store: Store<StoreSchema>;

export function initDatabase(): void {
  store = new Store<StoreSchema>({
    name: 'print-later-data',
    defaults: {
      printItems: [],
      printPackets: [],
    },
  });
}

export function getStore(): Store<StoreSchema> {
  if (!store) {
    throw new Error('Store not initialized. Call initDatabase() first.');
  }
  return store;
}

export function getAllItems(): PrintItem[] {
  return getStore().get('printItems', []);
}

export function getItemById(id: string): PrintItem | undefined {
  const items = getAllItems();
  return items.find((item) => item.id === id);
}

export function addItem(item: PrintItem): void {
  const items = getAllItems();
  items.unshift(item);
  getStore().set('printItems', items);
}

export function updateItem(id: string, updates: Partial<PrintItem>): PrintItem | null {
  const items = getAllItems();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  
  items[index] = { ...items[index], ...updates };
  getStore().set('printItems', items);
  return items[index];
}

export function deleteItem(id: string): boolean {
  const items = getAllItems();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return false;
  
  items.splice(index, 1);
  getStore().set('printItems', items);
  return true;
}

export function getPendingCount(): number {
  const items = getAllItems();
  return items.filter((item) => item.status === 'pending').length;
}

// Packet functions
export function getAllPackets(): PrintPacket[] {
  return getStore().get('printPackets', []);
}

export function getPacketById(id: string): PrintPacket | undefined {
  const packets = getAllPackets();
  return packets.find((packet) => packet.id === id);
}

export function addPacket(packet: PrintPacket): void {
  const packets = getAllPackets();
  packets.unshift(packet);
  getStore().set('printPackets', packets);
}

export function deletePacket(id: string): boolean {
  const packets = getAllPackets();
  const index = packets.findIndex((packet) => packet.id === id);
  if (index === -1) return false;
  
  packets.splice(index, 1);
  getStore().set('printPackets', packets);
  return true;
}
