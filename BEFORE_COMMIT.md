# Before You Commit Checklist

Quick checklist before pushing to GitHub:

## ✅ Files to Update

- [ ] **README.md** - Update the clone URL with your actual GitHub username/repo:
  ```bash
  git clone https://github.com/YOUR_USERNAME/personal-mac-sms-helper.git
  ```

- [ ] **LICENSE** - Update year and name if needed (currently set to 2025, Josiah Bryan)

## ✅ Files to Add to Git

```bash
git add .gitignore
git add LICENSE
git add CONTRIBUTING.md
git add config.example.json
git add README.md
git add chrome-extension/
git add native_host.py
git add install_extension.sh
git add CHROME_EXTENSION_SETUP.md
```

## ✅ Files That Should NOT Be Committed

These are already in `.gitignore`:

- `config.json` (your personal VIP list)
- `*.log` files
- `.DS_Store`

## ✅ Optional: Add Screenshots

Consider adding screenshots to make the README more attractive:

1. Screenshot of extension working
2. Screenshot of VIP detection in console
3. Screenshot of Google Messages with alert

Save to `screenshots/` folder and reference in README.

## Ready to Commit!

```bash
git add .
git commit -m "Initial commit: Mac SMS VIP Alert System"
git push origin main
```

Then delete this file:
```bash
rm BEFORE_COMMIT.md
git add BEFORE_COMMIT.md
git commit -m "Remove checklist"
git push
```

