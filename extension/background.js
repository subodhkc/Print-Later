// Background service worker for Print Later extension

const API_URL = 'http://127.0.0.1:52849';

// Check if desktop app is running
async function checkDesktopApp() {
  try {
    const response = await fetch(`${API_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}

// Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CHECK_CONNECTION') {
    checkDesktopApp().then(sendResponse);
    return true; // Keep channel open for async response
  }
  
  if (message.type === 'SAVE_PAGE') {
    savePage(message.data).then(sendResponse);
    return true;
  }
});

// Save page to desktop app
async function savePage(data) {
  try {
    const response = await fetch(`${API_URL}/api/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    const result = await response.json();
    return result;
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Context menu for right-click save
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'print-later-save',
    title: 'Save to Print Later',
    contexts: ['page', 'selection'],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'print-later-save') {
    // Get page content
    try {
      const [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => document.documentElement.outerHTML,
      });
      
      const response = await savePage({
        title: tab.title || 'Untitled',
        url: tab.url,
        content: result.result,
        copies: 1,
        color: true,
        duplex: false,
        tags: [],
      });
      
      if (response.success) {
        // Show notification
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icons/icon128.png',
          title: 'Print Later',
          message: 'Page saved to print queue!',
        });
      }
    } catch (error) {
      console.error('Failed to save page:', error);
    }
  }
});
