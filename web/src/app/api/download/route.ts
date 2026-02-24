import { NextRequest, NextResponse } from 'next/server';
import { prisma as db } from '@/lib/db';

// GET /api/download?name=@official/github&version=1.0.0
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const name = searchParams.get('name');
  const version = searchParams.get('version');

  if (!name) {
    return NextResponse.json(
      { error: 'Missing name parameter' },
      { status: 400 }
    );
  }

  try {
    const server = await db.server.findUnique({
      where: { name },
      include: {
        versions: version ? {
          where: { version },
        } : {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!server) {
      return NextResponse.json(
        { error: 'Server not found' },
        { status: 404 }
      );
    }

    const serverVersion = server.versions[0];
    
    // If we have a package URL, redirect to it
    if (serverVersion?.packageUrl) {
      return NextResponse.redirect(serverVersion.packageUrl);
    }

    // If server has a GitHub repo, construct download URL
    if (server.repository) {
      const repoMatch = server.repository.match(/github\.com\/([^\/]+\/[^\/]+)/);
      if (repoMatch) {
        const repo = repoMatch[1];
        const targetVersion = version || server.version;
        const serverName = server.name.split('/').pop();
        const downloadUrl = `https://github.com/${repo}/releases/download/v${targetVersion}/${serverName}-${targetVersion}.tar.gz`;
        return NextResponse.redirect(downloadUrl);
      }
    }

    // No download available
    return NextResponse.json(
      { 
        error: 'Download not available',
        message: 'This server does not have a downloadable package yet.',
        repository: server.repository,
        install_from_source: server.repository ? `git clone ${server.repository}` : null,
      },
      { status: 404 }
    );
  } catch (error) {
    console.error('Download error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/download - Record download stats
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, version, cli_version, os, arch } = body;

    if (!name || !version) {
      return NextResponse.json(
        { error: 'Missing name or version' },
        { status: 400 }
      );
    }

    const server = await db.server.findUnique({
      where: { name },
    });

    if (!server) {
      return NextResponse.json(
        { error: 'Server not found' },
        { status: 404 }
      );
    }

    // Create download record
    await db.download.create({
      data: {
        serverId: server.id,
        version,
        cliVersion: cli_version,
        os,
        arch,
      },
    });

    // Update download counts
    await db.server.update({
      where: { id: server.id },
      data: {
        downloadCount: { increment: 1 },
        weeklyDownloads: { increment: 1 },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Record download error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
