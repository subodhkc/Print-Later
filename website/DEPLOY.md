# Website Deployment Guide

## Files to Upload

Upload the entire `website` folder to your web server at:
```
https://subodhkc.com/print-later/
```

## Folder Structure

```
/print-later/
├── index.html              # Main landing page
├── favicon.svg             # Browser favicon
├── security-illustration.svg
├── screenshot.png          # App screenshot (ADD THIS)
├── og-image.png            # Social sharing image (ADD THIS)
└── downloads/
    └── Print-Later-Setup-1.0.0.exe  # Windows installer (93 MB)
```

## Before Uploading

### 1. Add Screenshot
Take a screenshot of the Print Later app and save as `screenshot.png`:
- Recommended size: 1280x800 pixels
- Show the Dashboard or Print Queue

### 2. Create OG Image
Create an Open Graph image for social sharing:
- Size: 1200x630 pixels
- Include app name, tagline, and screenshot
- Save as `og-image.png`

### 3. Update URLs (if needed)
If your URL is different from `subodhkc.com/print-later`, update these in `index.html`:
- Line 15: `og:url`
- Line 16: `og:image`
- Download links

## Hosting Options

### Option 1: Static Hosting (Recommended)
- **Netlify**: Drag and drop the folder
- **Vercel**: Connect to GitHub
- **GitHub Pages**: Push to `gh-pages` branch
- **Cloudflare Pages**: Connect to GitHub

### Option 2: Traditional Hosting
Upload via FTP to your web server's public folder.

### Option 3: Subdomain
Create a subdomain like `printlater.subodhkc.com`

## Large File Hosting

The installer is 93 MB. Options for hosting:

1. **Direct hosting** (if your host allows large files)
2. **GitHub Releases** - Free, reliable
   - Upload to: `https://github.com/subodhkc/print-later/releases`
   - Update download link in `index.html`
3. **Cloud Storage** (S3, Cloudflare R2, etc.)

## SEO Checklist

- [x] Meta title and description
- [x] Open Graph tags
- [x] Twitter Card tags
- [ ] Add screenshot.png
- [ ] Add og-image.png
- [ ] Submit to Google Search Console
- [ ] Add to your main website's navigation

## Analytics (Optional)

Add Google Analytics or Plausible before `</head>`:

```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

## Testing

After deployment, verify:
1. [ ] Page loads correctly
2. [ ] Download button works
3. [ ] All links work
4. [ ] Mobile responsive
5. [ ] Social sharing preview (use https://cards-dev.twitter.com/validator)

---

**Need help?** Contact: contact@subodhkc.com
