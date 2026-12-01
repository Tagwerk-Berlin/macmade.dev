import SnapshotPage from "../../snapshot-page";
import { createPageMetadata } from "../../site-metadata";

export const metadata = createPageMetadata({
  title: "Stand 01.12.2026 — macmade.dev",
  description:
    "Der Entwicklungsserver räumt regelmäßig auf. Die Speicherpflege unterscheidet ungenutzten Build-Cache, alte Logarchive und noch benötigte Container-Images.",
  path: "/chronik/2026-12-01",
});

export default function Snapshot20261201() {
  return <SnapshotPage snapshotDate="2026-12-01" />;
}
