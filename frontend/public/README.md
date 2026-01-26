# Public Assets

This directory contains static assets for the Samanvay PWA.

## Required Icons

For PWA functionality, you need to create the following icon files:

- `icon-192.png` - 192x192 pixels
- `icon-512.png` - 512x512 pixels

### Icon Design Guidelines

The icons should:
- Feature the Samanvay branding
- Use Republic Day theme colors (saffron, green, navy)
- Be simple and recognizable at small sizes
- Work well on both light and dark backgrounds

### Creating Icons

You can use tools like:
- Figma or Adobe Illustrator for design
- Online icon generators
- Image editing software like GIMP or Photoshop

### Temporary Solution

Until custom icons are created, you can use placeholder images or generate simple colored squares with the app name.

Example using ImageMagick:
```bash
convert -size 192x192 xc:#f97316 -gravity center -pointsize 40 -fill white -annotate +0+0 "S" icon-192.png
convert -size 512x512 xc:#f97316 -gravity center -pointsize 120 -fill white -annotate +0+0 "S" icon-512.png
```
