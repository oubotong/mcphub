import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Adding more servers...');

  // Get existing authors and categories
  const official = await prisma.user.findUnique({ where: { username: 'official' } });
  const community = await prisma.user.findUnique({ where: { username: 'community' } });
  
  const categories = await prisma.category.findMany();
  const catMap = Object.fromEntries(categories.map(c => [c.slug, c.id]));

  if (!official || !community) {
    console.error('Run seed.ts first!');
    return;
  }

  const moreServers = [
    // Cloud Services
    {
      name: '@official/aws-s3',
      displayName: 'AWS S3',
      description: 'Access and manage Amazon S3 buckets. Upload, download, list, and organize your cloud storage.',
      descriptionZh: '访问和管理 Amazon S3 存储桶。上传、下载、列出和组织你的云存储。',
      version: '1.0.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-aws-s3',
      license: 'MIT',
      tools: JSON.stringify(['list_buckets', 'list_objects', 'get_object', 'put_object', 'delete_object', 'create_bucket']),
      envVars: JSON.stringify(['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_REGION']),
      permissions: JSON.stringify(['network:outbound:*.amazonaws.com']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 4532,
      weeklyDownloads: 678,
      rating: 4.6,
      reviewCount: 45,
      authorId: official.id,
      categoryId: catMap['cloud'],
    },
    {
      name: '@official/dropbox',
      displayName: 'Dropbox',
      description: 'Connect to Dropbox for file storage and sharing. Sync files across devices seamlessly.',
      descriptionZh: '连接 Dropbox 进行文件存储和分享。无缝跨设备同步文件。',
      version: '1.2.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-dropbox',
      license: 'MIT',
      tools: JSON.stringify(['list_folder', 'download_file', 'upload_file', 'create_folder', 'share_file', 'search']),
      envVars: JSON.stringify(['DROPBOX_ACCESS_TOKEN']),
      permissions: JSON.stringify(['network:outbound:api.dropboxapi.com']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 3211,
      weeklyDownloads: 456,
      rating: 4.5,
      reviewCount: 34,
      authorId: official.id,
      categoryId: catMap['cloud'],
    },

    // Database
    {
      name: '@official/mysql',
      displayName: 'MySQL',
      description: 'Connect to MySQL databases. Execute queries, manage schemas, and analyze data.',
      descriptionZh: '连接 MySQL 数据库。执行查询、管理 schema、分析数据。',
      version: '1.0.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-mysql',
      license: 'MIT',
      tools: JSON.stringify(['query', 'list_databases', 'list_tables', 'describe_table', 'insert', 'update', 'delete']),
      envVars: JSON.stringify(['MYSQL_HOST', 'MYSQL_USER', 'MYSQL_PASSWORD', 'MYSQL_DATABASE']),
      permissions: JSON.stringify(['network:outbound']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 5678,
      weeklyDownloads: 890,
      rating: 4.7,
      reviewCount: 67,
      authorId: official.id,
      categoryId: catMap['database'],
    },
    {
      name: '@official/mongodb',
      displayName: 'MongoDB',
      description: 'Connect to MongoDB databases. Query documents, manage collections, and build aggregations.',
      descriptionZh: '连接 MongoDB 数据库。查询文档、管理集合、构建聚合。',
      version: '1.1.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-mongodb',
      license: 'MIT',
      tools: JSON.stringify(['find', 'insert', 'update', 'delete', 'aggregate', 'list_collections', 'create_index']),
      envVars: JSON.stringify(['MONGODB_URI']),
      permissions: JSON.stringify(['network:outbound']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 4890,
      weeklyDownloads: 734,
      rating: 4.6,
      reviewCount: 56,
      authorId: official.id,
      categoryId: catMap['database'],
    },
    {
      name: '@community/redis',
      displayName: 'Redis',
      description: 'Connect to Redis for caching and data structures. Get, set, and manage key-value data.',
      descriptionZh: '连接 Redis 进行缓存和数据结构操作。获取、设置和管理键值数据。',
      version: '1.0.0',
      runtime: 'python',
      entry: 'main.py',
      repository: 'https://github.com/user/mcp-redis',
      license: 'MIT',
      tools: JSON.stringify(['get', 'set', 'delete', 'keys', 'hget', 'hset', 'lpush', 'rpop']),
      envVars: JSON.stringify(['REDIS_URL']),
      permissions: JSON.stringify(['network:outbound']),
      clients: JSON.stringify(['claude-desktop', 'cursor']),
      trustLevel: 'community',
      downloadCount: 2345,
      weeklyDownloads: 345,
      rating: 4.3,
      reviewCount: 23,
      authorId: community.id,
      categoryId: catMap['database'],
    },

    // Dev Tools
    {
      name: '@official/docker',
      displayName: 'Docker',
      description: 'Manage Docker containers, images, and compose stacks. Build, run, and deploy containerized apps.',
      descriptionZh: '管理 Docker 容器、镜像和 compose 栈。构建、运行和部署容器化应用。',
      version: '1.0.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-docker',
      license: 'MIT',
      tools: JSON.stringify(['list_containers', 'start_container', 'stop_container', 'logs', 'exec', 'build', 'pull']),
      permissions: JSON.stringify(['process:exec:docker']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 8765,
      weeklyDownloads: 1234,
      rating: 4.8,
      reviewCount: 98,
      authorId: official.id,
      categoryId: catMap['devtools'],
    },
    {
      name: '@official/kubernetes',
      displayName: 'Kubernetes',
      description: 'Manage Kubernetes clusters. Deploy, scale, and monitor your containerized workloads.',
      descriptionZh: '管理 Kubernetes 集群。部署、扩展和监控你的容器化工作负载。',
      version: '1.0.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-kubernetes',
      license: 'MIT',
      tools: JSON.stringify(['get_pods', 'get_deployments', 'scale', 'logs', 'apply', 'delete', 'describe']),
      envVars: JSON.stringify(['KUBECONFIG']),
      permissions: JSON.stringify(['filesystem:read:~/.kube', 'network:outbound']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 5432,
      weeklyDownloads: 876,
      rating: 4.7,
      reviewCount: 67,
      authorId: official.id,
      categoryId: catMap['devtools'],
    },

    // Network/API
    {
      name: '@community/http-client',
      displayName: 'HTTP Client',
      description: 'Make HTTP requests to any API. GET, POST, PUT, DELETE with custom headers and authentication.',
      descriptionZh: '向任何 API 发送 HTTP 请求。支持 GET、POST、PUT、DELETE，自定义头和认证。',
      version: '1.0.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/user/mcp-http-client',
      license: 'MIT',
      tools: JSON.stringify(['request', 'get', 'post', 'put', 'delete', 'download']),
      permissions: JSON.stringify(['network:outbound']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'community',
      downloadCount: 6789,
      weeklyDownloads: 987,
      rating: 4.5,
      reviewCount: 78,
      authorId: community.id,
      categoryId: catMap['network'],
    },
    {
      name: '@community/web-scraper',
      displayName: 'Web Scraper',
      description: 'Scrape web pages and extract structured data. Parse HTML, follow links, and export to JSON.',
      descriptionZh: '抓取网页并提取结构化数据。解析 HTML、跟踪链接、导出为 JSON。',
      version: '1.2.0',
      runtime: 'python',
      entry: 'main.py',
      repository: 'https://github.com/user/mcp-web-scraper',
      license: 'MIT',
      tools: JSON.stringify(['fetch_page', 'extract_text', 'extract_links', 'extract_tables', 'screenshot']),
      permissions: JSON.stringify(['network:outbound']),
      clients: JSON.stringify(['claude-desktop', 'cursor']),
      trustLevel: 'community',
      downloadCount: 4567,
      weeklyDownloads: 654,
      rating: 4.4,
      reviewCount: 45,
      authorId: community.id,
      categoryId: catMap['network'],
    },

    // Productivity
    {
      name: '@official/google-calendar',
      displayName: 'Google Calendar',
      description: 'Manage your Google Calendar. Create events, check availability, and sync schedules.',
      descriptionZh: '管理你的 Google 日历。创建事件、检查可用性、同步日程。',
      version: '1.0.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/mcphub/mcp-google-calendar',
      license: 'MIT',
      tools: JSON.stringify(['list_events', 'create_event', 'update_event', 'delete_event', 'get_freebusy']),
      envVars: JSON.stringify(['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET']),
      permissions: JSON.stringify(['network:outbound:www.googleapis.com']),
      clients: JSON.stringify(['claude-desktop', 'cursor', 'openclaw']),
      trustLevel: 'official',
      downloadCount: 7654,
      weeklyDownloads: 1098,
      rating: 4.7,
      reviewCount: 89,
      authorId: official.id,
      categoryId: catMap['productivity'],
    },
    {
      name: '@community/todoist',
      displayName: 'Todoist',
      description: 'Manage tasks in Todoist. Create, update, complete tasks and organize projects.',
      descriptionZh: '在 Todoist 中管理任务。创建、更新、完成任务并组织项目。',
      version: '1.0.0',
      runtime: 'node',
      entry: 'dist/index.js',
      repository: 'https://github.com/user/mcp-todoist',
      license: 'MIT',
      tools: JSON.stringify(['list_tasks', 'create_task', 'complete_task', 'update_task', 'list_projects']),
      envVars: JSON.stringify(['TODOIST_API_TOKEN']),
      permissions: JSON.stringify(['network:outbound:api.todoist.com']),
      clients: JSON.stringify(['claude-desktop', 'cursor']),
      trustLevel: 'community',
      downloadCount: 3456,
      weeklyDownloads: 456,
      rating: 4.4,
      reviewCount: 34,
      authorId: community.id,
      categoryId: catMap['productivity'],
    },
  ];

  for (const server of moreServers) {
    await prisma.server.upsert({
      where: { name: server.name },
      update: server,
      create: server,
    });
    console.log(`  ✓ ${server.name}`);
  }

  console.log(`\n✅ Added ${moreServers.length} more servers!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
