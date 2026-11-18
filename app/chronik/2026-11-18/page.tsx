import SnapshotPage from "../../snapshot-page";
import { createPageMetadata } from "../../site-metadata";

export const metadata = createPageMetadata({
  title: "Stand 18.11.2026 — macmade.dev",
  description:
    "CodexJournal bewahrt ausgeführte Inhaltsvergleiche mit Zeitpunkt, Prüfbereich und Bezug zum früheren Review.",
  path: "/chronik/2026-11-18",
});

/** Rendert die dauerhaft erreichbare Momentaufnahme vom 18. November 2026. */
export default function Snapshot20261118() {
  return <SnapshotPage snapshotDate="2026-11-18" />;
}
