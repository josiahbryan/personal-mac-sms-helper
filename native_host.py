#!/usr/bin/env python3
"""
Native Messaging Host for Chrome Extension
Receives messages from Chrome extension and triggers Mac alerts
"""

import sys
import json
import struct
import subprocess
import time
from pathlib import Path

# Load config
CONFIG_FILE = Path(__file__).parent / "config.json"

def load_config():
    """Load configuration"""
    if CONFIG_FILE.exists():
        with open(CONFIG_FILE, 'r') as f:
            return json.load(f)
    return {
        "alert_sound": "/System/Library/Sounds/Glass.aiff",
        "alert_volume": 100,
        "alert_repeat": 3
    }

def log_message(message):
    """Log to file for debugging"""
    log_file = Path(__file__).parent / "native_host.log"
    with open(log_file, 'a') as f:
        timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
        f.write(f"[{timestamp}] {message}\n")

def set_volume(volume):
    """Set system volume"""
    try:
        subprocess.run([
            "osascript", "-e", f"set volume output volume {volume}"
        ], check=True, capture_output=True)
    except Exception as e:
        log_message(f"Error setting volume: {e}")

def play_alert(contact_name, config):
    """Play loud alert sound"""
    log_message(f"🚨 ALERT! VIP message from: {contact_name}")
    
    # Set volume to maximum
    set_volume(config.get("alert_volume", 100))
    
    # Play sound multiple times
    sound_file = config.get("alert_sound", "/System/Library/Sounds/Glass.aiff")
    repeat = config.get("alert_repeat", 3)
    
    for i in range(repeat):
        try:
            subprocess.Popen(["afplay", sound_file])
            time.sleep(0.5)
        except Exception as e:
            log_message(f"Error playing sound: {e}")

def send_message(message):
    """Send a message back to Chrome extension"""
    encoded_content = json.dumps(message).encode('utf-8')
    encoded_length = struct.pack('@I', len(encoded_content))
    sys.stdout.buffer.write(encoded_length)
    sys.stdout.buffer.write(encoded_content)
    sys.stdout.buffer.flush()

def read_message():
    """Read a message from Chrome extension"""
    # Read the message length (first 4 bytes)
    text_length_bytes = sys.stdin.buffer.read(4)
    
    if len(text_length_bytes) == 0:
        sys.exit(0)
    
    # Unpack message length as 4 byte integer
    text_length = struct.unpack('@I', text_length_bytes)[0]
    
    # Read the message
    text = sys.stdin.buffer.read(text_length).decode('utf-8')
    
    return json.loads(text)

def main():
    """Main loop - listen for messages from Chrome"""
    config = load_config()
    log_message("Native host started")
    
    try:
        while True:
            message = read_message()
            log_message(f"Received message: {message}")
            
            if message.get('type') == 'vip_alert':
                contact = message.get('contact')
                sender = message.get('sender')
                preview = message.get('preview', '')
                
                # Play the alert
                play_alert(contact, config)
                
                # Send response back
                send_message({
                    'success': True,
                    'message': f'Alert triggered for {contact}'
                })
            elif message.get('type') == 'unmute_volume':
                volume = message.get('volume', 100)
                log_message(f"Unmuting system volume to {volume}%")
                set_volume(volume)
                
                # Send response back
                send_message({
                    'success': True,
                    'message': f'Volume set to {volume}%'
                })
            else:
                send_message({
                    'success': False,
                    'error': 'Unknown message type'
                })
                
    except Exception as e:
        log_message(f"Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()

