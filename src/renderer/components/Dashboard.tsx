import { useState, useEffect } from 'react';
import { Printer, Clock, CheckCircle, AlertCircle, ArrowRight, FileText, Package, FolderOpen, X } from 'lucide-react';

interface PrintItem {
  id: string;
  title: string;
  url: string;
  createdAt: string;
  status: 'pending' | 'printed' | 'failed';
}

interface DashboardProps {
  onNavigate: (page: 'dashboard' | 'queue' | 'packets' | 'settings' | 'help') => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const [items, setItems] = useState<PrintItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSavePathBanner, setShowSavePathBanner] = useState(true);
  const [savePath, setSavePath] = useState<string>('C:\\Users\\Documents\\Print Later');

  useEffect(() => {
    loadItems();
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await window.electronAPI?.getSettings();
      if (settings?.defaultSaveLocation) {
        setSavePath(settings.defaultSaveLocation);
      }
      const dismissed = localStorage.getItem('savePathBannerDismissed');
      if (dismissed === 'true') {
        setShowSavePathBanner(false);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const dismissBanner = () => {
    setShowSavePathBanner(false);
    localStorage.setItem('savePathBannerDismissed', 'true');
  };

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

  const stats = {
    total: items.length,
    pending: items.filter((i) => i.status === 'pending').length,
    printed: items.filter((i) => i.status === 'printed').length,
    failed: items.filter((i) => i.status === 'failed').length,
  };

  const recentItems = items.slice(0, 5);

  const handlePrintAll = async () => {
    try {
      await window.electronAPI?.printAll();
      loadItems();
    } catch (error) {
      console.error('Failed to print all:', error);
    }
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
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your print queue</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Items"
          value={stats.total}
          icon={FileText}
          color="blue"
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          color="yellow"
        />
        <StatCard
          title="Printed"
          value={stats.printed}
          icon={CheckCircle}
          color="green"
        />
        <StatCard
          title="Failed"
          value={stats.failed}
          icon={AlertCircle}
          color="red"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={handlePrintAll}
            disabled={stats.pending === 0}
            className="btn btn-primary btn-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Printer className="w-4 h-4" />
            Print All Pending ({stats.pending})
          </button>
          <button
            onClick={() => onNavigate('queue')}
            className="btn btn-secondary btn-md flex items-center gap-2"
          >
            View Queue
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate('packets')}
            className="btn btn-secondary btn-md flex items-center gap-2"
          >
            <Package className="w-4 h-4" />
            Packet Builder
          </button>
        </div>
      </div>

      {/* Recent Items */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Items</h2>
          <button
            onClick={() => onNavigate('queue')}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading...</div>
        ) : recentItems.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No items in queue</p>
            <p className="text-sm text-gray-400 mt-1">
              Use the browser extension to add pages
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">{item.title}</h3>
                  <p className="text-sm text-gray-500 truncate">{item.url}</p>
                </div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: 'blue' | 'yellow' | 'green' | 'red';
}

function StatCard({ title, value, icon: Icon, color }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    green: 'bg-green-50 text-green-600',
    red: 'bg-red-50 text-red-600',
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: 'pending' | 'printed' | 'failed' }) {
  const classes = {
    pending: 'badge badge-warning',
    printed: 'badge badge-success',
    failed: 'badge badge-destructive',
  };

  const labels = {
    pending: 'Pending',
    printed: 'Printed',
    failed: 'Failed',
  };

  return <span className={classes[status]}>{labels[status]}</span>;
}
