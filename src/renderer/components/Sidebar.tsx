import React from 'react';
import { Printer, List, Settings, LayoutDashboard, Package, HelpCircle } from 'lucide-react';

type Page = 'dashboard' | 'queue' | 'packets' | 'settings' | 'help';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  const navItems = [
    { id: 'dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'queue' as Page, label: 'Print Queue', icon: List },
    { id: 'packets' as Page, label: 'Packet Builder', icon: Package },
    { id: 'settings' as Page, label: 'Settings', icon: Settings },
    { id: 'help' as Page, label: 'Help & About', icon: HelpCircle },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Printer className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-gray-900">Print Later</h1>
            <p className="text-xs text-gray-500">Save & Print Anytime</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">
          <p>Version 1.0.0</p>
          <p className="mt-1">
            by{' '}
            <button
              onClick={() => window.electronAPI?.openExternal('https://subodhkc.com')}
              className="text-blue-600 hover:underline"
            >
              Subodh KC
            </button>
          </p>
        </div>
      </div>
    </aside>
  );
}
