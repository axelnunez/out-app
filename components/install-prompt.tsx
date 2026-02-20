"use client";

import { useState, useEffect, useRef } from "react";
import { X, Download } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallPrompt() {
  const [show, setShow] = useState(false);
  const promptRef = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    // check if already dismissed
    const dismissed = localStorage.getItem("install_dismissed");
    if (dismissed) return;

    // check visit count (only show after 3rd visit)
    const visits = parseInt(localStorage.getItem("visit_count") || "0", 10) + 1;
    localStorage.setItem("visit_count", visits.toString());

    if (visits < 3) return;

    // check if already installed (standalone mode)
    if (window.matchMedia("(display-mode: standalone)").matches) return;

    const handler = (e: Event) => {
      e.preventDefault();
      promptRef.current = e as BeforeInstallPromptEvent;
      setShow(true);
    };

    window.addEventListener("beforeinstallprompt", handler);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  async function handleInstall() {
    if (!promptRef.current) return;

    await promptRef.current.prompt();
    const { outcome } = await promptRef.current.userChoice;

    if (outcome === "accepted") {
      setShow(false);
    }

    promptRef.current = null;
  }

  function handleDismiss() {
    setShow(false);
    localStorage.setItem("install_dismissed", "true");
  }

  if (!show) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-40 animate-in slide-in-from-bottom">
      <div className="bg-card rounded-card shadow-lg p-4 flex items-center gap-3 max-w-lg mx-auto border border-border">
        <div className="flex-1">
          <p className="text-foreground text-sm font-medium">
            add out to your home screen
          </p>
          <p className="text-muted text-xs mt-0.5">
            for the full experience
          </p>
        </div>
        <button
          onClick={handleInstall}
          className="bg-accent text-white text-xs font-medium px-4 py-2 rounded-btn flex items-center gap-1.5 flex-shrink-0 transition-colors hover:opacity-90"
        >
          <Download size={14} />
          install
        </button>
        <button
          onClick={handleDismiss}
          className="text-muted hover:text-foreground transition-colors flex-shrink-0"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
