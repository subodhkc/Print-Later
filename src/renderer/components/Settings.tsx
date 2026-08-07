import { useState, useEffect } from 'react';
import { Save, Monitor, Printer, Info, Wand2, FolderOpen, Shield, ExternalLink, Trash2, AlertTriangle } from 'lucide-react';
import { SetupWizard } from './SetupWizard';

interface SettingsData {
  minimizeToTray: boolean;
  defaultPrinter: string;
  autoStart: boolean;
  printCopies: number;
  printColor: boolean;
  printDuplex: boolean;
  defaultSaveLocation: string;
  autoImport: boolean;
}

interface PrinterInfo {
  name: string;
  displayName: string;
  isDefault: boolean;
}

export function Settings() {
  const [settings, setSettings] = useState<SettingsData>({
    minimizeToTray: true,
    defaultPrinter: '',
    autoStart: false,
    printCopies: 1,
    printColor: true,
    printDuplex: false,
    defaultSaveLocation: '',
    autoImport: true,
  });
  const [printers, setPrinters] = useState<PrinterInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showWizard, setShowWizard] = useState(false);

  useEffect(() => {
    loadSettings();
    loadPrinters();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await window.electronAPI?.getSettings();
      if (data) {
        setSettings(data);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPrinters = async () => {
    try {
      const data = await window.electronAPI?.getPrinters();
      setPrinters(data || []);
    } catch (error) {
      console.error('Failed to load printers:', error);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await window.electronAPI?.saveSettings(settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = <K extends keyof SettingsData>(key: K, value: SettingsData[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="text-gray-500">Loading settings...</div>
      </div>
    );
  }

  return (
    <>
      {showWizard && (
        <SetupWizard 
          onComplete={() => setShowWizard(false)} 
          onSkip={() => setShowWizard(false)} 
        />
      )}
      <div className="p-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-500 mt-1">Configure your Print Later preferences</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn btn-primary btn-md flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      {/* General Settings */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Monitor className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">General</h2>
            <p className="text-sm text-gray-500">Application behavior settings</p>
          </div>
        </div>

        <div className="space-y-4">
          <ToggleSetting
            label="Minimize to System Tray"
            description="Keep the app running in the system tray when closed"
            checked={settings.minimizeToTray}
            onChange={(checked) => updateSetting('minimizeToTray', checked)}
          />
          <ToggleSetting
            label="Start with Windows"
            description="Automatically start Print Later when Windows starts"
            checked={settings.autoStart}
            onChange={(checked) => updateSetting('autoStart', checked)}
          />
        </div>
      </section>

      {/* Storage Settings */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
            <FolderOpen className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Storage & PDF Auto-Import</h2>
            <p className="text-sm text-gray-500">Watch a folder for new PDFs and import them automatically</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              PDF Save Location
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings.defaultSaveLocation}
                onChange={(e) => updateSetting('defaultSaveLocation', e.target.value)}
                className="input flex-1"
                placeholder="C:\Users\Documents\Print Later"
              />
              <button
                onClick={async () => {
                  const result = await window.electronAPI?.showOpenDialog({
                    properties: ['openDirectory', 'createDirectory'],
                    title: 'Select PDF Save Location',
                  });
                  if (result && !result.canceled && result.filePaths[0]) {
                    updateSetting('defaultSaveLocation', result.filePaths[0]);
                  }
                }}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
              >
                Browse...
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Save your PDFs here when using Ctrl+P with "Microsoft Print to PDF". Print Later will watch this folder and auto-import any new PDFs.
            </p>
          </div>

          <ToggleSetting
            label="Auto-Import PDFs"
            description="Automatically import PDFs saved to the folder above"
            checked={settings.autoImport}
            onChange={(checked) => updateSetting('autoImport', checked)}
          />

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
              <Info className="w-4 h-4" />
              How the Ctrl+P workflow works
            </h4>
            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
              <li>Press Ctrl+P in any browser and select "Microsoft Print to PDF"</li>
              <li>Save the PDF file to the folder above</li>
              <li>Print Later automatically detects and imports it into your queue</li>
              <li>No manual import needed - it appears in your queue within seconds</li>
            </ol>
            <button
              onClick={() => window.electronAPI?.openExternal('ms-settings:printers')}
              className="mt-3 text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              Open Windows Printer Settings
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </section>

      {/* Print Settings */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <Printer className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Printing</h2>
            <p className="text-sm text-gray-500">Default print settings</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Printer
            </label>
            <select
              value={settings.defaultPrinter}
              onChange={(e) => updateSetting('defaultPrinter', e.target.value)}
              className="input"
            >
              <option value="">System Default</option>
              {printers.map((printer) => (
                <option key={printer.name} value={printer.name}>
                  {printer.displayName || printer.name}
                  {printer.isDefault ? ' (Default)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Default Copies
            </label>
            <input
              type="number"
              min="1"
              max="99"
              value={settings.printCopies}
              onChange={(e) => updateSetting('printCopies', parseInt(e.target.value) || 1)}
              className="input w-24"
            />
          </div>

          <ToggleSetting
            label="Color Printing"
            description="Print in color by default"
            checked={settings.printColor}
            onChange={(checked) => updateSetting('printColor', checked)}
          />

          <ToggleSetting
            label="Duplex (Double-sided)"
            description="Print on both sides of the paper"
            checked={settings.printDuplex}
            onChange={(checked) => updateSetting('printDuplex', checked)}
          />
        </div>
      </section>

      {/* About */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <Info className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">About</h2>
            <p className="text-sm text-gray-500">Application information</p>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Version</span>
            <span className="text-gray-900 font-medium">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Platform</span>
            <span className="text-gray-900 font-medium">Windows</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Browser Extension</span>
            <span className="text-gray-900 font-medium">Chrome / Edge</span>
          </div>
        </div>
      </section>

      {/* Setup Wizard */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
            <Wand2 className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Setup Wizard</h2>
            <p className="text-sm text-gray-500">Configure Windows printing settings</p>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-4">
          Run the setup wizard to configure your default printer, save location, and install the browser extension.
        </p>

        <button
          onClick={() => setShowWizard(true)}
          className="btn btn-secondary btn-md flex items-center gap-2"
        >
          <Wand2 className="w-4 h-4" />
          Run Setup Wizard
        </button>
      </section>

      {/* Security & Privacy */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Security & Privacy</h2>
            <p className="text-sm text-gray-500">Your data stays on your computer</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-medium text-green-900 mb-2">✓ 100% Local</h4>
              <p className="text-sm text-green-700">All data stored on your PC. Nothing uploaded to cloud.</p>
            </div>
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-medium text-green-900 mb-2">✓ No Tracking</h4>
              <p className="text-sm text-green-700">Zero telemetry, analytics, or usage tracking.</p>
            </div>
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-medium text-green-900 mb-2">✓ Open Source</h4>
              <p className="text-sm text-green-700">Full source code available on GitHub for audit.</p>
            </div>
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-medium text-green-900 mb-2">✓ No Account</h4>
              <p className="text-sm text-green-700">Works offline. No sign-up or login required.</p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => window.electronAPI?.openExternal('https://github.com/subodhkc/print-later/blob/main/SECURITY.md')}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              Read Security Policy
              <ExternalLink className="w-3 h-3" />
            </button>
            <button
              onClick={() => window.electronAPI?.openExternal('https://github.com/subodhkc/print-later')}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              View Source Code
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </section>

      {/* Uninstall */}
      <section className="bg-white rounded-xl border border-red-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
            <Trash2 className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Uninstall Print Later</h2>
            <p className="text-sm text-gray-500">Remove the application from your computer</p>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-amber-900">Before uninstalling</h4>
              <p className="text-sm text-amber-700 mt-1">
                Your saved PDFs in the save location folder will NOT be deleted. 
                Only the application and its settings will be removed.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            To uninstall Print Later:
          </p>
          <ol className="text-sm text-gray-600 list-decimal list-inside space-y-1">
            <li>Open Windows Settings → Apps → Installed apps</li>
            <li>Search for "Print Later"</li>
            <li>Click the three dots (⋯) and select "Uninstall"</li>
          </ol>
          
          <button
            onClick={() => window.electronAPI?.openExternal('ms-settings:appsfeatures')}
            className="mt-3 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-medium flex items-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            Open Windows Apps Settings
          </button>
        </div>
      </section>
    </div>
    </>
  );
}

interface ToggleSettingProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleSetting({ label, description, checked, onChange }: ToggleSettingProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="font-medium text-gray-900">{label}</div>
        <div className="text-sm text-gray-500">{description}</div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? 'bg-blue-600' : 'bg-gray-200'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
