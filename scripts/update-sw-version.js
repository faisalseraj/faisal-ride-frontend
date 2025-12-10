#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Auto-update Service Worker version with each build
 * This ensures old caches are cleared when new builds are deployed
 */

const swPath = path.join(__dirname, '../public/service-worker.js');
const devSwPath = path.join(__dirname, '../public/service-worker-dev.js');
const packageJsonPath = path.join(__dirname, '../package.json');

// Generate version based on timestamp and package version
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
const timestamp = Date.now();
const version = `${packageJson.version || '1.0.0'}-${timestamp}`;

console.log(`🔄 Updating Service Worker version to: ${version}`);

try {
  // Update production service worker
  let swContent = fs.readFileSync(swPath, 'utf8');
  
  // Update cache names with new version
  swContent = swContent.replace(
    /const CACHE_NAME = "hits-parking-manager-v[\d.-]+";/,
    `const CACHE_NAME = "hits-parking-manager-v${version}";`
  );
  
  swContent = swContent.replace(
    /const STATIC_CACHE = "hits-parking-manager-static-v[\d.-]+";/,
    `const STATIC_CACHE = "hits-parking-manager-static-v${version}";`
  );
  
  swContent = swContent.replace(
    /const DYNAMIC_CACHE = "hits-parking-manager-dynamic-v[\d.-]+";/,
    `const DYNAMIC_CACHE = "hits-parking-manager-dynamic-v${version}";`
  );
  
  // Add version comment for debugging
  swContent = swContent.replace(
    /\/\/ Service Worker for caching and push notifications\n\/\/ Version: [\d.-]+\n\/\/ Generated: [\d-T:.Z]+/,
    `// Service Worker for caching and push notifications
// Version: ${version}
// Generated: ${new Date().toISOString()}`
  );
  
  // Write updated production service worker
  fs.writeFileSync(swPath, swContent);
  
  // Create/update development service worker
  const { execSync } = require('child_process');
  execSync('node scripts/create-dev-sw.js', { stdio: 'inherit' });
  
  console.log(`✅ Service Worker versions updated successfully!`);
  console.log(`📦 Production cache name: hits-parking-manager-v${version}`);
  console.log(`🔧 Development service worker: service-worker-dev.js`);
  
} catch (error) {
  console.error('❌ Error updating Service Worker version:', error.message);
  process.exit(1);
}
