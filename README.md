# Mac SMS VIP Alert System 🚨

Never miss important messages! Get **LOUD** alerts on your Mac when specific VIP contacts (Mom, Dad, emergency contacts, etc.) send you messages via Google Messages Web.

Perfect for when you need to be notified about messages from specific people even when you're away from your phone or have notifications muted.

> **Use Case:** You work on your Mac with notifications muted, but you need to be instantly alerted when specific important people message you. This extension solves that problem!

## ✅ Features

- 🎯 **Smart VIP Detection** - Only alerts for contacts you specify
- 🔊 **LOUD Alerts** - Plays alert sound 3 times at max volume
- 📬 **Browser Notifications** - Visual notification too
- 🔍 **Efficient Monitoring** - Uses DOM mutation observer (no polling!)
- ⚡ **Fast** - Detects messages instantly as they arrive
- 🔒 **Private** - Everything runs locally, no data sent anywhere
- *(Optional)* 🔊 **Auto-unmute** - Automatically unmutes system volume

## Requirements

- macOS (tested on macOS 15+)
- Google Chrome
- Google Messages Web account
- *(Optional)* Python 3 (for auto-unmute feature)

## 🚀 Quick Start (5 minutes)

### 1. Clone & Run Installer

```bash
git clone https://github.com/josiahbryan/personal-mac-sms-helper.git
cd personal-mac-sms-helper
./install_extension.sh
```

The installer will:
- ✅ Create `config.json` from example (if needed)
- ✅ Set up icons
- ✅ Configure native messaging (if Python is installed)

**Note:** Audio alerts only play if you leave the audio unmuted. The installer prints optional steps to enable auto-unmute (requires updating one config file with your extension ID).

### 2. Configure VIP Contacts

```bash
nano config.json  # Edit your VIP contact names
```

### 3. Load Extension in Chrome

1. Open Chrome → `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `chrome-extension` folder
5. Done! 🎉

### 4. Test

Send yourself a message from a VIP contact and hear the LOUD alert!

---

## Detailed Setup

### 1. Install the Chrome Extension

```bash
./install_extension.sh
```

Follow the on-screen instructions.

### 2. Load Extension in Chrome

1. Open Chrome
2. Go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select: `/Users/josiahbryan/devel/personal-mac-sms-helper/chrome-extension`

### 3. Configure VIP Contacts

Edit the config file created by the installer:

```json
{
  "vip_contacts": ["Dad", "Mom", "Wife", "Boss"],
  ...
}
```

**Important:** Use the exact names or phone numbers as they show up in Google Messages!

Then **reload the extension** in `chrome://extensions/`.

### 4. Test It!

1. Open Google Messages Web in Chrome
2. Send yourself a message from a VIP contact  
3. **Hear the LOUD alert!** 🚨

## How It Works

```
Google Messages Page → Content Script → Background Script → Offscreen Document → 🔊 LOUD SOUND!
```

1. **Content script** monitors Google Messages DOM for new unread messages
2. **Checks** if sender matches VIP list
3. **Background script** creates offscreen document
4. **Offscreen document** plays alert sound 3 times at max volume

## Optional: System Volume Unmuting

If you want the system to automatically unmute when a VIP message arrives:

1. Update the native host manifest with your extension ID:
   ```bash
   nano "$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts/com.smsmonitor.alert.json"
   ```
2. Replace `EXTENSION_ID_PLACEHOLDER` with your actual extension ID from `chrome://extensions/`
3. Completely quit and restart Chrome (Cmd+Q)

If native messaging works, you'll see `✅ System volume unmuted` in the background console. If not, you'll see a warning (but sounds will still play if volume is already on).

## Configuration

Edit `config.json`:

```json
{
  "vip_contacts": ["Dad", "Mom", "Wife", "Boss"],
  "alert_sound": "/System/Library/Sounds/Glass.aiff",
  "alert_volume": 100,
  "alert_repeat": 3
}
```

After editing, reload the extension in `chrome://extensions/`.

## Troubleshooting

### No sound playing?

1. Check Chrome volume isn't muted (click the speaker icon in Chrome toolbar)
2. Check system volume
3. Open background console: `chrome://extensions/` → "Google Messages VIP Alert" → "Inspect views: service worker"
4. Look for errors

### Extension not detecting messages?

1. Make sure extension is loaded and enabled
2. Open DevTools on Google Messages page (F12)
3. Check console for: `✅ Content script initialized, monitoring for: [...]`
4. Send a test message and watch for VIP detection logs

### Contact not triggering alert?

The extension matches contact names as they appear in Google Messages. Check the exact format:

1. Enable debug logging in content script
2. Look at the `Sender: "..."` lines in the console
3. Update your VIP contact name in `config.json` to match exactly

## Files

- `chrome-extension/` - The working Chrome extension
- `config.json` - VIP contacts configuration
- `native_host.py` - *(Optional)* Native messaging host for volume control
- `install_extension.sh` - Setup script
- `CHROME_EXTENSION_SETUP.md` - Detailed setup guide

## Tips

- **Keep Google Messages Web open** in a pinned tab for notifications to work
- The extension only monitors **unread messages**, so it won't spam you
- There's a 5-second cooldown between alerts from the same contact
- You can change the alert sound by replacing `chrome-extension/alert.wav`

## Privacy

This extension:
- ✅ Only monitors Google Messages Web (nothing else)
- ✅ Only checks sender names for VIP matching
- ✅ Doesn't send any data anywhere
- ✅ Works entirely locally on your Mac

## FAQ

**Q: Can I use different sounds?**  
A: Yes! Replace `chrome-extension/alert.wav` with any .wav file, then reload the extension.

**Q: How do I find the exact contact name?**  
A: Open DevTools console on Google Messages, send a test message, and look for `Sender: "..."` in the logs.

**Q: Can I use phone numbers instead of names?**  
A: Yes! Add the number to `vip_contacts` like `"1345"` or `"555-1234"`.

**Q: Will this drain my battery?**  
A: No! The mutation observer is very efficient and only triggers when the DOM changes.

**Q: What if Google Messages updates their page?**  
A: The extension might need updates. Check for issues or submit a PR!

**Q: Can I use this with other messaging apps?**  
A: Not currently, but you could fork it and modify the content script for other web apps.

## Contributing

Pull requests welcome! If Google Messages changes their DOM structure and breaks the extension, please file an issue with the new HTML structure.

## License

MIT License - see LICENSE file

## Acknowledgments

Built to solve a real problem: making sure you never miss messages from the people who matter most! 💙

Enjoy your loud VIP alerts! 🚨
