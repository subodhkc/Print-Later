const API_URL = 'http://127.0.0.1:52849';

let currentTab = null;
let isConnected = false;

// DOM Elements
const statusEl = document.getElementById('status');
const statusTextEl = document.getElementById('status-text');
const pageTitleEl = document.getElementById('page-title');
const pageUrlEl = document.getElementById('page-url');
const saveBtn = document.getElementById('save-btn');
const saveBtnText = document.getElementById('save-btn-text');
const queueCountEl = document.getElementById('queue-count');
const messageEl = document.getElementById('message');
const copiesInput = document.getElementById('copies');
const colorInput = document.getElementById('color');
const duplexInput = document.getElementById('duplex');

// Initialize popup
async function init() {
  // Get current tab info
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentTab = tab;
  
  pageTitleEl.textContent = tab.title || 'Untitled';
  pageUrlEl.textContent = tab.url || '';
  
  // Check connection to desktop app
  await checkConnection();
  
  // Load queue count
  await loadQueueCount();
}

// Check connection to desktop app
async function checkConnection() {
  try {
    const response = await fetch(`${API_URL}/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (response.ok) {
      isConnected = true;
      statusEl.className = 'status connected';
      statusTextEl.textContent = 'Connected to Print Later';
      saveBtn.disabled = false;
    } else {
      throw new Error('Not connected');
    }
  } catch (error) {
    isConnected = false;
    statusEl.className = 'status disconnected';
    statusTextEl.textContent = 'Desktop app not running';
    saveBtn.disabled = true;
  }
}

// Load queue count
async function loadQueueCount() {
  try {
    const response = await fetch(`${API_URL}/api/pending-count`);
    const data = await response.json();
    
    if (data.success) {
      queueCountEl.textContent = data.data.count;
    }
  } catch (error) {
    queueCountEl.textContent = '-';
  }
}

// Show message
function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
  
  setTimeout(() => {
    messageEl.className = 'message hidden';
  }, 3000);
}

// Get page content
async function getPageContent() {
  try {
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: currentTab.id },
      func: () => {
        // Get the main content of the page
        const content = document.documentElement.outerHTML;
        return content;
      },
    });
    
    return result.result;
  } catch (error) {
    console.error('Failed to get page content:', error);
    // Return basic content if we can't access the page
    return `<!DOCTYPE html><html><head><title>${currentTab.title}</title></head><body><h1>${currentTab.title}</h1><p>Content could not be captured. <a href="${currentTab.url}">Open original page</a></p></body></html>`;
  }
}

// Save page to queue
async function savePage() {
  if (!isConnected || !currentTab) return;
  
  saveBtn.disabled = true;
  saveBtnText.textContent = 'Saving...';
  
  try {
    const content = await getPageContent();
    
    const response = await fetch(`${API_URL}/api/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: currentTab.title || 'Untitled',
        url: currentTab.url,
        content: content,
        copies: parseInt(copiesInput.value) || 1,
        color: colorInput.checked,
        duplex: duplexInput.checked,
        tags: [],
      }),
    });
    
    const data = await response.json();
    
    if (data.success) {
      showMessage('Page saved to print queue!', 'success');
      await loadQueueCount();
    } else {
      throw new Error(data.error || 'Failed to save');
    }
  } catch (error) {
    console.error('Failed to save page:', error);
    showMessage('Failed to save page', 'error');
  } finally {
    saveBtn.disabled = false;
    saveBtnText.textContent = 'Save to Print Queue';
  }
}

// Event listeners
saveBtn.addEventListener('click', savePage);

// Initialize
init();
