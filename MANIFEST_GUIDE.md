# Chrome Extension Manifest Guide for Meet Annotator

## Overview

This document explains how the extension's manifest is structured and how it loads content scripts and assets into Google Meet tabs.

## Manifest Structure

### 1. **Content Scripts** - How Code Gets Injected

```json
"content_scripts": [
  {
    "matches": ["https://meet.google.com/*"],
    "js": ["assets/content.ts-loader-DoxwY1xL.js"],
    "run_at": "document_idle",
    "css": ["assets/content-DWsgZkj3.css"]
  }
]
```

**What happens:**
1. When you open a Google Meet tab, the browser matches the URL against `matches` pattern
2. The **CSS** is injected first (before the JS runs)
3. The **JS loader** is then executed (after DOM is idle)
4. The loader file uses `chrome.runtime.getURL()` to load the main content script:

```javascript
// Loader (content.ts-loader-DoxwY1xL.js)
const { onExecute } = await import(
  chrome.runtime.getURL("assets/content.ts-DQXQRexv.js")
);
```

**Key points:**
- `chrome.runtime.getURL()` is required to resolve extension URLs from within a page context
- CSS is applied to the page's DOM directly (not sandboxed)
- JavaScript runs in the content script context (isolated from page JavaScript, but can access DOM)

### 2. **Web Accessible Resources** - What Can Be Loaded

```json
"web_accessible_resources": [
  {
    "matches": ["https://meet.google.com/*"],
    "resources": [
      "icons/icon16.png",
      "icons/icon48.png", 
      "icons/icon128.png",
      "assets/logger-BVScIIXd.js",
      "assets/jsx-runtime-CYTrEAta.js",
      "assets/content.ts-DQXQRexv.js"
    ],
    "use_dynamic_url": false
  }
]
```

**What this does:**
- Declares which extension files can be accessed from within the page context
- Without this, `chrome.runtime.getURL()` returns a URL that the page can't load
- `use_dynamic_url: false` means the URL doesn't change between runs (better for caching)

**Rules:**
- Only list files that are explicitly loaded dynamically
- Static assets bundled into the JS don't need to be listed
- Broad wildcards like `"assets/*"` work but are less explicit than specific files

### 3. **Permissions** - What the Extension Can Do

```json
"permissions": [
  "tabs",        // Get current tab information
  "storage",     // Save/read extension data (LocalStorage, IndexedDB)
  "scripting"    // Execute content scripts
],
"host_permissions": [
  "https://meet.google.com/*"  // Access only Meet domain
]
```

**Explanation:**
- **tabs**: Used by background scripts to get current tab info, receive tab messages
- **storage**: Used to persist user settings, session state across page loads
- **scripting**: Used to programmatically inject scripts (we use declarative injection in manifest, so this is minimal)
- **host_permissions**: Must be specified for each domain the extension accesses

**Why not "webRequest"?**
- Removed: WebRequest was deprecated in Manifest v3
- Replacement: Use the [Declarative Net Request API](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest/) if needed

## Comparison: gmeet vs reprod

| Aspect | gmeet | reprod |
|--------|-------|--------|
| **Manifest Format** | TypeScript (`manifest.ts`) | TypeScript (`manifest.ts`) |
| **Content Script JS** | Single loader that loads main bundle | Single loader that loads main bundle |
| **CSS Handling** | Declared in manifest by Vite | Declared in manifest by Vite |
| **Permissions** | Minimal: tabs, storage, scripting | Extended: includes tabCapture, alarms, offscreen |
| **Web Accessible Resources** | Explicit files (better) | Explicit files (better) |
| **Use Case** | Lightweight UI injection | Full-featured recording with offscreen documents |

## How CSS Gets Applied

1. **Manifest declares CSS:**
   ```json
   "css": ["assets/content-DWsgZkj3.css"]
   ```

2. **Browser injects CSS before JS runs**

3. **CSS variables and reset styles are applied:**
   ```css
   :root {
     --ma-color-primary: #1a73e8;
     --ma-color-surface: rgba(255, 255, 255, 0.95);
     /* ... more variables ... */
   }
   ```

4. **Component styles (ToolButton, StatusIndicator, etc.) reference these variables**

## How JavaScript Gets Loaded

```
User opens Google Meet
    ↓
Browser matches URL against content_scripts.matches
    ↓
Browser injects content.ts-loader-DoxwY1xL.js
    ↓
Loader calls: chrome.runtime.getURL("assets/content.ts-DQXQRexv.js")
    ↓
Loader dynamically imports the main content script
    ↓
Main script initializes:
  - Waits for Meet UI to load
  - Sets up WebSocket session
  - Mounts React App to DOM
    ↓
Annotation UI is visible
```

## Security Considerations

### Content Script Isolation
- Content scripts run in an **isolated world** on the page
- They can access the DOM but NOT directly interact with page's JavaScript
- This prevents malicious page scripts from accessing extension APIs

### Host Permissions
- `host_permissions` must be explicitly granted for each domain
- This appears in the install prompt, giving users transparency
- We only request `https://meet.google.com/*` because that's all we need

### CSP (Content Security Policy)
Not implemented in current manifest, but best practice:

```json
"content_security_policy": {
  "extension_pages": "script-src 'self'; object-src 'self'"
}
```

This prevents inline scripts and only allows scripts from the extension package.

## Debugging

### Check what's loaded:
```javascript
// In DevTools console on Meet tab:
chrome.runtime.getURL("assets/content.ts-DQXQRexv.js")
// Output: chrome-extension://abcd1234/assets/content.ts-DQXQRexv.js
```

### Check permissions:
```javascript
// In extension's background service worker:
chrome.permissions.getAll((perms) => console.log(perms))
```

### Monitor content script errors:
- Open DevTools on Google Meet tab
- Errors from content script appear in Console
- Background script errors appear in `chrome://extensions/` details

## Common Issues & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| CSS not loading | File not in `web_accessible_resources` | List in manifest or use wildcard |
| JS file 404 | `chrome.runtime.getURL()` returns wrong path | Ensure file is in `web_accessible_resources` |
| Styles not applying | CSS loaded but variables undefined | Import `variables.css` before component CSS |
| Content script not running | Wrong `matches` pattern | Check URL pattern in manifest |

## Modification Checklist

When updating the manifest:

- [ ] Edit `src/manifest.ts` (NOT `dist/manifest.json`)
- [ ] Rebuild: `npm run build`
- [ ] Verify `dist/manifest.json` was updated correctly
- [ ] Update `chrome://extensions/` (reload button)
- [ ] Test on Google Meet
- [ ] Check DevTools for errors
