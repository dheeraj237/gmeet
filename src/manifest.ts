import { defineManifest } from '@crxjs/vite-plugin'
import packageData from '../package.json'

export default defineManifest({
  manifest_version: 3,
  name: `${packageData.name}`,
  version: packageData.version,
  description: packageData.description || 'Real-time collaborative annotations for Google Meet',

  // Permissions required by the extension
  permissions: [
    'tabs',           // Access current tab info
    'storage',        // Store session data
    'scripting',      // Run content scripts
  ],

  // Host permissions for Meet domain
  host_permissions: [
    'https://meet.google.com/*',
  ],

  // Background service worker
  background: {
    service_worker: 'src/background/background.ts',
    type: 'module',
  },

  // Content scripts injected into Google Meet pages
  content_scripts: [
    {
      matches: ['https://meet.google.com/*'],
      js: ['src/content/content.ts'],
      run_at: 'document_idle',
    },
  ],

  // Resources accessible from within the content script
  // These enable the content script to load images, fonts, etc.
  web_accessible_resources: [
    {
      resources: [
        'icons/icon16.png',
        'icons/icon48.png',
        'icons/icon128.png',
      ],
      matches: ['https://meet.google.com/*'],
    },
  ],

  // Extension action (popup UI)
  action: {
    default_title: 'Meet Annotator',
    default_popup: 'src/popup/index.html',
    default_icon: {
      16: 'icons/icon16.png',
      48: 'icons/icon48.png',
      128: 'icons/icon128.png',
    },
  },

  // Extension icons
  icons: {
    16: 'icons/icon16.png',
    48: 'icons/icon48.png',
    128: 'icons/icon128.png',
  },
})
