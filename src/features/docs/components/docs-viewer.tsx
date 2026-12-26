/**
 * @module the-road-to-next-app\src\features\docs\components\docs-viewer.tsx
 * The user function to view the generated documents in the application.
 *
 * Author: Author
 * Created at: 26/12/2026 13:12
 * Updated at: 26/12/2026 13:24
 * Version: 1.0.0
 */




"use client";
// Import dependencies
import { LucideExternalLink } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type DocPath = "/docs/index.html" | "/docs-ui/index.html";

export function DocsViewer() {
  const [activeDoc, setActiveDoc] = useState<DocPath>("/docs/index.html");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleIframeLoad = () => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;

    doc.addEventListener("click", (event) => {
      const anchor = (event.target as HTMLElement)?.closest("a");
      if (anchor?.href.startsWith("https://github.com")) {
        event.preventDefault();
        window.location.href = anchor.href;
      }
    });
  };

  return (
    <div className="flex h-[calc(100vh-5rem)] flex-col overflow-hidden rounded-lg border bg-background">
      <div className="flex items-center gap-2 border-b px-4 py-2">
        <Button
          size="sm"
          variant={activeDoc === "/docs/index.html" ? "default" : "outline"}
          onClick={() => setActiveDoc("/docs/index.html")}
        >
          App Code Docs
        </Button>

        <Button
          size="sm"
          variant={activeDoc === "/docs-ui/index.html" ? "default" : "outline"}
          onClick={() => setActiveDoc("/docs-ui/index.html")}
        >
          UI Component Docs
        </Button>

        <a
          href={activeDoc}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground hover:underline"
        >
          <span>Open in new tab</span>
          <LucideExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <iframe
        ref={iframeRef}
        key={activeDoc}
        src={activeDoc}
        title="Project Documentation"
        onLoad={handleIframeLoad}
        className="w-full flex-1 border-0"
      />
    </div>
  );
}

