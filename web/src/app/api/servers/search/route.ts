import { NextRequest, NextResponse } from 'next/server';
import { prisma as db } from '@/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q') || '';
  const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50);
  const page = parseInt(searchParams.get('page') || '1');
  const offset = (page - 1) * limit;
  const category = searchParams.get('category');
  const sortBy = searchParams.get('sort') || 'downloads';

  try {
    // Build where clause
    const where: any = {
      isPublished: true,
      isDeprecated: false,
    };

    if (query) {
      where.OR = [
        { name: { contains: query } },
        { displayName: { contains: query } },
        { description: { contains: query } },
      ];
    }

    if (category) {
      where.category = { slug: category };
    }

    // Determine order
    let orderBy: any = { downloadCount: 'desc' };
    switch (sortBy) {
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      case 'rating':
        orderBy = { rating: 'desc' };
        break;
      case 'name':
        orderBy = { displayName: 'asc' };
        break;
      case 'downloads':
      default:
        orderBy = { downloadCount: 'desc' };
    }

    // Get servers
    const [servers, total] = await Promise.all([
      db.server.findMany({
        where,
        orderBy,
        skip: offset,
        take: limit,
        include: {
          author: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
              isVerified: true,
            },
          },
          category: true,
          tags: {
            include: { tag: true },
          },
        },
      }),
      db.server.count({ where }),
    ]);

    // Transform response
    const transformedServers = servers.map((server) => ({
      id: server.id,
      name: server.name,
      display_name: server.displayName,
      description: server.description,
      description_zh: server.descriptionZh,
      version: server.version,
      runtime: server.runtime,
      entry: server.entry,
      repository: server.repository,
      homepage: server.homepage,
      license: server.license,
      tools: JSON.parse(server.tools || '[]'),
      resources: JSON.parse(server.resources || '[]'),
      prompts: JSON.parse(server.prompts || '[]'),
      permissions: JSON.parse(server.permissions || '[]').map((p: string) => ({
        type: p.split(':')[0],
        target: p.split(':')[1] || null,
      })),
      env_vars: JSON.parse(server.envVars || '[]').map((e: string) => ({
        name: e,
        required: true,
      })),
      clients: JSON.parse(server.clients || '[]'),
      trust_level: server.trustLevel,
      download_count: server.downloadCount,
      weekly_downloads: server.weeklyDownloads,
      rating: server.rating,
      review_count: server.reviewCount,
      author: {
        id: server.author.id,
        username: server.author.username,
        display_name: server.author.displayName,
        avatar_url: server.author.avatarUrl,
        is_verified: server.author.isVerified,
      },
      category: server.category
        ? {
            id: server.category.id,
            slug: server.category.slug,
            name: server.category.name,
            name_zh: server.category.nameZh,
            icon: server.category.icon,
          }
        : null,
      tags: server.tags.map((t) => t.tag.name),
    }));

    return NextResponse.json({
      servers: transformedServers,
      total,
      page,
      per_page: limit,
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
