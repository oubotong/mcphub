#!/usr/bin/env npx tsx
/**
 * Sync registry JSON files to database
 * Run: pnpm run registry:sync
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

// Registry is at ../registry relative to web/
const REGISTRY_DIR = path.resolve(__dirname, '..', '..', 'registry', 'servers');

interface ServerEntry {
  name: string;
  displayName: string;
  description: string;
  descriptionZh?: string;
  version: string;
  runtime: string;
  entry: string;
  repository: string;
  homepage?: string;
  license: string;
  author: {
    name: string;
    url?: string;
    email?: string;
  };
  category: string;
  tools: string[];
  resources?: string[];
  prompts?: string[];
  permissions?: string[];
  env?: string[];
  clients?: string[];
  tags?: string[];
}

async function loadJsonFiles(dir: string): Promise<ServerEntry[]> {
  const entries: ServerEntry[] = [];
  
  if (!fs.existsSync(dir)) {
    console.log(`  Directory not found: ${dir}`);
    return entries;
  }
  
  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    if (file.startsWith('_') || !file.endsWith('.json')) {
      continue;
    }
    
    const filePath = path.join(dir, file);
    const content = fs.readFileSync(filePath, 'utf-8');
    
    try {
      const entry = JSON.parse(content) as ServerEntry;
      entries.push(entry);
    } catch (e) {
      console.error(`  Error parsing ${file}:`, e);
    }
  }
  
  return entries;
}

async function syncToDatabase(entries: ServerEntry[], trustLevel: string) {
  for (const entry of entries) {
    // Find or create author
    const authorUsername = entry.name.split('/')[0].replace('@', '');
    let author = await prisma.user.findUnique({
      where: { username: authorUsername },
    });
    
    if (!author) {
      author = await prisma.user.create({
        data: {
          email: `${authorUsername}@mcphub.dev`,
          username: authorUsername,
          displayName: entry.author.name,
          isVerified: trustLevel === 'official',
        },
      });
      console.log(`  Created author: ${authorUsername}`);
    }
    
    // Find category
    const category = await prisma.category.findUnique({
      where: { slug: entry.category },
    });
    
    if (!category) {
      console.warn(`  ⚠ Category not found: ${entry.category}`);
    }
    
    // Upsert server
    await prisma.server.upsert({
      where: { name: entry.name },
      update: {
        displayName: entry.displayName,
        description: entry.description,
        descriptionZh: entry.descriptionZh,
        version: entry.version,
        runtime: entry.runtime,
        entry: entry.entry,
        repository: entry.repository,
        homepage: entry.homepage,
        license: entry.license,
        tools: JSON.stringify(entry.tools || []),
        resources: JSON.stringify(entry.resources || []),
        prompts: JSON.stringify(entry.prompts || []),
        permissions: JSON.stringify(entry.permissions || []),
        envVars: JSON.stringify(entry.env || []),
        clients: JSON.stringify(entry.clients || []),
        trustLevel,
        categoryId: category?.id,
      },
      create: {
        name: entry.name,
        displayName: entry.displayName,
        description: entry.description,
        descriptionZh: entry.descriptionZh,
        version: entry.version,
        runtime: entry.runtime,
        entry: entry.entry,
        repository: entry.repository,
        homepage: entry.homepage,
        license: entry.license,
        tools: JSON.stringify(entry.tools || []),
        resources: JSON.stringify(entry.resources || []),
        prompts: JSON.stringify(entry.prompts || []),
        permissions: JSON.stringify(entry.permissions || []),
        envVars: JSON.stringify(entry.env || []),
        clients: JSON.stringify(entry.clients || []),
        trustLevel,
        authorId: author.id,
        categoryId: category?.id,
      },
    });
    
    console.log(`  ✓ ${entry.name}`);
  }
}

async function main() {
  console.log('🔄 Syncing registry to database...');
  console.log(`   Registry: ${REGISTRY_DIR}\n`);
  
  // Load official servers
  const officialDir = path.join(REGISTRY_DIR, 'official');
  const officialEntries = await loadJsonFiles(officialDir);
  console.log(`📦 Official servers: ${officialEntries.length}`);
  await syncToDatabase(officialEntries, 'official');
  
  // Load community servers
  const communityDir = path.join(REGISTRY_DIR, 'community');
  const communityEntries = await loadJsonFiles(communityDir);
  console.log(`\n🌍 Community servers: ${communityEntries.length}`);
  await syncToDatabase(communityEntries, 'community');
  
  const total = officialEntries.length + communityEntries.length;
  console.log(`\n✅ Synced ${total} servers!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
