import { useState, useEffect } from 'react';
import { Printer, Trash2, ExternalLink, Search, Filter, CheckCircle, Clock, AlertCircle, ArrowUpDown, X, FolderOpen } from 'lucide-react';

interface PrintItem {
  id: string;
  title: string;
  url: string;
  content: string;
  thumbnail?: string;
  createdAt: string;
  status: 'pending' | 'printed' | 'failed';
  copies: number;
  color: boolean;
  duplex: boolean;
  tags: string[];
}

type SortOption = 'newest' | 'oldest' | 'title-asc' | 'title-desc';

export function PrintQueue() {
  const [items, setItems] = useState<PrintItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'printed' | 'failed'>('all');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [showSavePathBanner, setShowSavePathBanner] = useState(true);
  const [savePath, setSavePath] = useState<string>('C:\\Users\\Documents\\Print Later');

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      const data = await window.electronAPI?.getPrintItems();
      setItems(data || []);
    } catch (error) {
      console.error('Failed to load items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = async (id: string) => {
    try {
      await window.electronAPI?.printItem(id);
      loadItems();
    } catch (error) {
      console.error('Failed to print:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await window.electronAPI?.deletePrintItem(id);
      loadItems();
      setSelectedItems((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  };

  const handlePrintSelected = async () => {
    for (const id of selectedItems) {
      await handlePrint(id);
    }
    setSelectedItems(new Set());
  };

  const handleDeleteSelected = async () => {
    for (const id of selectedItems) {
      await handleDelete(id);
    }
    setSelectedItems(new Set());
  };

  const toggleSelectAll = () => {
    if (selectedItems.size === filteredItems.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(filteredItems.map((i) => i.id)));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await window.electronAPI?.getSettings();
        if (settings?.defaultSaveLocation) {
          setSavePath(settings.defaultSaveLocation);
        }
        // Check if banner was dismissed
        const dismissed = localStorage.getItem('savePathBannerDismissed');
        if (dismissed === 'true') {
          setShowSavePathBanner(false);
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    };
    loadSettings();
  }, []);

  const dismissBanner = () => {
    setShowSavePathBanner(false);
    localStorage.setItem('savePathBannerDismissed', 'true');
  };

  const filteredItems = items
    .filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.url.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="p-8">
      {/* Save Path Banner */}
      {showSavePathBanner && savePath && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FolderOpen className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-blue-900">PDF Auto-Import is Watching</p>
              <p className="text-sm text-blue-700">
                Save PDFs to: <code className="bg-blue-100 px-2 py-0.5 rounded text-xs">{savePath}</code> and they will appear here automatically.
              </p>
            </div>
          </div>
          <button
            onClick={dismissBanner}
            className="p-2 text-blue-400 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
            title="Dismiss"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Print Queue</h1>
          <p className="text-gray-500 mt-1">{items.length} items in queue</p>
        </div>
        {selectedItems.size > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">{selectedItems.size} selected</span>
            <button
              onClick={handlePrintSelected}
              className="btn btn-primary btn-sm flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print Selected
            </button>
            <button
              onClick={handleDeleteSelected}
              className="btn btn-destructive btn-sm flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by title or URL..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="input w-auto"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="printed">Printed</option>
            <option value="failed">Failed</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-gray-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="input w-auto"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title-asc">Title A-Z</option>
            <option value="title-desc">Title Z-A</option>
          </select>
        </div>
      </div>

      {/* Queue List */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading...</div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-12">
          <Printer className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No items found</p>
          <p className="text-sm text-gray-400 mt-1">
            {searchQuery || statusFilter !== 'all'
              ? 'Try adjusting your filters'
              : 'Use the browser extension to add pages'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-[auto,1fr,auto,auto,auto] gap-4 px-6 py-3 bg-gray-50 border-b border-gray-200 text-sm font-medium text-gray-500">
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={selectedItems.size === filteredItems.length && filteredItems.length > 0}
                onChange={toggleSelectAll}
                className="w-4 h-4 rounded border-gray-300"
              />
            </div>
            <div>Page</div>
            <div>Status</div>
            <div>Added</div>
            <div>Actions</div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-gray-100">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className={`grid grid-cols-[auto,1fr,auto,auto,auto] gap-4 px-6 py-4 items-center hover:bg-gray-50 transition-colors ${
                  selectedItems.has(item.id) ? 'bg-blue-50' : ''
                }`}
              >
                <div>
                  <input
                    type="checkbox"
                    checked={selectedItems.has(item.id)}
                    onChange={() => toggleSelect(item.id)}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">{item.title}</h3>
                  <p className="text-sm text-gray-500 truncate">{item.url}</p>
                </div>
                <div>
                  <StatusBadge status={item.status} />
                </div>
                <div className="text-sm text-gray-500 whitespace-nowrap">
                  {formatDate(item.createdAt)}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePrint(item.id)}
                    disabled={item.status === 'printed'}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Print"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => window.electronAPI?.openExternal(item.url)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Open URL"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: 'pending' | 'printed' | 'failed' }) {
  const config = {
    pending: {
      icon: Clock,
      className: 'bg-yellow-100 text-yellow-800',
      label: 'Pending',
    },
    printed: {
      icon: CheckCircle,
      className: 'bg-green-100 text-green-800',
      label: 'Printed',
    },
    failed: {
      icon: AlertCircle,
      className: 'bg-red-100 text-red-800',
      label: 'Failed',
    },
  };

  const { icon: Icon, className, label } = config[status];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${className}`}>
      <Icon className="w-3.5 h-3.5" />
      {label}
    </span>
  );
}
