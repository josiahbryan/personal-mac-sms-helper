# Chrome Extension Setup Guide

This is the **working solution** for macOS 15+ that actually detects Google Messages notifications!

## Quick Install

```bash
./install_extension.sh
```

Then follow the on-screen instructions.

## Detailed Steps

### 1. Run the installer

```bash
./install_extension.sh
```

This sets up the native messaging host (the Mac script that plays loud alerts).

### 2. Load the extension in Chrome

1. Open Chrome
2. Go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select the folder: `/Users/josiahbryan/devel/personal-mac-sms-helper/chrome-extension`

### 3. Get the Extension ID

After loading, you'll see something like:

```
Google Messages VIP Alert
ID: abcdefghijklmnopqrstuvwxyz
```

**Copy that ID!**

### 4. Update the native host configuration

```bash
nano "$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts/com.smsmonitor.alert.json"
```

Find this line:
```json
"chrome-extension://EXTENSION_ID_PLACEHOLDER/"
```

Replace `EXTENSION_ID_PLACEHOLDER` with your actual extension ID from step 3.

Save and close (Ctrl+O, Enter, Ctrl+X).

### 5. Restart Chrome

Completely quit and reopen Chrome.

### 6. Test it!

1. Open Google Messages Web: https://messages.google.com/web
2. Open Chrome DevTools on that page (Right-click → Inspect)
3. Go to the **Console** tab
4. You should see: `✅ Content script initialized, monitoring for: ["Dad", "Mom", "Amanda", "Shawn", "1345"]`
5. Send yourself a message from one of those contacts
6. **You should hear a LOUD alert!**

## Troubleshooting

### Check if content script is running

1. Open Google Messages in Chrome
2. Open DevTools (F12)
3. Go to Console tab
4. Look for messages like: `🚀 Google Messages VIP Alert - Content Script Loaded`

### Check native messaging connection

1. Send a test message from a VIP
2. Check the log file:
   ```bash
   cat native_host.log
   ```
3. You should see entries like: `🚨 ALERT! VIP message from: Dad`

### Common Issues

**"Native host has exited"**
- Make sure `native_host.py` is executable: `chmod +x native_host.py`
- Check the path in the manifest is correct
- Make sure the extension ID in the manifest matches your actual extension ID

**No alert plays**
- Check `native_host.log` to see if messages are received
- Test sound manually: `afplay /System/Library/Sounds/Glass.aiff`
- Check config.json has correct VIP names

**Content script not detecting messages**
- Open DevTools console on Google Messages page
- Check for errors
- Google Messages page structure may have changed - file an issue!

## Updating VIP Contacts

Edit `config.json`:

```json
{
  "vip_contacts": ["Dad", "Mom", "Your Boss", "Wife"],
  ...
}
```

Then reload the extension in `chrome://extensions/` (click the refresh icon).

## How It Works

1. **Content Script** (`content.js`) runs on Google Messages page
2. Monitors the page for new unread messages
3. Checks if sender matches your VIP list
4. Sends alert to **Background Script** (`background.js`)
5. Background script sends message to **Native Host** (`native_host.py`)
6. Native host maxes volume and plays loud sound

This bypasses all macOS system log limitations!

