// Content script for Print Later extension
// This script runs on all pages and can capture page content

// Listen for messages from popup or background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_PAGE_CONTENT') {
    const content = document.documentElement.outerHTML;
    sendResponse({ content });
  }
  
  if (message.type === 'GET_PAGE_INFO') {
    sendResponse({
      title: document.title,
      url: window.location.href,
    });
  }
  
  return true;
});
