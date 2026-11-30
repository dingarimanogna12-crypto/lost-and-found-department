import type { Metadata } from "next";
import { NotFoundView } from "@/components/ui/NotFoundView";

export const metadata: Metadata = {
  title: "404 — Misplaced Page",
  description:
    "You have arrived at The Lost & Found Department. Let us help you recover your intended destination.",
};

export default function NotFound() {
  return <NotFoundView />;
}
