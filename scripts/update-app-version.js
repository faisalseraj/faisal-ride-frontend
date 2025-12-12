#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Auto-update app version information with each build
 * This creates environment variables for version and build date
 */

const packageJsonPath = path.join(__dirname, '../package.json');
const envPath = path.join(__dirname, '../.env.local');

// Read package.json
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

// Generate version and build date
const version = packageJson.version || '1.0.0';
const buildDate = new Date().toISOString().split('T')[0];
const buildTime = new Date().toISOString();

console.log(`🔄 Updating app version information:`);
console.log(`📦 Version: ${version}`);
console.log(`📅 Build Date: ${buildDate}`);
console.log(`⏰ Build Time: ${buildTime}`);

try {
  // Read existing .env.local if it exists
  let envContent = '';
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }

  // Update or add version environment variables
  const versionRegex = /^NEXT_PUBLIC_APP_VERSION=.*$/m;
  const buildDateRegex = /^NEXT_PUBLIC_BUILD_DATE=.*$/m;
  const buildTimeRegex = /^NEXT_PUBLIC_BUILD_TIME=.*$/m;

  const versionLine = `NEXT_PUBLIC_APP_VERSION=${version}`;
  const buildDateLine = `NEXT_PUBLIC_BUILD_DATE=${buildDate}`;
  const buildTimeLine = `NEXT_PUBLIC_BUILD_TIME=${buildTime}`;

  // Update version
  if (versionRegex.test(envContent)) {
    envContent = envContent.replace(versionRegex, versionLine);
  } else {
    envContent += (envContent ? '\n' : '') + versionLine;
  }

  // Update build date
  if (buildDateRegex.test(envContent)) {
    envContent = envContent.replace(buildDateRegex, buildDateLine);
  } else {
    envContent += '\n' + buildDateLine;
  }

  // Update build time
  if (buildTimeRegex.test(envContent)) {
    envContent = envContent.replace(buildTimeRegex, buildTimeLine);
  } else {
    envContent += '\n' + buildTimeLine;
  }

  // Write updated .env.local
  fs.writeFileSync(envPath, envContent);

  console.log(`✅ App version information updated successfully!`);
  console.log(`📝 Updated .env.local with version data`);
  
} catch (error) {
  console.error('❌ Error updating app version:', error.message);
  process.exit(1);
}
