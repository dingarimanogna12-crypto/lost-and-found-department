"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Home } from "lucide-react";
import { OfficeStageShell } from "@/components/scene/OfficeStageShell";
import { normalizeMissingPathname } from "@/lib/smartParcelGenerator";

const emptySubscribe = () => () => {};

const LostFoundScene = dynamic(
  () =>
    import("@/components/scene/LostFoundScene").then(
      (mod) => mod.LostFoundScene,
    ),
  {
    ssr: false,
    loading: () => (
      <OfficeStageShell stageLabel="Entering the Lost & Found Archives…" />
    ),
  },
);

export function NotFoundView() {
  const router = useRouter();
  const pathname = usePathname();
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const activePathname = isHydrated ? pathname : null;
  const normalizedUrl = activePathname
    ? normalizeMissingPathname(activePathname)
    : null;

  function handleStepBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-5xl space-y-4 sm:space-y-5"
      >
        <header className="flex flex-col items-center justify-between gap-2 border-b border-gold/25 pb-3 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
              HTTP 404 · Bureau of Misplaced Routes
            </p>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-brown sm:text-4xl">
              The Lost &amp; Found Department
            </h1>
          </div>

          {normalizedUrl && normalizedUrl.normalizedPath !== "/" && (
            <div className="inline-flex items-center gap-2 rounded-lg border border-gold/30 bg-parchment/90 px-3 py-1.5 text-xs text-brown-muted">
              <span className="tracking-wider uppercase">Missing Path</span>
              <code className="max-w-[190px] truncate font-mono text-gold sm:max-w-xs">
                {normalizedUrl.normalizedPath}
              </code>
            </div>
          )}
        </header>

        <LostFoundScene missingPathname={activePathname} />

        <nav
          aria-label="Recovery navigation"
          className="flex flex-col items-center justify-between gap-3 border-t border-gold/20 pt-3 sm:flex-row"
        >
          <p className="text-xs text-brown-muted">
            Archival Division · Inspector Pipkin presiding
          </p>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
            <Link
              href="/"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-gold/50 bg-berry px-5 py-2.5 text-sm font-medium text-brown shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-gold hover:bg-berry-hover active:translate-y-0 active:scale-[0.98] sm:w-auto"
            >
              <Home className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>Return to Main Hall</span>
            </Link>

            <button
              type="button"
              onClick={handleStepBack}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-gold/25 bg-parchment px-5 py-2.5 text-sm font-medium text-brown-muted transition-all duration-150 hover:-translate-y-0.5 hover:border-gold/55 hover:text-brown active:translate-y-0 active:scale-[0.98] sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Step Back</span>
            </button>
          </div>
        </nav>
      </motion.div>
    </main>
  );
}
