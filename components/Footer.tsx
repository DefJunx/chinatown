import packageJson from "@/package.json";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface/40 py-6">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          {/* Left side - Branding */}
          <div className="text-sm text-ink-muted">
            Made with <span className="text-neon-red">🧡</span> by{" "}
            <a
              href="https://www.webformat.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-gold transition-all hover:neon-text hover:neon-gold-text"
            >
              Webformat
            </a>
          </div>

          {/* Right side - Version */}
          <div className="font-display text-sm uppercase tracking-widest text-ink-muted/70">
            v{packageJson.version}
          </div>
        </div>
      </div>
    </footer>
  );
}
