/**
 * Script to export Faisal Ride icon SVG to PNG favicon sizes
 * 
 * Requirements:
 * - Install sharp: npm install --save-dev sharp
 * - Run: node scripts/export-favicon.js
 * 
 * This script exports the faisalride-icon.svg to PNG files at:
 * - 16x16 (favicon)
 * - 32x32 (favicon)
 * - 48x48 (favicon)
 * - 512x512 (app icon)
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const inputSvg = path.join(__dirname, '../../branding/logo/faisalride-icon.svg');
const outputDir = path.join(__dirname, '../public');

// Ensure output directory exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const sizes = [
  { size: 16, name: 'favicon-16x16.png' },
  { size: 32, name: 'favicon-32x32.png' },
  { size: 48, name: 'favicon-48x48.png' },
  { size: 512, name: 'icon-512x512.png' },
];

async function exportFavicons() {
  try {
    // Check if input SVG exists
    if (!fs.existsSync(inputSvg)) {
      console.error(`Error: Input SVG not found at ${inputSvg}`);
      process.exit(1);
    }

    console.log('Exporting Faisal Ride favicon PNGs...\n');

    for (const { size, name } of sizes) {
      const outputPath = path.join(outputDir, name);
      
      await sharp(inputSvg)
        .resize(size, size, {
          fit: 'contain',
          background: { r: 255, g: 255, b: 255, alpha: 0 }
        })
        .png()
        .toFile(outputPath);

      console.log(`✓ Created ${name} (${size}x${size})`);
    }

    // Also create icon-192x192.png for PWA
    const icon192Path = path.join(outputDir, 'icon-192x192.png');
    await sharp(inputSvg)
      .resize(192, 192, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 0 }
      })
      .png()
      .toFile(icon192Path);
    
    console.log(`✓ Created icon-192x192.png (192x192)`);
    console.log('\n✅ All favicon PNGs exported successfully!');
    console.log('\nNext steps:');
    console.log('1. Update favicon.ico (use a tool like https://favicon.io/favicon-converter/)');
    console.log('2. Add favicon links to layout.tsx:');
    console.log('   <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />');
    console.log('   <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />');
    console.log('   <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />');
    console.log('   <link rel="apple-touch-icon" sizes="192x192" href="/icon-192x192.png" />');
    console.log('   <link rel="apple-touch-icon" sizes="512x512" href="/icon-512x512.png" />');

  } catch (error) {
    console.error('Error exporting favicons:', error);
    process.exit(1);
  }
}

exportFavicons();
