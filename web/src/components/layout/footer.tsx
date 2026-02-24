import Link from "next/link";
import { Terminal, Github, Twitter } from "lucide-react";

/**
 * Footer component with links and social
 */
export function Footer() {
  return (
    <footer className="border-t border-gray-800 bg-gray-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                <Terminal className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-100">MCP Hub</span>
            </Link>
            <p className="mt-4 text-sm text-gray-400">
              The open-source marketplace for MCP Servers. 
              Extend your AI with one command.
            </p>
            <div className="mt-4 flex gap-3">
              <a
                href="https://github.com/mcphub/mcphub"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-300 transition-colors"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="https://twitter.com/mcphub"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-300 transition-colors"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-sm font-semibold text-gray-100">Product</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="/browse" className="text-sm text-gray-400 hover:text-gray-100">
                  Browse Servers
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-sm text-gray-400 hover:text-gray-100">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/cli" className="text-sm text-gray-400 hover:text-gray-100">
                  CLI Tool
                </Link>
              </li>
              <li>
                <Link href="/publish" className="text-sm text-gray-400 hover:text-gray-100">
                  Publish Server
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-sm font-semibold text-gray-100">Resources</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="/docs" className="text-sm text-gray-400 hover:text-gray-100">
                  Documentation
                </Link>
              </li>
              <li>
                <Link href="/docs/getting-started" className="text-sm text-gray-400 hover:text-gray-100">
                  Getting Started
                </Link>
              </li>
              <li>
                <Link href="/docs/api" className="text-sm text-gray-400 hover:text-gray-100">
                  API Reference
                </Link>
              </li>
              <li>
                <a href="https://spec.modelcontextprotocol.io" target="_blank" rel="noopener noreferrer" className="text-sm text-gray-400 hover:text-gray-100">
                  MCP Spec
                </a>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="text-sm font-semibold text-gray-100">Community</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <a href="https://github.com/mcphub/mcphub" target="_blank" rel="noopener noreferrer" className="text-sm text-gray-400 hover:text-gray-100">
                  GitHub
                </a>
              </li>
              <li>
                <a href="https://discord.gg/mcphub" target="_blank" rel="noopener noreferrer" className="text-sm text-gray-400 hover:text-gray-100">
                  Discord
                </a>
              </li>
              <li>
                <Link href="/contributing" className="text-sm text-gray-400 hover:text-gray-100">
                  Contributing
                </Link>
              </li>
              <li>
                <Link href="/changelog" className="text-sm text-gray-400 hover:text-gray-100">
                  Changelog
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} MCP Hub. Open source under MIT License.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-sm text-gray-500 hover:text-gray-300">
              Privacy
            </Link>
            <Link href="/terms" className="text-sm text-gray-500 hover:text-gray-300">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
