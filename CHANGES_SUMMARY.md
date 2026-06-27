# Changes Summary: Fixed Content Script Loading

## Problem
The extension was trying to dynamically preload CSS/JS with incorrect paths:
```
Unable to preload CSS for /assets/AnnotationApp-Q4c5YWYu.css
GET https://meet.google.com/assets/... net::ERR_ABORTED 404
```

This happened because:
1. AnnotationApp was dynamically imported: `await import('../components/AnnotationApp')`
2. Vite's preload function tried to load dependencies with paths like `/assets/...`
3. In the page context, `/assets/...` resolved to `https://meet.google.com/assets/...` (wrong domain)

## Solution

### 1. Changed Dynamic Import to Static Import
**Before:**
```typescript
const { AnnotationApp } = await import('../components/AnnotationApp')
```

**After:**
```typescript
import { AnnotationApp } from '../components/AnnotationApp'
```

**Why:** Vite now bundles everything into a single chunk instead of creating dynamic preload dependencies.

### 2. Moved CSS Imports to ui-injector.ts
**Before:**
```typescript
// In AnnotationApp.tsx
import '@styles/globals.css'
```

**After:**
```typescript
// In ui-injector.ts
import '@styles/variables.css'
import '@styles/reset.css'
```

**Why:** CSS is now loaded at the module level, avoiding dynamic preloading issues.

### 3. Converted manifest.json to manifest.ts
**Before:**
```json
// manifest.json (static JSON)
{
  "content_scripts": [{
    "js": ["src/content/content.ts"],
    "run_at": "document_idle"
  }]
}
```

**After:**
```typescript
// src/manifest.ts (TypeScript with defineManifest)
export default defineManifest({
  content_scripts: [{
    js: ['src/content/content.ts'],
    run_at: 'document_idle',
  }],
  // ... more explicit configuration
})
```

**Benefits:**
- Better IDE support and type checking
- More explicit resource declarations
- Similar to reprod project structure
- Easier to maintain

### 4. Updated web_accessible_resources
**Before:**
```json
"web_accessible_resources": [
  {
    "resources": ["assets/*", "src/*"],
    "matches": ["https://meet.google.com/*"]
  }
]
```

**After:**
```json
"web_accessible_resources": [
  {
    "resources": [
      "icons/icon16.png",
      "icons/icon48.png",
      "icons/icon128.png",
      "assets/logger-BVScIIXd.js",
      "assets/jsx-runtime-CYTrEAta.js",
      "assets/content.ts-DQXQRexv.js"
    ],
    "matches": ["https://meet.google.com/*"]
  }
]
```

**Why:** Explicit resource lists are more secure and better for caching.

## How It Works Now

```
User opens Google Meet
         ↓
Browser loads manifest and finds content_scripts entry
         ↓
Browser injects loader JS: assets/content.ts-loader-*.js
Browser injects CSS: assets/content-*.css
         ↓
Loader uses chrome.runtime.getURL() to load main bundle
         ↓
Main bundle (content.ts-*.js) is imported with React, Zustand, etc.
         ↓
AnnotationApp component mounts to the page
         ↓
CSS variables and styles apply
         ↓
Annotation UI is visible
```

## Permissions

### Current Permissions
```json
"permissions": ["tabs", "storage", "scripting"],
"host_permissions": ["https://meet.google.com/*"]
```

### What Each Permission Does

| Permission | Used For | Required? |
|-----------|----------|-----------|
| `tabs` | Get current tab info | Yes (background script needs this) |
| `storage` | Save session data, user settings | Yes (to persist across page loads) |
| `scripting` | Programmatically inject scripts | No* (using declarative manifest) |
| `host_permissions: meet.google.com` | Access Meet domain | Yes (required for all operations) |

*We use declarative content scripts in the manifest, so `scripting` isn't strictly necessary.

## Test Checklist

- [ ] Run `npm run build` - should complete without errors
- [ ] Check `dist/manifest.json` - should have correct `content_scripts` and `web_accessible_resources`
- [ ] Reload extension in `chrome://extensions/`
- [ ] Open Google Meet
- [ ] Open DevTools (F12) → Console
  - [ ] NO "Unable to preload CSS" errors
  - [ ] NO 404 errors for assets
  - [ ] Should see "[MeetAnnotator] Meet Annotator initialized for meeting xxx"
- [ ] Annotation toolbar should appear in top-right of Meet tab
- [ ] Should be able to draw/annotate on the meet video

## Files Changed

```
src/
  ├── manifest.ts                    [NEW] TypeScript manifest
  ├── content/
  │   ├── content.ts                 [MODIFIED] Static import instead of dynamic
  │   └── ui-injector.ts             [MODIFIED] CSS imports moved here
  └── components/
      └── AnnotationApp.tsx          [MODIFIED] Removed CSS import

vite.config.ts                        [MODIFIED] Import manifest.ts instead of manifest.json
package.json                          [MODIFIED] (no changes, all working)

manifest.json                         [DELETED] Moved to src/manifest.ts
```

## Next Steps

If you need to modify the manifest:

1. Edit `src/manifest.ts`
2. Run `npm run build`
3. Reload the extension in `chrome://extensions/`
4. Test on Google Meet

DO NOT edit `dist/manifest.json` directly - it's generated from `src/manifest.ts`.
