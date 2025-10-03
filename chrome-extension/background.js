/**
 * Background service worker for Chrome extension
 * Handles communication between content script and native messaging host
 */

console.log('🔧 VIP Alert Background Service Worker Started');

const NATIVE_HOST_NAME = 'com.smsmonitor.alert';

// Handle messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'VIP_MESSAGE') {
    console.log('📨 Received VIP message from content script:', message);
    console.log('🚨 TRIGGERING LOUD ALERT for:', message.contact);
    
    // First, try to unmute system volume via native host
    unmuteSystemVolume();
    
    // Play loud alert sound directly in the extension
    playLoudAlert(message);
    
    // Also show browser notification
    showBrowserNotification(message);
    
    sendResponse({ success: true });
    return true;
  }
});

// Unmute system volume via native host
function unmuteSystemVolume() {
  console.log('🔊 Attempting to unmute system volume...');
  
  chrome.runtime.sendNativeMessage(
    NATIVE_HOST_NAME,
    {
      type: 'unmute_volume',
      volume: 100
    },
    (response) => {
      if (chrome.runtime.lastError) {
        console.log('⚠️ Could not unmute via native host (this is optional):', chrome.runtime.lastError.message);
      } else {
        console.log('✅ System volume unmuted:', response);
      }
    }
  );
}

// Play loud alert sound using offscreen document
async function playLoudAlert(message) {
  console.log('🔊 Creating offscreen document to play sound...');
  
  try {
    // Check if offscreen document already exists
    const existingContexts = await chrome.runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT']
    });
    
    if (existingContexts.length === 0) {
      // Create offscreen document
      await chrome.offscreen.createDocument({
        url: 'offscreen.html',
        reasons: ['AUDIO_PLAYBACK'],
        justification: 'Playing VIP alert sound'
      });
      console.log('✅ Offscreen document created');
    }
    
    // Send message to offscreen document to play sound
    chrome.runtime.sendMessage({
      type: 'PLAY_ALERT',
      contact: message.contact,
      repeat: 3
    });
    
    console.log('✅ Sound play command sent');
  } catch (e) {
    console.error('❌ Error with offscreen document:', e);
  }
}

// Fallback: Show browser notification if native messaging fails
function showBrowserNotification(message) {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icon128.png',
    title: `VIP Message from ${message.sender}`,
    message: message.preview || 'New message',
    priority: 2,
    requireInteraction: true
  });
}

// Extension installed/updated
chrome.runtime.onInstalled.addListener((details) => {
  console.log('Extension installed/updated:', details.reason);
  
  if (details.reason === 'install') {
    console.log('🎉 First time installation!');
    // Could open a welcome page here
  }
});

console.log('✅ Background service worker ready');

