/**
 * Content script that monitors Google Messages Web for new messages
 * Runs directly on messages.google.com page
 */

console.log('🚀 Google Messages VIP Alert - Content Script Loaded');

// Track processed conversations to avoid duplicates
const processedConversations = new Set();

// Configuration - will be synced from background
let vipContacts = ["Dad", "Mom", "Amanda", "Shawn", "1345"];

// Function to check if a name matches any VIP contact
function isVIPContact(name) {
  if (!name) return null;
  
  const nameLower = name.toLowerCase();
  for (const contact of vipContacts) {
    if (nameLower.includes(contact.toLowerCase())) {
      return contact;
    }
  }
  return null;
}

// Function to get the sender name from a conversation element
function getSenderName(element) {
  // Try to find the name in various possible locations
  const nameElement = element.querySelector('[data-e2e-conversation-name]') ||
                      element.querySelector('.aMEDl') ||
                      element.querySelector('h3') ||
                      element.querySelector('[role="heading"]');
  
  return nameElement ? nameElement.textContent.trim() : null;
}

// Function to get the message preview
function getMessagePreview(element) {
  const previewElement = element.querySelector('[data-e2e-conversation-snippet]') ||
                         element.querySelector('.Xu46Y') ||
                         element.querySelector('.snippet');
  
  return previewElement ? previewElement.textContent.trim() : null;
}

// Function to check if a conversation is unread
function isUnread(element) {
  // Check for unread indicators
  // First check the data attribute on the link element itself
  const linkElement = element.querySelector('[data-e2e-is-unread]');
  if (linkElement && linkElement.getAttribute('data-e2e-is-unread') === 'true') {
    return true;
  }
  
  // Fallback checks
  return element.querySelector('[data-e2e-unread-indicator]') ||
         element.classList.contains('unread') ||
         element.querySelector('.VfPpkd-t08AT-Bz112c-Bd00G'); // Material UI unread dot
}

// Monitor for new messages
function checkForNewMessages() {
  console.log('🔍 Checking for new messages...');
  
  // Find all conversation elements
  const conversations = document.querySelectorAll('[data-e2e-conversation-list-item], mws-conversation-list-item, [role="listitem"]');
  
  console.log(`Found ${conversations.length} conversation elements`);
  
  conversations.forEach((conv, index) => {
    // Only process unread conversations
    const unread = isUnread(conv);
    if (!unread) {
      console.log(`  [${index}] Skipping - not unread`);
      return;
    }
    
    const senderName = getSenderName(conv);
    console.log(`  [${index}] Sender: "${senderName}"`);
    
    if (!senderName) {
      console.log(`  [${index}] ERROR: Could not extract sender name`);
      return;
    }
    
    // Create unique ID for this conversation
    const conversationId = `${senderName}-${Date.now()}`;
    
    // Check if we've already processed a message from this sender recently (within 5 seconds)
    const recentKey = Array.from(processedConversations).find(key => 
      key.startsWith(senderName) && 
      (Date.now() - parseInt(key.split('-')[1])) < 5000
    );
    
    if (recentKey) {
      console.log(`  [${index}] Skipping - already processed recently`);
      return;
    }
    
    // Check if sender is a VIP
    const vipContact = isVIPContact(senderName);
    console.log(`  [${index}] VIP check: ${vipContact ? `YES (${vipContact})` : 'NO'}`);
    
    if (vipContact) {
      const messagePreview = getMessagePreview(conv);
      
      console.log(`🚨 VIP Message detected from: ${senderName}`);
      console.log(`   Preview: ${messagePreview}`);
      
      // Mark as processed
      processedConversations.add(conversationId);
      
      // Clean up old entries (keep only last 50)
      if (processedConversations.size > 50) {
        const entries = Array.from(processedConversations);
        entries.slice(0, 10).forEach(entry => processedConversations.delete(entry));
      }
      
      // Send to background script
      chrome.runtime.sendMessage({
        type: 'VIP_MESSAGE',
        contact: vipContact,
        sender: senderName,
        preview: messagePreview,
        timestamp: Date.now()
      }, (response) => {
        if (chrome.runtime.lastError) {
          console.error('Error sending message:', chrome.runtime.lastError);
        } else {
          console.log('Message sent to background script:', response);
        }
      });
    }
  });
}

// Alternative method: Monitor for DOM changes
const observer = new MutationObserver((mutations) => {
  // Debounce the check
  clearTimeout(window.checkTimeout);
  window.checkTimeout = setTimeout(checkForNewMessages, 500);
});

// Start observing when page is ready
function startMonitoring() {
  console.log('👀 Starting to monitor for VIP messages...');
  
  // Find the conversation list container
  const container = document.querySelector('[data-e2e-conversation-list]') ||
                    document.querySelector('mws-conversation-list') ||
                    document.querySelector('[role="list"]') ||
                    document.body;
  
  if (container) {
    observer.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'data-e2e-is-unread', 'data-e2e-unread-indicator']
    });
    console.log('✅ Observer attached to conversation list - monitoring for changes only');
  }
  
  // Initial check (no more polling - just rely on observer)
  checkForNewMessages();
}

// Wait for page to be fully loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startMonitoring);
} else {
  startMonitoring();
}

// Listen for VIP list updates from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'UPDATE_VIP_LIST') {
    vipContacts = message.vipContacts;
    console.log('✅ VIP contacts updated:', vipContacts);
    sendResponse({ success: true });
  }
});

console.log('✅ Content script initialized, monitoring for:', vipContacts);

