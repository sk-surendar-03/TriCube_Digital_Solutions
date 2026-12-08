#!/usr/bin/env node
/**
 * One-time Super Admin creation script.
 * Usage: node scripts/createSuperAdmin.js
 *
 * Reads credentials from environment variables:
 *   ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_FULL_NAME, ADMIN_PASSWORD
 *
 * Or prompts securely via terminal if env vars are not set.
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const { PrismaClient } = require('@prisma/client');
const argon2 = require('argon2');
const readline = require('readline');

const prisma = new PrismaClient();

async function prompt(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    if (hidden) {
      process.stdout.write(question);
      process.stdin.setRawMode?.(true);
      let input = '';
      process.stdin.on('data', function handler(ch) {
        const char = ch.toString();
        if (char === '\n' || char === '\r' || char === '\u0003') {
          process.stdin.setRawMode?.(false);
          process.stdin.removeListener('data', handler);
          process.stdout.write('\n');
          rl.close();
          resolve(input);
        } else if (char === '\u007F') {
          input = input.slice(0, -1);
        } else {
          input += char;
        }
      });
      process.stdin.resume();
    } else {
      rl.question(question, (answer) => {
        rl.close();
        resolve(answer.trim());
      });
    }
  });
}

async function main() {
  console.log('\n=== TriCube Admin — Super Admin Setup ===\n');

  // Check if super admin already exists
  const existing = await prisma.adminUser.findFirst({ where: { role: 'super_admin' } });
  if (existing) {
    console.error('ERROR: A Super Admin account already exists.');
    console.error(`Username: ${existing.username} | Email: ${existing.email}`);
    console.error('To change the password, log in and use the Admin > Change Password feature.');
    process.exit(1);
  }

  const username = process.env.ADMIN_USERNAME || await prompt('Username: ');
  const email = process.env.ADMIN_EMAIL || await prompt('Email: ');
  const fullName = process.env.ADMIN_FULL_NAME || await prompt('Full Name: ');
  const password = process.env.ADMIN_PASSWORD || await prompt('Password (min 8 chars): ', true);

  if (!username || !email || !fullName || !password) {
    console.error('ERROR: All fields are required.');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('ERROR: Password must be at least 8 characters.');
    process.exit(1);
  }

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });

  const admin = await prisma.adminUser.create({
    data: { username, email: email.toLowerCase(), fullName, passwordHash, role: 'super_admin' },
  });

  console.log('\n✔ Super Admin created successfully!');
  console.log(`  ID:       ${admin.id}`);
  console.log(`  Username: ${admin.username}`);
  console.log(`  Email:    ${admin.email}`);
  console.log(`  Full Name: ${admin.fullName}`);
  console.log('\nYou can now log in at /admin\n');
}

main()
  .catch((err) => {
    console.error('ERROR:', err.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
