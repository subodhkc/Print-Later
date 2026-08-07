import { useState } from 'react';
import {
  HelpCircle,
  Info,
  Shield,
  ExternalLink,
  Mail,
  Github,
  Globe,
  FileText,
  Printer,
  Download,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  Heart,
} from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: 'How do I save a web page?',
    answer: 'Click the Print Later extension icon in your browser toolbar, then click "Save Page". The page will appear in your print queue.',
  },
  {
    question: 'Where are my documents stored?',
    answer: 'All documents are stored locally on your computer in %AppData%\\Print Later. Your PDFs are saved in your chosen folder (default: Documents\\Print Later).',
  },
  {
    question: 'Can I use Print Later offline?',
    answer: 'Yes! Once installed, Print Later works completely offline. The browser extension only needs the desktop app running locally.',
  },
  {
    question: 'Why does Windows SmartScreen show a warning?',
    answer: 'This appears because the app is not signed with an expensive code-signing certificate. It\'s safe to click "More info" → "Run anyway". The app is open source and you can verify the code yourself.',
  },
  {
    question: 'How do I print multiple documents at once?',
    answer: 'Use the Packet Builder to combine multiple documents into a single print job, or select multiple items in the queue and click "Print Selected".',
  },
  {
    question: 'Is my data sent to the cloud?',
    answer: 'No. Print Later is 100% local. Your documents never leave your computer. There is no cloud sync, no telemetry, and no tracking.',
  },
];

