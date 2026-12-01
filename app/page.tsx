import { createPageMetadata } from "./site-metadata";
import SnapshotPage from "./snapshot-page";

export const metadata = createPageMetadata({
  title: "macmade.dev — Werkzeuge für nachvollziehbare Entwicklungsarbeit",
  description:
    "Der Entwicklungsserver räumt regelmäßig auf. Die Speicherpflege unterscheidet ungenutzten Build-Cache, alte Logarchive und noch benötigte Container-Images.",
  path: "/",
});

/** Rendert die aktuell veröffentlichte technische Momentaufnahme. */
export default function Home() {
  return <SnapshotPage snapshotDate="2026-12-01" />;
}
