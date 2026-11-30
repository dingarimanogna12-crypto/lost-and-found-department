"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Home, MailQuestion } from "lucide-react";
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
      <OfficeStageShell stageLabel="Opening the miniature Lost & Found office…" />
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
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-5xl space-y-4 sm:space-y-5"
      >
        <header className="space-y-2.5 text-center">
          <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-berry/25 bg-parchment px-3.5 py-1 text-xs font-medium text-berry shadow-xs sm:px-4 sm:py-1.5 sm:text-sm">
            <MailQuestion className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Error 404 — Misplaced Parcel</span>
            {normalizedUrl && normalizedUrl.normalizedPath !== "/" && (
              <code className="max-w-[210px] truncate rounded-full border border-brown/10 bg-cream px-2.5 py-0.5 font-mono text-xs text-brown sm:max-w-xs">
                {normalizedUrl.normalizedPath}
              </code>
            )}
          </div>

          <h1 className="font-display text-3xl font-semibold tracking-tight text-brown sm:text-5xl">
            The Lost &amp; Found Department
          </h1>

          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-brown-muted sm:text-base">
            That address seems to have wandered onto our counter. Inspect the
            parcel Pipkin retrieved for your missing path, explore the shelves,
            or return to the Main Hall.
          </p>
        </header>

        <LostFoundScene missingPathname={activePathname} />

        <nav
          aria-label="Recovery navigation"
          className="flex flex-col items-center justify-center gap-2.5 pt-1 sm:flex-row sm:gap-3"
        >
          <Link
            href="/"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-berry px-6 py-2.5 text-sm font-medium text-cream shadow-sm transition-all hover:bg-berry-hover active:scale-[0.98] sm:w-auto sm:text-base"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Return to Main Hall</span>
          </Link>

          <button
            type="button"
            onClick={handleStepBack}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-brown/20 bg-cream px-6 py-2.5 text-sm font-medium text-brown transition-all hover:border-brown/35 hover:bg-parchment active:scale-[0.98] sm:w-auto sm:text-base"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Go Back</span>
          </button>
        </nav>

        <footer className="pt-1 text-center text-xs text-brown-muted/80">
          Bureau of Misplaced Pages &amp; Wayward URLs · Curator: Pipkin
        </footer>
      </motion.div>
    </main>
  );
}