export function HelpAbout() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'help' | 'about' | 'security'>('help');

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  const openExternal = (url: string) => {
    window.electronAPI?.openExternal(url);
  };

  return (
    <div className="p-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
          <Printer className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Print Later</h1>
          <p className="text-gray-500">Version 1.0.0</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('help')}
          className={`px-4 py-2 font-medium transition-colors border-b-2 -mb-px ${
            activeTab === 'help'
              ? 'text-blue-600 border-blue-600'
              : 'text-gray-500 border-transparent hover:text-gray-700'
          }`}
        >
          <HelpCircle className="w-4 h-4 inline mr-2" />
          Help
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`px-4 py-2 font-medium transition-colors border-b-2 -mb-px ${
            activeTab === 'about'
              ? 'text-blue-600 border-blue-600'
              : 'text-gray-500 border-transparent hover:text-gray-700'
          }`}
        >
          <Info className="w-4 h-4 inline mr-2" />
          About
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2 font-medium transition-colors border-b-2 -mb-px ${
            activeTab === 'security'
              ? 'text-blue-600 border-blue-600'
              : 'text-gray-500 border-transparent hover:text-gray-700'
          }`}
        >
          <Shield className="w-4 h-4 inline mr-2" />
          Security
        </button>
      </div>

      {/* Help Tab */}
      {activeTab === 'help' && (
        <div className="space-y-6">
          {/* Quick Start */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Start</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Install the browser extension</p>
                  <p className="text-sm text-gray-500">Load the extension in Chrome or Edge from the extension folder</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">2</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Save pages from your browser</p>
                  <p className="text-sm text-gray-500">Click the Print Later icon on any page you want to save</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">3</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Print when ready</p>
                  <p className="text-sm text-gray-500">Open your queue and print documents individually or in batches</p>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Frequently Asked Questions</h2>
            <div className="space-y-2">
              {faqs.map((faq, index) => (
                <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50"
                  >
                    <span className="font-medium text-gray-900">{faq.question}</span>
                    {expandedFaq === index ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  {expandedFaq === index && (
                    <div className="px-4 pb-4 text-gray-600">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Documentation Links */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Documentation</h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => openExternal('https://github.com/subodhkc/print-later/blob/main/docs/INSTALLATION.md')}
                className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left"
              >
                <Download className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="font-medium text-gray-900">Installation Guide</p>
                  <p className="text-sm text-gray-500">Step-by-step setup</p>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
              </button>
              <button
                onClick={() => openExternal('https://github.com/subodhkc/print-later/blob/main/docs/USER_GUIDE.md')}
                className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left"
              >
                <FileText className="w-5 h-5 text-green-500" />
                <div>
                  <p className="font-medium text-gray-900">User Guide</p>
                  <p className="text-sm text-gray-500">Complete documentation</p>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400 ml-auto" />
              </button>
            </div>
          </section>

          {/* Support */}
          <section className="bg-blue-50 rounded-xl border border-blue-200 p-6">
            <h2 className="text-lg font-semibold text-blue-900 mb-2">Need More Help?</h2>
            <p className="text-blue-700 mb-4">
              If you're having trouble, please open an issue on GitHub or contact us directly.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => openExternal('https://github.com/subodhkc/print-later/issues')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Github className="w-4 h-4" />
                Report Issue
              </button>
              <button
                onClick={() => openExternal('mailto:contact@subodhkc.com')}
                className="px-4 py-2 bg-white text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 flex items-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Email Support
              </button>
            </div>
          </section>
        </div>
      )}

      {/* About Tab */}
      {activeTab === 'about' && (
        <div className="space-y-6">
          {/* App Info */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
                <Printer className="w-10 h-10 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Print Later</h2>
                <p className="text-gray-500">Save web pages now, print them later</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-500">Version</span>
                <span className="font-medium text-gray-900">1.0.0</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-500">Platform</span>
                <span className="font-medium text-gray-900">Windows</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-500">License</span>
                <span className="font-medium text-gray-900">MIT</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-500">Release Date</span>
                <span className="font-medium text-gray-900">November 2024</span>
              </div>
            </div>
          </section>

          {/* Developer */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Developer</h2>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-orange-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                SK
              </div>
              <div>
                <p className="font-semibold text-gray-900">Subodh KC</p>
                <p className="text-sm text-gray-500">Full-Stack Developer</p>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => openExternal('https://subodhkc.com')}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-gray-700"
              >
                <Globe className="w-4 h-4" />
                subodhkc.com
              </button>
              <button
                onClick={() => openExternal('https://github.com/subodhkc')}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-gray-700"
              >
                <Github className="w-4 h-4" />
                @subodhkc
              </button>
              <button
                onClick={() => openExternal('mailto:contact@subodhkc.com')}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-gray-700"
              >
                <Mail className="w-4 h-4" />
                contact@subodhkc.com
              </button>
            </div>
          </section>

          {/* Links */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Links</h2>
            <div className="space-y-2">
              <button
                onClick={() => openExternal('https://github.com/subodhkc/print-later')}
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <Github className="w-5 h-5 text-gray-600" />
                  <span className="text-gray-900">GitHub Repository</span>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </button>
              <button
                onClick={() => openExternal('https://github.com/subodhkc/print-later/releases')}
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <Download className="w-5 h-5 text-gray-600" />
                  <span className="text-gray-900">Releases & Downloads</span>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </button>
              <button
                onClick={() => openExternal('https://github.com/subodhkc/print-later/blob/main/CHANGELOG.md')}
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-gray-600" />
                  <span className="text-gray-900">Changelog</span>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </section>

          {/* Made with love */}
          <div className="text-center py-6 text-gray-500">
            <p className="flex items-center justify-center gap-2">
              Made with <Heart className="w-4 h-4 text-red-500 fill-red-500" /> by
              <button
                onClick={() => openExternal('https://subodhkc.com')}
                className="text-blue-600 hover:underline"
              >
                Subodh KC
              </button>
            </p>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          {/* What we do */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              What Print Later Does
            </h2>
            <ul className="space-y-3">
              {[
                'Stores all data locally on your computer',
                'Runs a local server for browser extension communication',
                'Watches your designated folder and auto-imports new PDFs',
                'Provides a visible system tray icon with exit option',
                'Uses standard Windows printing APIs',
              ].map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* What we don't do */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-500" />
              What Print Later Does NOT Do
            </h2>
            <ul className="space-y-3">
              {[
                'Upload data to any cloud service',
                'Track usage or collect analytics',
                'Log keystrokes or capture screens',
                'Access browser cookies or passwords',
                'Modify Windows system files or registry',
                'Require administrator privileges',
                'Install background services or scheduled tasks',
                'Make network requests to external servers',
              ].map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Open Source */}
          <section className="bg-green-50 rounded-xl border border-green-200 p-6">
            <h2 className="text-lg font-semibold text-green-900 mb-2 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              100% Open Source
            </h2>
            <p className="text-green-700 mb-4">
              Print Later is fully open source. You can audit every line of code to verify our security claims.
            </p>
            <button
              onClick={() => openExternal('https://github.com/subodhkc/print-later')}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
            >
              <Github className="w-4 h-4" />
              View Source Code
            </button>
          </section>

          {/* Security Policy */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Security Policy</h2>
            <p className="text-gray-600 mb-4">
              For our complete security policy, including how to report vulnerabilities, please see our SECURITY.md file.
            </p>
            <button
              onClick={() => openExternal('https://github.com/subodhkc/print-later/blob/main/SECURITY.md')}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              Read Security Policy
              <ExternalLink className="w-4 h-4" />
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
