import { NextRequest, NextResponse } from 'next/server';
import { prisma as db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string[] }> }
) {
  const { name: nameParts } = await params;
  const name = nameParts.join('/');
  
  // Decode URL-encoded name (e.g., %40official%2Fgoogle-drive -> @official/google-drive)
  const decodedName = decodeURIComponent(name);

  try {
    const server = await db.server.findUnique({
      where: { name: decodedName },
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
        versions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatarUrl: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!server) {
      return NextResponse.json(
        { error: 'Server not found' },
        { status: 404 }
      );
    }

    // Transform response
    const response = {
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
        secret: e.toLowerCase().includes('key') || e.toLowerCase().includes('secret'),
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
      versions: server.versions.map((v) => ({
        version: v.version,
        changelog: v.changelog,
        package_url: v.packageUrl,
        checksum: v.checksum,
        size: v.size,
        created_at: v.createdAt.toISOString(),
      })),
      reviews: server.reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        title: r.title,
        content: r.content,
        created_at: r.createdAt.toISOString(),
        user: {
          id: r.user.id,
          username: r.user.username,
          display_name: r.user.displayName,
          avatar_url: r.user.avatarUrl,
        },
      })),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Get server error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
