#!/usr/bin/env node

/**
 * Generate a secure JWT secret for production use
 * Run: node generate-jwt-secret.js
 */

const crypto = require('crypto');

// Generate a 32-byte (256-bit) random secret
const secret = crypto.randomBytes(32).toString('hex');

console.log('\n🔐 Generated JWT Secret:\n');
console.log(secret);
console.log('\n📋 Copy this to your .env file or deployment platform:');
console.log(`JWT_SECRET=${secret}`);
console.log('\n⚠️  Keep this secret secure and never commit it to Git!\n');
