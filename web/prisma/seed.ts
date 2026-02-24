import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'cloud' },
      update: {},
      create: {
        slug: 'cloud',
        name: 'Cloud Services',
        nameZh: '☁️ 云服务',
        description: 'Connect to third-party SaaS/cloud platforms',
        icon: '☁️',
        sortOrder: 1,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'filesystem' },
      update: {},
      create: {
        slug: 'filesystem',
        name: 'File System',
        nameZh: '📁 文件系统',
        description: 'Local file operations',
        icon: '📁',
        sortOrder: 2,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'database' },
      update: {},
      create: {
        slug: 'database',
        name: 'Database',
        nameZh: '🗃️ 数据库',
        description: 'Connect to databases',
        icon: '🗃️',
        sortOrder: 3,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'network' },
      update: {},
      create: {
        slug: 'network',
        name: 'Network/API',
        nameZh: '🌐 网络/API',
        description: 'Call external APIs',
        icon: '🌐',
        sortOrder: 4,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'devtools' },
      update: {},
      create: {
        slug: 'devtools',
        name: 'Dev Tools',
        nameZh: '🛠️ 开发工具',
        description: 'Development workflow tools',
        icon: '🛠️',
        sortOrder: 5,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'productivity' },
      update: {},
      create: {
        slug: 'productivity',
        name: 'Productivity',
        nameZh: '📈 生产力',
        description: 'Daily efficiency tools',
        icon: '📈',
        sortOrder: 6,
      },
    }),
  ]);

  console.log(`✓ Created ${categories.length} categories`);

  // Create official author
  const officialAuthor = await prisma.user.upsert({
    where: { username: 'official' },
    update: {},
    create: {
      email: 'official@mcphub.dev',
      username: 'official',
      displayName: 'MCP Hub Official',
      isVerified: true,
    },
  });

  // Create community author
  const communityAuthor = await prisma.user.upsert({
    where: { username: 'community' },
    update: {},
    create: {
      email: 'community@mcphub.dev',
      username: 'community',
      displayName: 'Community Contributor',
      isVerified: false,
    },
  });

  console.log('✓ Created authors');

  // Create sample servers
  const servers = [
    {
      name: '@official/filesystem',
      displayName: 'Filesystem',
      description: 'Read, write, and manage local files. Essential for any AI assistant that needs file access.',
      descriptionZh: '读取、写入和管理本地文件。任何需要文件访问的AI助手必备。',
      version: '1.2.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-filesystem',
      license: 'MIT',
      tools: JSON.stringify(['read_file', 'write_file', 'list_directory', 'create_directory', 'delete_file', 'move_file']),
      permissions: JSON.stringify(['filesystem:read', 'filesystem:write']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 15420,
      weeklyDownloads: 2341,
      rating: 4.8,
      reviewCount: 156,
      authorId: officialAuthor.id,
      categoryId: categories[1].id, // filesystem
    },
    {
      name: '@official/google-drive',
      displayName: 'Google Drive',
      description: 'Access your Google Drive files. Search, read, and create documents directly from your AI assistant.',
      descriptionZh: '访问你的Google Drive文件。直接从AI助手搜索、读取和创建文档。',
      version: '2.0.1',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-google-drive',
      license: 'MIT',
      tools: JSON.stringify(['list_files', 'read_file', 'create_file', 'search_files', 'share_file']),
      envVars: JSON.stringify(['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET']),
      permissions: JSON.stringify(['network:outbound:googleapis.com']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 8934,
      weeklyDownloads: 1567,
      rating: 4.6,
      reviewCount: 89,
      authorId: officialAuthor.id,
      categoryId: categories[0].id, // cloud
    },
    {
      name: '@official/github',
      displayName: 'GitHub',
      description: 'Manage your GitHub repositories. Create issues, pull requests, and more.',
      descriptionZh: '管理你的GitHub仓库。创建issue、pull request等。',
      version: '1.5.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-github',
      license: 'MIT',
      tools: JSON.stringify(['list_repos', 'create_issue', 'create_pr', 'get_file_contents', 'search_code']),
      envVars: JSON.stringify(['GITHUB_TOKEN']),
      permissions: JSON.stringify(['network:outbound:api.github.com']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 12567,
      weeklyDownloads: 2100,
      rating: 4.9,
      reviewCount: 234,
      authorId: officialAuthor.id,
      categoryId: categories[4].id, // devtools
    },
    {
      name: '@official/postgres',
      displayName: 'PostgreSQL',
      description: 'Connect to PostgreSQL databases. Query data, explore schemas, and run migrations.',
      descriptionZh: '连接PostgreSQL数据库。查询数据、探索schema、运行迁移。',
      version: '1.1.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-postgres',
      license: 'MIT',
      tools: JSON.stringify(['query', 'list_tables', 'describe_table', 'insert', 'update']),
      envVars: JSON.stringify(['DATABASE_URL']),
      permissions: JSON.stringify(['network:outbound']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 6789,
      weeklyDownloads: 890,
      rating: 4.7,
      reviewCount: 67,
      authorId: officialAuthor.id,
      categoryId: categories[2].id, // database
    },
    {
      name: '@community/weather',
      displayName: 'Weather',
      description: 'Get weather information for any location. Current conditions and forecasts.',
      descriptionZh: '获取任何位置的天气信息。当前天气和天气预报。',
      version: '1.0.3',
      runtime: 'python',
      entry: 'main.py',
      repository: 'https://github.com/user/mcp-weather',
      license: 'MIT',
      tools: JSON.stringify(['get_weather', 'get_forecast', 'get_alerts']),
      envVars: JSON.stringify(['WEATHER_API_KEY']),
      permissions: JSON.stringify(['network:outbound:api.openweathermap.org']),
      clients: JSON.stringify(['claude-desktop', 'cursor']),
      trustLevel: 'community',
      downloadCount: 3456,
      weeklyDownloads: 567,
      rating: 4.2,
      reviewCount: 34,
      authorId: communityAuthor.id,
      categoryId: categories[3].id, // network
    },
    {
      name: '@official/slack',
      displayName: 'Slack',
      description: 'Send messages and interact with Slack workspaces.',
      descriptionZh: '发送消息并与Slack工作区交互。',
      version: '1.3.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-slack',
      license: 'MIT',
      tools: JSON.stringify(['send_message', 'list_channels', 'search_messages', 'create_channel']),
      envVars: JSON.stringify(['SLACK_BOT_TOKEN']),
      permissions: JSON.stringify(['network:outbound:slack.com']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 5678,
      weeklyDownloads: 890,
      rating: 4.5,
      reviewCount: 56,
      authorId: officialAuthor.id,
      categoryId: categories[0].id, // cloud
    },
    {
      name: '@official/notion',
      displayName: 'Notion',
      description: 'Access and manage Notion pages and databases.',
      descriptionZh: '访问和管理Notion页面和数据库。',
      version: '2.1.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-notion',
      license: 'MIT',
      tools: JSON.stringify(['search', 'get_page', 'create_page', 'update_page', 'query_database']),
      envVars: JSON.stringify(['NOTION_API_KEY']),
      permissions: JSON.stringify(['network:outbound:api.notion.com']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 9876,
      weeklyDownloads: 1234,
      rating: 4.8,
      reviewCount: 123,
      authorId: officialAuthor.id,
      categoryId: categories[5].id, // productivity
    },
    {
      name: '@community/sqlite',
      displayName: 'SQLite',
      description: 'Query and manage SQLite databases.',
      descriptionZh: '查询和管理SQLite数据库。',
      version: '1.0.0',
      runtime: 'python',
      entry: 'main.py',
      repository: 'https://github.com/user/mcp-sqlite',
      license: 'MIT',
      tools: JSON.stringify(['query', 'list_tables', 'create_table']),
      permissions: JSON.stringify(['filesystem:read', 'filesystem:write']),
      clients: JSON.stringify(['claude-desktop', 'cursor']),
      trustLevel: 'community',
      downloadCount: 2345,
      weeklyDownloads: 345,
      rating: 4.0,
      reviewCount: 23,
      authorId: communityAuthor.id,
      categoryId: categories[2].id, // database
    },
  ];

  for (const server of servers) {
    await prisma.server.upsert({
      where: { name: server.name },
      update: server,
      create: server,
    });
  }

  console.log(`✓ Created ${servers.length} servers`);

  // Create some tags
  const tags = ['official', 'productivity', 'database', 'cloud', 'api', 'files', 'devtools'];
  for (const tagName of tags) {
    await prisma.tag.upsert({
      where: { name: tagName },
      update: {},
      create: { name: tagName },
    });
  }

  console.log(`✓ Created ${tags.length} tags`);

  console.log('');
  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
