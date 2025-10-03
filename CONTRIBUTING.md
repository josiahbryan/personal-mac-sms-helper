# Contributing

Thanks for your interest in improving the Mac SMS VIP Alert System!

## Reporting Issues

If the extension stops working (e.g., after Google Messages updates):

1. Open Chrome DevTools on Google Messages (F12)
2. Copy the HTML structure of a conversation list item
3. [File an issue](../../issues) with:
   - What broke
   - Error messages from console
   - HTML structure (helps us fix the selectors)

## Pull Requests

We welcome PRs for:

- Bug fixes (especially DOM selector updates)
- New features
- Documentation improvements
- Sound/alert customization options

### Development Setup

1. Fork the repo
2. Clone your fork
3. Make changes
4. Test thoroughly in Chrome
5. Submit PR with description of changes

### Testing Changes

After modifying the extension:

1. Go to `chrome://extensions/`
2. Click reload icon on the extension
3. Open DevTools on Google Messages page
4. Send test message from VIP
5. Verify alert plays and console shows no errors

## Code Style

- Use clear, descriptive variable names
- Add console.log statements for debugging
- Comment complex logic
- Keep it simple!

## Questions?

Open an issue or reach out!

