import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { PrintQueue } from './components/PrintQueue';
import { Settings } from './components/Settings';
import { Dashboard } from './components/Dashboard';
import { PacketBuilder } from './components/PacketBuilder';
import { SetupWizard } from './components/SetupWizard';
import { HelpAbout } from './components/HelpAbout';

type Page = 'dashboard' | 'queue' | 'packets' | 'settings' | 'help';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [showWizard, setShowWizard] = useState(false);

  useEffect(() => {
    // Check if first launch
    checkFirstLaunch();

    // Listen for navigation events from tray menu
    const unsubscribe = window.electronAPI?.onNavigate((route: string) => {
      if (route === '/queue') setCurrentPage('queue');
      else if (route === '/settings') setCurrentPage('settings');
      else setCurrentPage('dashboard');
    });

    return () => {
      unsubscribe?.();
    };
  }, []);

  const checkFirstLaunch = async () => {
    try {
      const settings = await window.electronAPI?.getSettings();
      if (!settings?.setupCompleted) {
        setShowWizard(true);
      }
    } catch (error) {
      console.error('Error checking first launch:', error);
    }
  };

  const handleWizardComplete = async () => {
    try {
      await window.electronAPI?.saveSettings({ setupCompleted: true });
      setShowWizard(false);
    } catch (error) {
      console.error('Error saving setup status:', error);
      setShowWizard(false);
    }
  };

  const handleWizardSkip = async () => {
    try {
      await window.electronAPI?.saveSettings({ setupCompleted: true });
      setShowWizard(false);
    } catch (error) {
      console.error('Error saving setup status:', error);
      setShowWizard(false);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'queue':
        return <PrintQueue />;
      case 'packets':
        return <PacketBuilder />;
      case 'settings':
        return <Settings />;
      case 'help':
        return <HelpAbout />;
      default:
        return <Dashboard onNavigate={setCurrentPage} />;
    }
  };

  return (
    <>
      {showWizard && (
        <SetupWizard onComplete={handleWizardComplete} onSkip={handleWizardSkip} />
      )}
      <div className="flex h-screen bg-gray-50">
        <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
        <main className="flex-1 overflow-auto">
          {renderPage()}
        </main>
      </div>
    </>
  );
}
