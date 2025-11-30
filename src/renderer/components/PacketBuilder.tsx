import React, { useState, useEffect, useCallback } from 'react';
import { 
  FileText, 
  Plus, 
  Minus, 
  Printer, 
  Package, 
  Trash2, 
  Eye, 
  Upload,
  CheckSquare,
  Square,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface PrintItem {
  id: string;
  title: string;
  url: string;
  createdAt: string;
  status: 'pending' | 'printed' | 'failed';
  pdfPath?: string;
  pageCount?: number;
  fileType: 'html' | 'pdf';
}

interface PrintPacket {
  id: string;
  title: string;
  createdAt: string;
  pdfPath: string;
  pageCount: number;
}

interface PageSelection {
  pdfPath: string;
  itemId: string;
  itemTitle: string;
  pages: string;
  pageCount: number;
}

type SelectionPages = 'all' | number[];

interface JobSelection {
  itemId: string;
  title: string;
  pageCount: number;
  pdfPath: string;
  pages: SelectionPages;
}

export function PacketBuilder() {
  const [items, setItems] = useState<PrintItem[]>([]);
  const [packets, setPackets] = useState<PrintPacket[]>([]);
  const [selections, setSelections] = useState<Record<string, JobSelection>>({});
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [building, setBuilding] = useState(false);
  const [showPackets, setShowPackets] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [itemsData, packetsData] = await Promise.all([
        window.electronAPI?.getPrintItems(),
        window.electronAPI?.getPackets(),
      ]);
      // Only show PDF items
      const pdfItems = (itemsData || []).filter((item: PrintItem) => item.fileType === 'pdf' && item.pdfPath);
      setItems(pdfItems);
      setPackets(packetsData || []);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImportPdf = async () => {
    try {
      const imported = await window.electronAPI?.importPdf();
      if (imported && imported.length > 0) {
        loadData();
      }
    } catch (error) {
      console.error('Failed to import PDF:', error);
    }
  };

  const loadPreview = useCallback(async (pdfPath: string) => {
    try {
      const base64 = await window.electronAPI?.getPdfPreview(pdfPath);
      setPreviewData(base64 || null);
    } catch (error) {
      console.error('Failed to load preview:', error);
      setPreviewData(null);
    }
  }, []);

  const handleSetActiveItem = (item: PrintItem) => {
    setActiveItemId(item.id);
    if (item.pdfPath) {
      loadPreview(item.pdfPath);
    }
  };

  const handleToggleInclude = (item: PrintItem) => {
    setSelections((prev) => {
      const next = { ...prev };
      if (next[item.id]) {
        delete next[item.id];
      } else {
        next[item.id] = {
          itemId: item.id,
          title: item.title,
          pageCount: item.pageCount || 0,
          pdfPath: item.pdfPath || '',
          pages: 'all',
        };
      }
      return next;
    });
  };

  const handleUpdatePages = (itemId: string, pages: SelectionPages) => {
    setSelections((prev) => {
      if (!prev[itemId]) return prev;
      return {
        ...prev,
        [itemId]: { ...prev[itemId], pages },
      };
    });
  };

  const handleTogglePage = (itemId: string, pageNum: number) => {
    setSelections((prev) => {
      const sel = prev[itemId];
      if (!sel) return prev;

      let currentPages: number[];
      if (sel.pages === 'all') {
        currentPages = Array.from({ length: sel.pageCount }, (_, i) => i + 1);
      } else {
        currentPages = [...sel.pages];
      }

      const idx = currentPages.indexOf(pageNum);
      if (idx >= 0) {
        currentPages.splice(idx, 1);
      } else {
        currentPages.push(pageNum);
        currentPages.sort((a, b) => a - b);
      }

      return {
        ...prev,
        [itemId]: { ...prev[itemId], pages: currentPages },
      };
    });
  };

  const handleSelectAllPages = (itemId: string) => {
    handleUpdatePages(itemId, 'all');
  };

  const handleClearPages = (itemId: string) => {
    handleUpdatePages(itemId, []);
  };

  const getTotalSelectedPages = (): number => {
    return Object.values(selections).reduce((total, sel) => {
      if (sel.pages === 'all') {
        return total + sel.pageCount;
      }
      return total + sel.pages.length;
    }, 0);
  };

  const handleBuildPacket = async () => {
    const selectionsList = Object.values(selections);
    if (selectionsList.length === 0) return;

    // Validate all selections have pages
    for (const sel of selectionsList) {
      if (sel.pages !== 'all' && sel.pages.length === 0) {
        alert(`No pages selected for "${sel.title}"`);
        return;
      }
    }

    setBuilding(true);
    try {
      const pageSelections: PageSelection[] = selectionsList.map((sel) => ({
        pdfPath: sel.pdfPath,
        itemId: sel.itemId,
        itemTitle: sel.title,
        pages: sel.pages === 'all' ? 'all' : sel.pages.join(','),
        pageCount: sel.pageCount,
      }));

      const packet = await window.electronAPI?.createPacket(pageSelections);
      if (packet) {
        setPackets((prev) => [packet, ...prev]);
        setSelections({});
        setShowPackets(true);
        // Open the packet in external viewer
        window.electronAPI?.openPdfExternal(packet.pdfPath);
      }
    } catch (error) {
      console.error('Failed to build packet:', error);
      alert('Failed to create packet. Please try again.');
    } finally {
      setBuilding(false);
    }
  };

  const handlePrintPacket = async (packetId: string) => {
    try {
      await window.electronAPI?.printPacket(packetId);
    } catch (error) {
      console.error('Failed to print packet:', error);
    }
  };

  const handleDeletePacket = async (packetId: string) => {
    try {
      await window.electronAPI?.deletePacket(packetId);
      setPackets((prev) => prev.filter((p) => p.id !== packetId));
    } catch (error) {
      console.error('Failed to delete packet:', error);
    }
  };

  const handleOpenPacket = (packet: PrintPacket) => {
    window.electronAPI?.openPdfExternal(packet.pdfPath);
  };

  const activeItem = items.find((i) => i.id === activeItemId);
  const activeSelection = activeItemId ? selections[activeItemId] : null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Packet Builder</h1>
            <p className="text-gray-500 mt-1">Select pages from PDFs to create print packets</p>
          </div>
          <button
            onClick={handleImportPdf}
            className="btn btn-primary btn-md flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Import PDF
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-0">
          {/* Left Panel - Document Library */}
          <div className="border-r border-gray-200 bg-gray-50 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-white">
              <h2 className="font-semibold text-gray-900">Documents</h2>
              <p className="text-sm text-gray-500">{items.length} PDF files</p>
            </div>

            <div className="flex-1 overflow-auto p-4">
              {loading ? (
                <div className="text-center py-8 text-gray-500">Loading...</div>
              ) : items.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No PDF files</p>
                  <button
                    onClick={handleImportPdf}
                    className="mt-3 text-sm text-blue-600 hover:text-blue-700"
                  >
                    Import your first PDF
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {items.map((item) => {
                    const isSelected = !!selections[item.id];
                    const isActive = item.id === activeItemId;

                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-lg border cursor-pointer transition-all ${
                          isActive
                            ? 'border-blue-500 bg-blue-50'
                            : isSelected
                            ? 'border-green-300 bg-green-50'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                        onClick={() => handleSetActiveItem(item)}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleInclude(item);
                            }}
                            className={`mt-0.5 ${isSelected ? 'text-green-600' : 'text-gray-400'}`}
                          >
                            {isSelected ? (
                              <CheckSquare className="w-5 h-5" />
                            ) : (
                              <Square className="w-5 h-5" />
                            )}
                          </button>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-gray-900 truncate">{item.title}</h3>
                            <p className="text-sm text-gray-500">
                              {item.pageCount || 0} pages
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Packets Section */}
            <div className="border-t border-gray-200">
              <button
                onClick={() => setShowPackets(!showPackets)}
                className="w-full p-4 flex items-center justify-between bg-white hover:bg-gray-50"
              >
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-gray-500" />
                  <span className="font-medium text-gray-900">Created Packets</span>
                  <span className="text-sm text-gray-500">({packets.length})</span>
                </div>
                {showPackets ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </button>

              {showPackets && (
                <div className="max-h-48 overflow-auto border-t border-gray-100">
                  {packets.length === 0 ? (
                    <p className="p-4 text-sm text-gray-500 text-center">No packets created yet</p>
                  ) : (
                    <div className="p-2 space-y-1">
                      {packets.map((packet) => (
                        <div
                          key={packet.id}
                          className="p-2 rounded bg-gray-50 flex items-center justify-between"
                        >
                          <div
                            className="flex-1 min-w-0 cursor-pointer"
                            onClick={() => handleOpenPacket(packet)}
                          >
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {packet.title}
                            </p>
                            <p className="text-xs text-gray-500">
                              {packet.pageCount} pages • {formatDate(packet.createdAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handlePrintPacket(packet.id)}
                              className="p-1.5 text-gray-400 hover:text-blue-600 rounded"
                              title="Print"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeletePacket(packet.id)}
                              className="p-1.5 text-gray-400 hover:text-red-600 rounded"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Preview & Page Selector */}
          <div className="flex flex-col overflow-hidden bg-white">
            {activeItem ? (
              <>
                {/* Preview Header */}
                <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-gray-900">{activeItem.title}</h2>
                    <p className="text-sm text-gray-500">
                      {activeItem.pageCount || 0} pages
                    </p>
                  </div>
                  {activeSelection && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSelectAllPages(activeItem.id)}
                        className="text-sm text-blue-600 hover:text-blue-700"
                      >
                        Select All
                      </button>
                      <span className="text-gray-300">|</span>
                      <button
                        onClick={() => handleClearPages(activeItem.id)}
                        className="text-sm text-gray-500 hover:text-gray-700"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>

                {/* Page Selector */}
                {activeSelection && activeItem.pageCount && activeItem.pageCount > 0 && (
                  <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <p className="text-sm font-medium text-gray-700 mb-3">
                      Select pages to include:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {Array.from({ length: activeItem.pageCount }, (_, i) => i + 1).map((pageNum) => {
                        const isPageSelected =
                          activeSelection.pages === 'all' ||
                          (Array.isArray(activeSelection.pages) && activeSelection.pages.includes(pageNum));

                        return (
                          <button
                            key={pageNum}
                            onClick={() => handleTogglePage(activeItem.id, pageNum)}
                            className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                              isPageSelected
                                ? 'bg-blue-600 text-white'
                                : 'bg-white border border-gray-300 text-gray-700 hover:border-blue-400'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* PDF Preview */}
                <div className="flex-1 overflow-auto p-4 bg-gray-100">
                  {activeItem.pdfPath ? (
                    <div className="h-full flex flex-col items-center justify-center bg-white rounded-lg border border-gray-300 p-8">
                      <FileText className="w-24 h-24 text-blue-500 mb-6" />
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">{activeItem.title}</h3>
                      <p className="text-gray-500 mb-6">{activeItem.pageCount} pages</p>
                      
                      <button
                        onClick={() => window.electronAPI?.openPdfExternal(activeItem.pdfPath!)}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2"
                      >
                        <Eye className="w-5 h-5" />
                        Open PDF to Preview
                      </button>
                      
                      <p className="text-sm text-gray-400 mt-4">
                        Opens in your default PDF viewer
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      <div className="text-center">
                        <Eye className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>No PDF file available</p>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium text-gray-600">Select a document</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Click on a document to preview and select pages
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      {Object.keys(selections).length > 0 && (
        <div className="p-4 border-t border-gray-200 bg-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">
                {Object.keys(selections).length} document(s) selected
              </p>
              <p className="text-sm text-gray-500">
                {getTotalSelectedPages()} total pages
              </p>
            </div>
            <button
              onClick={handleBuildPacket}
              disabled={building}
              className="btn btn-primary btn-md flex items-center gap-2"
            >
              {building ? (
                <>Building...</>
              ) : (
                <>
                  <Package className="w-4 h-4" />
                  Create Print Packet
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
