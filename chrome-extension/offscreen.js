/**
 * Offscreen document for playing audio
 * Service workers can't play audio, so we use this offscreen document
 */

console.log('🎵 Offscreen audio player ready');

const audio = document.getElementById('alertSound');

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'PLAY_ALERT') {
    console.log('🚨 Playing VIP alert for:', message.contact);
    
    const repeat = message.repeat || 3;
    let count = 0;
    
    function playSound() {
      if (count >= repeat) {
        console.log('✅ Alert complete');
        sendResponse({ success: true });
        return;
      }
      
      count++;
      console.log(`🔊 Playing sound ${count}/${repeat}...`);
      
      // Clone and play the audio (allows overlapping sounds)
      const audioClone = audio.cloneNode();
      audioClone.volume = 1.0;
      audioClone.play().then(() => {
        console.log(`✅ Sound ${count} playing`);
      }).catch(e => {
        console.error('❌ Error playing sound:', e);
      });
      
      // Play next sound after delay
      if (count < repeat) {
        setTimeout(playSound, 600);
      }
    }
    
    playSound();
    return true; // Keep channel open for async response
  }
});

console.log('✅ Offscreen audio player initialized');

