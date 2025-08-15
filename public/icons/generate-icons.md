# Icon Generation Guide

## Required Icon Sizes

Create these icon sizes for optimal PWA experience:

- **72x72** - Baseline icon
- **96x96** - Android homescreen 
- **128x128** - Small desktop icon
- **144x144** - Windows tile
- **152x152** - iOS touch icon
- **192x192** - Standard PWA icon
- **384x384** - Large icon
- **512x512** - Splash screen icon

## Quick Generation Options

### Option 1: Use your existing logo
1. Take your `public/logo/placeholder-logo.svg` or `placeholder-logo.png`
2. Use an online tool like [PWA Builder](https://www.pwabuilder.com/imageGenerator)
3. Upload your logo and download all sizes

### Option 2: Use Figma/Canva
1. Create 512x512 base icon with your brand colors
2. Export in all required sizes
3. Ensure icons work on both light and dark backgrounds

### Option 3: CLI Tool (if you have Node.js)
```bash
npm install -g pwa-asset-generator
pwa-asset-generator logo.svg ./public/icons
```

## Design Guidelines
- Use your brand colors (#0066cc theme color)
- Ensure readability at small sizes
- Consider maskable icon design for Android
- Test on both light and dark backgrounds

## Current Placeholder
Replace these placeholder references in manifest.json with your actual icons:
- `/icons/icon-72x72.png`
- `/icons/icon-96x96.png` 
- `/icons/icon-128x128.png`
- `/icons/icon-144x144.png`
- `/icons/icon-152x152.png`
- `/icons/icon-192x192.png`
- `/icons/icon-384x384.png`
- `/icons/icon-512x512.png`