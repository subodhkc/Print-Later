import { useState } from 'react';
import { 
  Printer, 
  FolderOpen, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft,
  ExternalLink,
  Settings,
  Download,
  FileText,
  Info,
  X
} from 'lucide-react';

interface SetupWizardProps {
  onComplete: () => void;
  onSkip: () => void;
}

type Step = 'welcome' | 'pdf-printer' | 'save-location' | 'extension' | 'complete';

export function SetupWizard({ onComplete, onSkip }: SetupWizardProps) {
  const [currentStep, setCurrentStep] = useState<Step>('welcome');
  const [completedSteps, setCompletedSteps] = useState<Set<Step>>(new Set());

  const steps: { id: Step; title: string; icon: typeof Printer }[] = [
    { id: 'welcome', title: 'Welcome', icon: Info },
    { id: 'pdf-printer', title: 'PDF Printer', icon: Printer },
    { id: 'save-location', title: 'Save Location', icon: FolderOpen },
    { id: 'extension', title: 'Browser Extension', icon: Download },
    { id: 'complete', title: 'Complete', icon: CheckCircle },
  ];

  const currentIndex = steps.findIndex(s => s.id === currentStep);

  const goNext = () => {
    setCompletedSteps(prev => new Set([...prev, currentStep]));
    const nextIndex = currentIndex + 1;
    if (nextIndex < steps.length) {
      setCurrentStep(steps[nextIndex].id);
    }
  };

  const goBack = () => {
    const prevIndex = currentIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(steps[prevIndex].id);
    }
  };

  const goToStep = (stepId: Step, index: number) => {
    // Allow clicking on completed steps or the next available step
    if (completedSteps.has(stepId) || index <= currentIndex + 1) {
      setCurrentStep(stepId);
    }
  };

  const openWindowsSettings = (setting: string) => {
    window.electronAPI?.openExternal(`ms-settings:${setting}`);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Printer className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Print Later Setup</h1>
                <p className="text-blue-100 text-sm">Let's configure your printing experience</p>
              </div>
            </div>
            <button
              onClick={onSkip}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title="Skip setup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Progress - Clickable Timeline */}
          <div className="mt-4 flex items-center gap-2">
            {steps.map((step, index) => {
              const isClickable = completedSteps.has(step.id) || index <= currentIndex;
              return (
                <div key={step.id} className="flex items-center">
                  <button
                    onClick={() => goToStep(step.id, index)}
                    disabled={!isClickable}
                    title={step.title}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                      currentStep === step.id
                        ? 'bg-white text-blue-600 ring-2 ring-white/50'
                        : completedSteps.has(step.id)
                        ? 'bg-green-400 text-white hover:bg-green-300 cursor-pointer'
                        : isClickable
                        ? 'bg-white/30 text-white hover:bg-white/40 cursor-pointer'
                        : 'bg-white/20 text-white/60 cursor-not-allowed'
                    }`}
                  >
                    {completedSteps.has(step.id) ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      index + 1
                    )}
                  </button>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-8 h-0.5 mx-1 ${
                        completedSteps.has(step.id) ? 'bg-green-400' : 'bg-white/20'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
          {/* Step Title */}
          <p className="mt-2 text-blue-100 text-sm">
            Step {currentIndex + 1}: {steps[currentIndex]?.title}
          </p>
        </div>

        {/* Content - Scrollable */}
        <div className="p-5 overflow-y-auto flex-1 min-h-0">
          {currentStep === 'welcome' && (
            <WelcomeStep />
          )}

          {currentStep === 'pdf-printer' && (
            <PdfPrinterStep onOpenSettings={openWindowsSettings} />
          )}

          {currentStep === 'save-location' && (
            <SaveLocationStep onOpenSettings={openWindowsSettings} />
          )}

          {currentStep === 'extension' && (
            <ExtensionStep />
          )}

          {currentStep === 'complete' && (
            <CompleteStep />
          )}
        </div>

        {/* Footer - Fixed at bottom */}
        <div className="border-t border-gray-200 p-4 flex items-center justify-between bg-gray-50 flex-shrink-0">
          <div>
            {currentIndex > 0 && currentStep !== 'complete' && (
              <button
                onClick={goBack}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 px-4 py-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {currentStep !== 'complete' && (
              <button
                onClick={onSkip}
                className="px-4 py-2 text-gray-500 hover:text-gray-700"
              >
                Skip for now
              </button>
            )}

            {currentStep === 'complete' ? (
              <button
                onClick={onComplete}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={goNext}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2"
              >
                {currentStep === 'welcome' ? 'Start Setup' : 'Next'}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function WelcomeStep() {
  return (
    <div className="text-center">
      <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
        <Printer className="w-8 h-8 text-blue-600" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Welcome to Print Later!</h2>
      <p className="text-gray-600 mb-4 max-w-md mx-auto text-sm">
        Quick setup to configure Windows for the best printing experience.
      </p>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-gray-50 rounded-lg">
          <Printer className="w-6 h-6 text-blue-500 mx-auto mb-1" />
          <p className="text-xs font-medium text-gray-900">PDF Printer</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <FolderOpen className="w-6 h-6 text-green-500 mx-auto mb-1" />
          <p className="text-xs font-medium text-gray-900">Save Location</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <Download className="w-6 h-6 text-purple-500 mx-auto mb-1" />
          <p className="text-xs font-medium text-gray-900">Extension</p>
        </div>
      </div>
    </div>
  );
}

function PdfPrinterStep({ onOpenSettings }: { onOpenSettings: (setting: string) => void }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900 mb-1">Set Microsoft Print to PDF as Default</h2>
      <p className="text-gray-600 mb-3 text-sm">
        Set "Microsoft Print to PDF" as your default printer for easy PDF saving.
      </p>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
        <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2 text-sm">
          <Info className="w-4 h-4" />
          Steps:
        </h3>
        <ol className="space-y-1.5 text-xs text-blue-800">
          <li className="flex items-center gap-2">
            <span className="w-5 h-5 bg-blue-200 rounded-full flex items-center justify-center flex-shrink-0 text-blue-700 font-medium text-xs">1</span>
            <span>Click button below to open Printer Settings</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="w-5 h-5 bg-blue-200 rounded-full flex items-center justify-center flex-shrink-0 text-blue-700 font-medium text-xs">2</span>
            <span>Find <strong>"Microsoft Print to PDF"</strong></span>
          </li>
          <li className="flex items-center gap-2">
            <span className="w-5 h-5 bg-blue-200 rounded-full flex items-center justify-center flex-shrink-0 text-blue-700 font-medium text-xs">3</span>
            <span>Click <strong>"Set as default"</strong></span>
          </li>
        </ol>
      </div>

      <button
        onClick={() => onOpenSettings('printers')}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center justify-center gap-2 text-sm"
      >
        <Settings className="w-4 h-4" />
        Open Printer Settings
        <ExternalLink className="w-4 h-4" />
      </button>

      <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
        <p className="text-xs text-green-800">
          <strong>📁 Save to:</strong> <code className="bg-green-100 px-1 rounded">C:\Users\Documents\Print Later</code>
        </p>
      </div>
    </div>
  );
}

function SaveLocationStep({ onOpenSettings }: { onOpenSettings: (setting: string) => void }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900 mb-1">Configure Save Location</h2>
      <p className="text-gray-600 mb-3 text-sm">
        Set where PDFs are saved when printing. Print Later will watch this folder and auto-import any new PDFs into your queue.
      </p>

      <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
        <h3 className="font-semibold text-green-900 mb-2 flex items-center gap-2 text-sm">
          <FolderOpen className="w-4 h-4" />
          Steps:
        </h3>
        <ol className="space-y-1.5 text-xs text-green-800">
          <li className="flex items-center gap-2">
            <span className="w-5 h-5 bg-green-200 rounded-full flex items-center justify-center flex-shrink-0 text-green-700 font-medium text-xs">1</span>
            <span>Create a <strong>"Print Later"</strong> folder in your Documents</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="w-5 h-5 bg-green-200 rounded-full flex items-center justify-center flex-shrink-0 text-green-700 font-medium text-xs">2</span>
            <span>When you press Ctrl+P, save PDFs to this folder</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="w-5 h-5 bg-green-200 rounded-full flex items-center justify-center flex-shrink-0 text-green-700 font-medium text-xs">3</span>
            <span>Print Later auto-imports them into your queue</span>
          </li>
        </ol>
      </div>

      <div className="bg-gray-50 rounded-lg p-3 mb-3">
        <div className="font-mono text-xs bg-white p-2 rounded border border-gray-200">
          <div className="text-gray-600">Documents / Print Later / files.pdf</div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
        <p className="text-xs text-blue-800">
          <strong>Tip:</strong> You can change this folder later in Settings. The auto-import feature works with any browser, not just Chrome or Edge.
        </p>
      </div>

      <button
        onClick={() => onOpenSettings('storagesense')}
        className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium flex items-center justify-center gap-2 text-sm"
      >
        <Settings className="w-4 h-4" />
        Open Storage Settings
        <ExternalLink className="w-4 h-4" />
      </button>
    </div>
  );
}

function ExtensionStep() {
  const handleOpenExtensionsPage = () => {
    window.electronAPI?.openExternal('chrome://extensions');
  };

  const handleOpenEdgeExtensions = () => {
    window.electronAPI?.openExternal('edge://extensions');
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900 mb-1">Install Browser Extension</h2>
      <p className="text-gray-600 mb-3 text-sm">
        Save any web page to your print queue with one click.
      </p>

      <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 mb-3">
        <ol className="space-y-1 text-xs text-purple-800">
          <li><strong>1.</strong> Open browser extensions page below</li>
          <li><strong>2.</strong> Enable "Developer mode" (top-right)</li>
          <li><strong>3.</strong> Click "Load unpacked"</li>
          <li><strong>4.</strong> Select extension folder</li>
        </ol>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <button
          onClick={handleOpenExtensionsPage}
          className="p-3 bg-white border-2 border-gray-200 rounded-lg hover:border-blue-400 transition-colors text-center"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-red-500 via-yellow-500 to-green-500 rounded-full mx-auto mb-1" />
          <p className="font-medium text-gray-900 text-sm">Chrome</p>
        </button>

        <button
          onClick={handleOpenEdgeExtensions}
          className="p-3 bg-white border-2 border-gray-200 rounded-lg hover:border-blue-400 transition-colors text-center"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-teal-400 rounded-full mx-auto mb-1" />
          <p className="font-medium text-gray-900 text-sm">Edge</p>
        </button>
      </div>

      <div className="p-2 bg-gray-50 border border-gray-200 rounded-lg">
        <p className="text-xs text-gray-600">
          <strong>Path:</strong> <code className="bg-gray-200 px-1 rounded">C:\Program Files\Print Later\extension</code>
        </p>
      </div>
    </div>
  );
}

function CompleteStep() {
  return (
    <div className="text-center">
      <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-3">
        <CheckCircle className="w-8 h-8 text-green-600" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">You're All Set!</h2>
      <p className="text-gray-600 mb-4 text-sm">
        Print Later is ready. Here's what you can do:
      </p>

      <div className="grid grid-cols-1 gap-2 text-left">
        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900 text-sm">Import PDFs</p>
            <p className="text-xs text-gray-500">Add existing PDF files</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Download className="w-4 h-4 text-purple-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900 text-sm">Save Web Pages</p>
            <p className="text-xs text-gray-500">Use browser extension</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Printer className="w-4 h-4 text-green-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900 text-sm">Build Print Packets</p>
            <p className="text-xs text-gray-500">Combine multiple documents</p>
          </div>
        </div>
      </div>
    </div>
  );
}
