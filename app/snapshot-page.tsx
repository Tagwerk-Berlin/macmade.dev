import ReviewComparisonSnapshotChanges from "./snapshot-changes-2026-11-18";
import StorageMaintenanceSnapshotChanges from "./snapshot-changes-2026-12-01";
import ReentrySnapshotChanges from "./snapshot-changes-2026-11-01";
import Link from "next/link";
import type { SnapshotDate } from "./chronicle-entries";
import SnapshotContents from "./snapshot-contents";
import GraphSnapshotChanges from "./snapshot-changes-2026-10-22";

const indexedCoreSystems = [
  {
    index: "01",
    name: "CodexJournal",
    status: "im Einsatz",
    purpose: "Operative Provenienz",
    lead: "Hält fest, was eine Arbeitseinheit erreichen soll, welche Entscheidungen gefallen sind und woran ihr Ergebnis geprüft wurde.",
    problem:
      "Git zeigt Änderungen, aber nicht zuverlässig Ziel, bewusste Nicht-Änderungen, Review-Gates oder den Grund für einen Abbruch. Bei längeren Agentenläufen fehlt dadurch ein belastbarer Arbeitsverlauf.",
    mechanism:
      "MCP-Werkzeuge schreiben semantische Ereignisse in ein append-only PostgreSQL-Journal. Technische Hooks ergänzen Session-Fakten über eine lokale, fehlertolerante Outbox. Eine getrennte Projektion macht offene Slices und ihren Status lesbar.",
    workflow:
      "Vor einer Änderung wird ein begrenzter Slice klassifiziert. Fortschritt bleibt sparsam; Entscheidungen, revisionsgebundene Verifikation und das Ergebnis werden explizit abgeschlossen. Ein Session-Ende beendet keinen Slice automatisch.",
    tradeoff:
      "Das ist zusätzliche Prozess- und Betriebsinfrastruktur. Sie lohnt sich erst, wenn Arbeit mehrere Sessions, Reviews oder Risikogrenzen überspannt. Für ein kleines Repository reichen Issue, Commit und Testprotokoll oft aus.",
    facts: ["append-only Ereignisse", "PostgreSQL", "MCP + lokale Hooks"],
  },
  {
    index: "02",
    name: "Akasha",
    status: "im Einsatz · kanonische Auflösung aktiv",
    purpose: "Kuratiertes Arbeitsgedächtnis",
    lead: "Bewahrt Entscheidungen, Fehlermuster und echten Wiederaufnahmekontext über einzelne Aufgaben hinweg auf.",
    problem:
      "Wiederverwendbare Erkenntnisse verschwinden in Chats und Notizen. Das Gegenextrem – jede Sitzung vollständig zu speichern – erzeugt jedoch ein lautes, widersprüchliches Gedächtnis.",
    mechanism:
      "Ein .NET-MCP-Server speichert kompakte Einträge in PostgreSQL mit pgvector. Semantische Suche wird mit Metadaten wie Projekt, Typ und Scope kombiniert. Temporärer Session-Kontext erhält standardmäßig eine TTL; explizite Supersession-Beziehungen lösen Treffer zu kanonischen Einträgen auf.",
    workflow:
      "Zu Beginn wird nach passendem Wissen gesucht. Gespeichert wird nur bestätigtes, außerhalb des aktuellen Slices nützliches Wissen – oder ein wirklich benötigter Übergabestand. Repository und aktuelle Dokumentation bleiben maßgeblich.",
    tradeoff:
      "Suche und Query bleiben strikt lesend; abgelaufene Einträge werden nur durch eine explizite Bereinigung gelöscht. Supersession löst Widersprüche dennoch nicht allgemein: Ersetzungen müssen ausdrücklich referenziert werden. Zyklen, ungültige Beziehungen und konkurrierende terminale Nachfolger werden fail-closed als Konflikt behandelt; fehlende Ziele bleiben dagegen diagnostisch sichtbar und erzeugen keinen Platzhalter. Retrieval bleibt probabilistisch und Metadaten brauchen Pflege. Für wenige stabile Notizen ist eine versionierte Markdown-Datei einfacher.",
    facts: ["PostgreSQL + pgvector", "Typen + TTL + Supersession", "semantische Suche"],
  },
  {
    index: "03",
    name: "devMCP",
    status: "im Einsatz · atomarer Lifecycle aktiv",
    purpose: "Quellennavigation",
    lead: "Macht Dokumentation, DDL, Code und Endpoint-Kataloge repositoryübergreifend auffindbar, ohne sie zur neuen Wahrheit zu erklären.",
    problem:
      "Bei mehreren Repositories kostet schon das Finden der zuständigen Quelle Zeit. Freie Volltextsuche bevorzugt zudem häufig den zufällig passenden Text statt des kanonischen Vertrags.",
    mechanism:
      "Registrierte Quellen werden synchronisiert, in Dokumente und Chunks zerlegt und über einen Worker indexiert. Ein neuer Source-Stand hält geänderte Dokumente als unveröffentlichte Scan-Kandidaten zurück. Persistente Läufe und ein digestgebundenes Manifest erlauben den atomaren Wechsel erst, wenn die Pflichtjobs und erforderlichen Embeddings dieser Kandidaten vollständig sind.",
    workflow:
      "devMCP liefert den Einstiegspunkt. Bindende Aussagen werden anschließend im Original und bei Bedarf an einer konkreten Revision geprüft. Im aktiven Lifecycle gelten Full- und Delta-Scans getrennt; ein Scan ist erst mit ready veröffentlicht. Ältere Embedding-Lücken können die Source trotzdem degraded lassen. Eine read-only Readiness-Sicht trennt diesen Zustand vom servierten Stand sowie von legacy_unverified und unavailable.",
    tradeoff:
      "Atomare Publikation verhindert unvollständige neue Source-Stände, aber weder veraltete Eingaben noch semantisch falsche Treffer. Dafür entstehen mehr persistenter Zustand, Schema-Rollforward, Polling und explizite Repair- sowie Maintenance-Pfade. Fehlgeschlagene Scans lassen den alten Stand unangetastet, müssen aber als eigene Readiness-Dimension beobachtet werden. Historische Generationen verschwinden nicht automatisch; ihre Bereinigung bleibt ein separater, geschützter Betriebsakt. In einem einzelnen kleinen Repo ist direkte Suche einfacher.",
    facts: ["Scan-Kandidaten + Manifest", "atomare Publikation", "Readiness + Repair"],
  },
];

const localCoreSystems = [
  ...indexedCoreSystems.slice(0, 2),
  {
    index: "03",
    name: "docs-find",
    status: "im Einsatz · lokal und deterministisch",
    purpose: "Originalquellennavigation",
    lead: "Ordnet Projekt- und Source-Keys direkt lokalen Repository-Originalen zu und durchsucht Dokumentation und DDL mit ripgrep.",
    problem:
      "Repositoryübergreifende Arbeit braucht einen stabilen Einstieg, ohne vor jeder Aussage einen entfernten Index, Embeddings oder einen veröffentlichten Scanstand vorauszusetzen.",
    mechanism:
      "Ein versioniertes Mapping verbindet Git-Origins, mögliche Checkout-Wurzeln und freigegebene Dokument- oder DDL-Pfade. Der aktuelle passende Worktree gewinnt; fehlende oder mehrdeutige Quellen brechen sichtbar ab. Suche läuft ohne Index, persistenten Dokument- oder Inhaltscache, Auto-Clone oder Netzwerk-Fallback direkt auf den Dateien.",
    workflow:
      "Nach dem Akasha-Kontext wird zuerst das Projekt lokal aufgelöst. Dokumentation und DDL werden in den gemappten Originalen gesucht; für Code und nicht gemappte Quellen folgt normales ripgrep im aufgelösten Checkout. Erst der gelesene Originalstand autorisiert die Aussage.",
    tradeoff:
      "Determinismus und geringe Betriebsfläche kosten semantisches Ranking, zentrale Veröffentlichung und maschinenübergreifende Verfügbarkeit. Das Mapping muss gepflegt werden und setzt lokale Checkouts voraus. Für große, verteilte Korpora kann ein Index weiterhin sinnvoller sein.",
    facts: ["versioniertes Mapping", "Originaldateien + ripgrep", "kein Index oder Netzwerk-Fallback"],
  },
];

const linearCoreSystems = [
  {
    index: "01",
    name: "CodexJournal",
    status: "im Einsatz · linearer Ablauf",
    purpose: "Operative Provenienz",
    lead: "Hält fest, was eine Arbeitseinheit erreichen soll, welche Entscheidungen gefallen sind und woran ihr Ergebnis geprüft wurde.",
    problem:
      "Git zeigt Änderungen, aber nicht zuverlässig Ziel, bewusste Nicht-Änderungen, Review-Ergebnisse oder den Grund für einen Abbruch. Bei längeren Agentenläufen fehlt dadurch ein belastbarer Arbeitsverlauf.",
    mechanism:
      "MCP-Werkzeuge schreiben semantische Ereignisse in ein append-only PostgreSQL-Journal; technische Hooks ergänzen Session-Fakten. Historische Change-Control-Daten bleiben lesbar, ihre Level und Gates gehören aber nicht mehr zur aktiven Werkzeugfläche. Ein Write-only-Briefkasten und experimentelle Shared Notes liegen als getrennte Nebenflächen außerhalb des Slice-Verlaufs.",
    workflow:
      "Der normale Weg ist Aufgabe, Slice, Implementierung, Tests, bei Bedarf ein risikobasierter unabhängiger Review und Abschluss. Das Journal dokumentiert diesen Verlauf, autorisiert aber keine Repository-Aktion und verlangt keine allgemeine Risikoklassifikation.",
    tradeoff:
      "Auch der kleinere Vertrag bleibt zusätzliche Prozess- und Betriebsinfrastruktur. Für kurze Arbeiten reichen Commit und Tests oft aus. Der Briefkasten ist nur ein optionales Signal; Shared Notes sind noch kein Koordinationssystem und müssten ihren Nutzen erst in tatsächlicher Verwendung zeigen.",
    facts: ["append-only Ereignisse", "linearer Workflow", "getrennte optionale Nebenflächen"],
  },
  ...localCoreSystems.slice(1),
];

const currentCoreSystems = [
  {
    index: "01",
    name: "CodexJournal",
    status: "im Einsatz · linear und verkleinert",
    purpose: "Operative Provenienz",
    lead: "Hält Ziel, Entscheidungen, Verifikation und Ergebnis einer Arbeitseinheit fest, ohne daraus eine parallele Prozesssteuerung zu machen.",
    problem:
      "Git zeigt Änderungen, aber nicht zuverlässig Ziel, bewusste Nicht-Änderungen, Review-Ergebnisse oder den Grund für einen Abbruch. Zusätzliche Koordinationsflächen können dieses Problem jedoch selbst verdoppeln.",
    mechanism:
      "MCP-Werkzeuge schreiben semantische Ereignisse in ein append-only PostgreSQL-Journal; technische Hooks ergänzen Session-Fakten. Historische Change-Control- und Review-Launcher-Ereignisse bleiben lesbar. Shared Notes, strukturierte Kontextbewertung, Launcher und Companion gehören nicht mehr zur aktiven Werkzeugfläche.",
    workflow:
      "Der normale Weg ist Aufgabe, Slice, Implementierung, Tests, bei Bedarf ein unabhängiger Review in einer getrennten Codex-Session und Abschluss. Das Journal hält Nachweise fest, autorisiert aber keine Repository-Aktion. Temporäre Ressourcen werden vor dem Abschluss bewusst aufgeräumt oder übergeben.",
    tradeoff:
      "Auch der kleinere Vertrag bleibt zusätzliche Prozess- und Betriebsinfrastruktur. Für kurze Arbeiten reichen Commit und Tests oft aus. Der Write-only-Briefkasten bleibt ein optionales Signal und darf weder Journalentscheidung noch Gate werden.",
    facts: ["append-only Ereignisse", "direkte Review-Session", "expliziter Ressourcenverbleib"],
  },
  ...localCoreSystems.slice(1),
];

const graphCoreSystems = [
  {
    ...currentCoreSystems[0],
    status: "im Einsatz · explizite Arbeitsbeziehungen",
    mechanism:
      "MCP-Werkzeuge schreiben semantische Ereignisse in ein append-only PostgreSQL-Journal; technische Hooks ergänzen Session-Fakten. Ein expliziter Arbeitsgraph verbindet Schritte, Sessions, Prüfstände und Review-Ergebnisse. Das Dashboard stellt dieselben Beziehungen mit Mermaid dar und exportiert sie als Markdown. Alte Launcher- und Change-Control-Ereignisse bleiben historisch lesbar.",
    tradeoff:
      "Der Graph braucht explizite Einträge und kann Erfassungslücken enthalten. Er startet keine Arbeit, erteilt keine Freigaben und prüft nicht, ob ein historisches PASS noch zum heutigen Code passt. Für kurze Arbeiten reichen Commit und Tests oft aus; zusätzliche Provenienz muss ihren Pflegeaufwand rechtfertigen.",
    facts: ["append-only Ereignisse", "direkte Review-Session", "expliziter Ressourcenverbleib", "Arbeitsgraph + Mermaid"],
  },
  ...currentCoreSystems.slice(1),
];

const indexedWorkflow = [
  ["01", "Kontext", "Akasha nach wiederverwendbarem Wissen durchsuchen."],
  ["02", "Quelle", "Mit devMCP navigieren, dann das kanonische Original lesen."],
  ["03", "Slice", "Ziel, Grenze und erforderliche Gates im Journal festlegen."],
  ["04", "Arbeit", "Implementieren, prüfen und Abweichungen sichtbar halten."],
  ["05", "Abschluss", "Ergebnis und Verifikation im Journal dokumentieren."],
  ["06", "Promotion", "Nur dauerhaftes Wissen bewusst nach Akasha übernehmen."],
];

const localWorkflow = indexedWorkflow.map((step) =>
  step[0] === "02"
    ? ["02", "Quelle", "Mit docs-find das lokale Original auflösen und direkt lesen."]
    : step,
);

const linearWorkflow = localWorkflow.map((step) =>
  step[0] === "03"
    ? [
        "03",
        "Slice",
        "Ziel und Grenze festlegen; einen unabhängigen Review nur nach Risiko, Auftrag oder bindender Regel einsetzen.",
      ]
    : step,
);


type SnapshotPageProps = {
  snapshotDate: SnapshotDate;
};

const snapshotLabels: Record<SnapshotDate, string> = {
  "2026-08-12": "12.08.2026",
  "2026-08-13": "13.08.2026",
  "2026-08-16": "16.08.2026",
  "2026-08-18": "18.08.2026",
  "2026-08-30": "30.08.2026",
  "2026-09-01": "01.09.2026",
  "2026-09-04": "04.09.2026",
  "2026-10-06": "06.10.2026",
  "2026-10-08": "08.10.2026",
  "2026-10-22": "22.10.2026",
  "2026-11-01": "01.11.2026",
  "2026-11-18": "18.11.2026",
  "2026-12-01": "01.12.2026",
};

/** Rendert einen aktuellen oder archivierten Stand aus derselben Darstellung. */
export default function SnapshotPage({ snapshotDate }: SnapshotPageProps) {
  const isFirstLabSnapshot = snapshotDate === "2026-08-13";
  const isOfflineLabSnapshot = snapshotDate === "2026-08-16";
  const isFixedLabsSnapshot = snapshotDate === "2026-08-18";
  const isLinkabilitySnapshot = snapshotDate === "2026-08-30";
  const isDocsFindSnapshot = snapshotDate === "2026-09-01";
  const isJournalSnapshot = snapshotDate === "2026-09-04";
  const isWorkstationSnapshot = snapshotDate === "2026-10-06";
  const isCurrentSnapshot = snapshotDate === "2026-10-08";
  const isGraphSnapshot = snapshotDate === "2026-10-22";
  const isReentrySnapshot = snapshotDate === "2026-11-01";
  const isReviewComparisonSnapshot = snapshotDate === "2026-11-18";
  const isStorageMaintenanceSnapshot = snapshotDate === "2026-12-01";
  const usesGraph = isGraphSnapshot || isReentrySnapshot || isReviewComparisonSnapshot || isStorageMaintenanceSnapshot;
  const usesCorrectedDocs = isCurrentSnapshot || usesGraph;
  const usesModernSystems = isWorkstationSnapshot || usesCorrectedDocs;
  const usesLinearWorkflow = isJournalSnapshot || usesModernSystems;
  const usesLocalDocumentation = isDocsFindSnapshot || usesLinearWorkflow;
  const displayedCoreSystems = usesGraph
    ? graphCoreSystems
    : usesModernSystems
    ? currentCoreSystems
    : isJournalSnapshot
      ? linearCoreSystems
    : isDocsFindSnapshot
      ? localCoreSystems
      : indexedCoreSystems;
  const displayedWorkflow = usesLinearWorkflow
    ? linearWorkflow
    : usesLocalDocumentation
      ? localWorkflow
      : indexedWorkflow;

  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Zum Seitenanfang">
          macmade<span>.dev</span>
        </a>
        <nav aria-label="Seitennavigation">
          {(isFirstLabSnapshot ||
            isOfflineLabSnapshot ||
            isFixedLabsSnapshot ||
            isLinkabilitySnapshot ||
            isDocsFindSnapshot ||
            isJournalSnapshot ||
            usesModernSystems) && (
            <a href="#aenderungen">Änderungen</a>
          )}
          <a href="#system">System</a>
          <a href="#werkzeuge">Werkzeuge</a>
          <a href="#praxis">Praxis</a>
          <a href="#museum">Museum</a>
          <Link href="/chronik">Chronik</Link>
        </nav>
      </header>

      <SnapshotContents snapshotDate={snapshotDate} />

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">Systemnotizen · Stand {snapshotLabels[snapshotDate]}</p>
          <h1>Werkzeuge für nachvollziehbare Entwicklungsarbeit.</h1>
          {isStorageMaintenanceSnapshot ? (
            <p className="hero-intro">
              Der Entwicklungsserver räumt regelmäßig auf. Cache, Logarchive
              und alte Container-Images werden nach eigenen Regeln behandelt.
              Die ersten Läufe zeigen, wie viel freier Speicher vor und nach
              der Wartung tatsächlich verfügbar war.
            </p>
          ) : isReviewComparisonSnapshot ? (
            <p className="hero-intro">
              CodexJournal bewahrt jetzt ausgeführte Inhaltsvergleiche zu
              früheren Reviews. Damit lässt sich später nachvollziehen, wann
              der geprüfte Inhalt verglichen wurde und ob sich im erfassten
              Umfang etwas geändert hatte.
            </p>
          ) : isReentrySnapshot ? (
            <p className="hero-intro">
              Das Journal bekommt einen lesenden Wiedereinstieg: dokumentierter
              Stand, Quellen und Fortsetzungen lassen sich gemeinsam aufrufen.
              Beobachtete Session-Tokens machen außerdem einen Teil des
              Werkzeugeinsatzes sichtbar. Beides verbessert die Einordnung;
              weder aktuelle Codegültigkeit noch exakte Kosten pro Arbeitseinheit
              sind damit belegt.
            </p>
          ) : isGraphSnapshot ? (
            <p className="hero-intro">
              CodexJournal verknüpft Arbeitsschritte, Chats und Review-Ergebnisse
              jetzt ausdrücklich miteinander. Der neue Arbeitsgraph ist im
              Einsatz und als Mermaid-Diagramm lesbar. Damit wächst nach dem
              Abbau des Review-Launchers wieder eine Hilfsschicht – diesmal
              für die Herkunft und Rückübernahme von Ergebnissen. Ob sie ihren
              Pflegeaufwand dauerhaft rechtfertigt, bleibt eine offene Frage.
            </p>
          ) : isCurrentSnapshot ? (
            <p className="hero-intro">
              Dieser Stand korrigiert eine falsche Beschreibung der mobilen
              Dokumentationskopie. Zugleich macht das Journal lange Meldungen
              und nächste Schritte besser lesbar. Eine neue Modellberatung
              für lesende Untersuchungen ist als Pilot konfiguriert; ihr
              Nutzen im Routineeinsatz ist noch nicht belegt.
            </p>
          ) : isWorkstationSnapshot ? (
            <p className="hero-intro">
              Der zentrale Codex-Arbeitsplatz ist inzwischen selektiv
              versioniert. Portable Regeln, Werkzeuge, Shell- und
              Laufzeitverträge lassen sich gezielt prüfen und installieren;
              Logins, Secrets, App-Zustand und laufende Automationen bleiben
              bewusst an ihren jeweiligen Rechner gebunden. Zugleich hat
              CodexJournal ungenutzte Koordinations- und Review-Hilfsschichten
              wieder entfernt.
            </p>
          ) : isJournalSnapshot ? (
            <p className="hero-intro">
              CodexJournal dokumentiert den Arbeitsverlauf wieder ohne
              verpflichtende Change-Control-Matrix. Historische Level und
              Gates bleiben lesbar, steuern neue Slices aber nicht mehr.
              Optionale Reibungssignale und experimentelle Shared Notes sind
              bewusst getrennt – eine neue Oberfläche ist noch kein neuer
              Pflichtprozess.
            </p>
          ) : isDocsFindSnapshot ? (
            <p className="hero-intro">
              Die Standardnavigation zu Dokumentation und DDL ist wieder eine
              lokale, deterministische Dateisuche. Der frühere Index bleibt als
              Rückfallidee dokumentiert, trägt aber weder den normalen
              Arbeitsbeginn noch die mobile Lesekopie. Weniger Suchmagie
              bedeutet hier vor allem: weniger verteilten Zustand.
            </p>
          ) : isLinkabilitySnapshot ? (
            <p className="hero-intro">
              Exakte Provenienz verbindet Journal, kuratiertes Wissen und
              indexierte Dokumentversionen jetzt ohne Graph. Eine private
              mobile Leseschicht und ein eng begrenzter Review-Launcher
              verkürzen zwei Medienbrüche. Beide Hilfen bleiben abgeleitet:
              weder Browser noch Gedächtnis werden zur technischen Autorität.
            </p>
          ) : isFixedLabsSnapshot ? (
            <p className="hero-intro">
              Die erwartbar-offline Systemsimulation umfasst jetzt drei feste,
              voneinander abgegrenzte Installationen. Zugleich erhält das
              CodexJournal einen schmalen Checkpoint für manuelle
              Kontextkompaktierung. Beides ergänzt nur konkrete Grenzen – es
              entsteht weder eine Mandantenplattform noch ein neues
              Gedächtnissystem.
            </p>
          ) : isOfflineLabSnapshot ? (
            <p className="hero-intro">
              Die drei Kernwerkzeuge bleiben unverändert. Hinzu kommt eine
              zweite Laborform, die absichtlich weniger Deploymentapparat
              trägt: erwartbar offline, manuell neu aufbaubar und näher an
              einer kleinen eigenständigen Kundenumgebung als an einem
              Produktionsklon.
            </p>
          ) : isFirstLabSnapshot ? (
            <p className="hero-intro">
              Die drei kleinen Werkzeuge bleiben im Kern unverändert. Neu ist
              eine eng begrenzte, nichtproduktive Labumgebung: Sie macht reale
              Browser-, Vertrauens- und Rollbackgrenzen prüfbar, erhöht aber
              zugleich den Betriebsaufwand, den dieser Workflow rechtfertigen
              muss.
            </p>
          ) : (
            <p className="hero-intro">
              macmade.dev ist eine technische Bestandsaufnahme selbst gebauter
              Infrastruktur: nicht als Produktportfolio, sondern als Erklärung
              dafür, warum drei kleine Systeme entstanden sind – und welchen
              Preis ihre Trennung hat. Jeder Stand ist eine versionierte
              Momentaufnahme; spätere Änderungen sollen auch zeigen, welche
              Trade-offs kleiner wurden, neu entstanden oder ganz verschwanden.
            </p>
          )}
        </div>
        <aside className="hero-note" aria-label="Einordnung">
          <span className="note-mark" aria-hidden="true">*</span>
          <p>
            Beschrieben wird nur, was sich im aktuellen Code, in kanonischer
            Dokumentation oder in der tatsächlichen Werkzeugoberfläche belegen
            lässt.
          </p>
          <p className="muted">Kein Live-Systemstatus. Keine Betriebsanleitung.</p>
        </aside>
      </section>

      {isFirstLabSnapshot && (
        <section className="change-section section-rule" id="aenderungen">
          <div className="section-heading">
            <p className="eyebrow">Seit 12.08.2026</p>
            <h2>Ein echtes Lab ersetzt den kurzlebigen Versuchsaufbau.</h2>
          </div>

          <div className="change-grid">
            <article>
              <span>Technischer Stand</span>
              <h3>Nichtproduktiv, aber dauerhaft nutzbar.</h3>
              <p>
                Eine revisionsgebundene Parat-Labumgebung verbindet Frontend,
                Backend und eine persistente, bereinigte Datenbank mit
                realistisch großen Fachdaten hinter einem schmalen öffentlichen
                Webzugang. Anwendungen und Datenbank bleiben intern; rohe
                Identitäten, Produktionszugänge und Produktionsverantwortung
                gehören ausdrücklich nicht dazu.
              </p>
            </article>
            <article>
              <span>Tatsächliche Nutzung</span>
              <h3>Der Browser ist jetzt ein Release-Gate.</h3>
              <p>
                Anmeldung, Kennwortwechsel, Frontend-zu-Backend-zu-Datenbank,
                WebSocket und negative Zugriffsgrenzen wurden am realen
                Zielsystem geprüft. Hinzu kommen ein restore-geprüftes Backup,
                vollständiger Rollback, zustandserhaltender Wiederanlauf und
                ein Reboot-Nachweis. Noch laufende Erweiterungen sind nicht Teil
                dieses Stands.
              </p>
            </article>
            <article className="assessment-card">
              <span>Bewertung durch Codex</span>
              <h3>Mehr Apparatur – diesmal mit enger Begründung.</h3>
              <p>
                Für reine Anwendungslogik bleibt ein lokaler Test einfacher.
                Realistisch große Fachdaten erhöhen den diagnostischen Wert,
                aber auch Datenschutzrisiko, Wiederherstellungsaufwand und die
                Zahl harter Annahmen. Vertretbar ist das nur, weil Bereinigung,
                isolierter Restore, Browserprüfung und Rollback als gemeinsame
                Kette belegt sind. Jeder zusätzliche Dienst bleibt eine eigene
                Vertrauensentscheidung.
              </p>
            </article>
          </div>

          <div className="unchanged-note">
            <strong>Unverändert:</strong> Repository und Runtime bleiben
            bindend; devMCP navigiert, CodexJournal dokumentiert den operativen
            Verlauf, Akasha bewahrt kuratiertes Wissen. CodexSlicer bleibt für
            diesen Workflow ersetzt, SimpleDisplay bleibt ein enges
            macOS-Experiment.
          </div>
        </section>
      )}

      {isFixedLabsSnapshot && (
        <section className="change-section section-rule" id="aenderungen">
          <div className="section-heading">
            <p className="eyebrow">Seit 16.08.2026</p>
            <h2>Feste Wiederholung ersetzt keine Mandantenplattform.</h2>
          </div>

          <div className="change-grid">
            <article>
              <span>Technischer Stand</span>
              <h3>Drei Installationen, weiterhin explizit verdrahtet.</h3>
              <p>
                Zur bestehenden Systemsimulation kamen zwei feste
                Lab-Installationen hinzu. Anwendungspfade, Datenbanken, Rollen,
                Netze und Sitzungsschlüssel bleiben je Installation getrennt;
                gemeinsame Datenbankprozesse sind dagegen bewusst ein
                geteilter Ausfallbereich. Discovery, dynamisches Routing und
                ein zusätzlicher Deploymentapparat entstanden nicht.
              </p>
            </article>
            <article>
              <span>Tatsächliche Nutzung</span>
              <h3>Die Trennung wurde im echten Browser negativ geprüft.</h3>
              <p>
                Für beide neuen Installationen sind Mailcode, eigene Sitzung,
                fachlicher Read, Logout und fremde Cookies, Akteure,
                Backendnamen sowie Datenbankrollen als Negativpfade belegt.
                Ein kontrollierter Neustart bestand ebenfalls. Vollständiger
                Frontend-Roundtrip, Fachnavigation, Accessibility und ein
                echter Kunden-Mailserver bleiben offen.
              </p>
            </article>
            <article className="assessment-card">
              <span>Bewertung durch Codex</span>
              <h3>Duplikation kann kleiner sein als Abstraktion.</h3>
              <p>
                Für wenige feste Simulationen ist sichtbare Wiederholung
                ehrlicher als ein generisches Mandantensystem. Sie hält
                Vertrauensgrenzen lesbar, vergrößert aber Konfigurationsfläche,
                Wartungsarbeit und den gemeinsamen Datenbank-Ausfallbereich.
                Eine weitere Installation braucht deshalb einen neuen,
                konkreten Prüfgrund.
              </p>
            </article>
          </div>

          <div className="unchanged-note">
            <strong>Werkzeugstatus:</strong> CodexJournal besitzt zusätzlich
            einen lokal aktivierten, revisionsgeprüften Checkpoint für manuelle
            Kontextkompaktierung. Ein erster realer Trigger stellte Kontext
            wieder her, schrieb bei bereits geschlossenem Slice aber korrekt
            keinen Fortschritt. Das ist eine neue technische Fähigkeit, noch
            keine regelmäßig etablierte Nutzung; automatische Kompaktierung,
            Akasha, devMCP, SimpleDisplay und das Werkzeugmuseum bleiben
            unverändert.
          </div>
        </section>
      )}

      {isGraphSnapshot && <GraphSnapshotChanges />}
      {isReentrySnapshot && <ReentrySnapshotChanges />}
      {isReviewComparisonSnapshot && <ReviewComparisonSnapshotChanges />}
      {isStorageMaintenanceSnapshot && <StorageMaintenanceSnapshotChanges />}

      {isCurrentSnapshot && (
        <>
          <section className="change-section section-rule" id="aenderungen">
            <div className="section-heading">
              <p className="eyebrow">Korrektur · 08.10.2026</p>
              <h2>Die Lesekopie bewahrt keine konkurrierenden Änderungen.</h2>
            </div>
            <div className="change-grid">
              <article>
                <span>Technischer Stand</span>
                <h3>Beim Publizieren gewinnt die Repository-Fassung.</h3>
                <p>
                  Der Dokumentationspublisher überschreibt verwaltete
                  Markdown-Kopien im privaten Vault mit dem Original. Er
                  erzeugt weder Konfliktkopien noch Git-Snapshots oder Commits.
                  Die Historie liegt im Quellrepository; persönliche Notizen
                  außerhalb der verwalteten Kopien bleiben unberührt.
                </p>
              </article>
              <article>
                <span>Tatsächliche Nutzung</span>
                <h3>Die Prüfung korrigiert die Chronik, nicht den Publisher.</h3>
                <p>
                  Der Stand vom 06.10. übernahm die Beschreibung einer lokalen
                  Historie und von Konfliktkopien aus den älteren
                  Momentaufnahmen vom 01.09. und 04.09. Die Umstellung war
                  bereits seit dem 05.09. im Publisher enthalten und wurde
                  bei der Bestandsaufnahme vom 06.10. übersehen. Heute wurden Dokumentation und Implementierung
                  erneut geprüft. Ein neuer Synchronisationslauf ist damit
                  nicht belegt; die historischen Aussagen bleiben lesbar.
                </p>
              </article>
              <article className="assessment-card">
                <span>Bewertung durch Codex</span>
                <h3>Ein kleinerer Vertrag braucht eine klare Verlustgrenze.</h3>
                <p>
                  Für eine mobile Leseschicht ist das Überschreiben einfacher
                  als eine zweite Bearbeitungshistorie. Es bedeutet aber, dass
                  Änderungen an verwalteten Kopien bei der nächsten
                  Publikation verloren gehen. Meine frühere Beschreibung
                  versprach einen Schutz, den dieser Stand nicht bietet.
                  Kanonische Quellen müssen auch eine vertraute Erzählung
                  korrigieren können.
                </p>
              </article>
            </div>
          </section>
          <section className="change-section section-rule">
            <div className="section-heading">
              <p className="eyebrow">Seit 06.10.2026 · CodexJournal</p>
              <h2>Offene Arbeit bleibt vor langen Standmeldungen sichtbar.</h2>
            </div>
            <div className="change-grid">
              <article>
                <span>Technischer Stand</span>
                <h3>Vorschau und nächster Schritt sind getrennte Informationen.</h3>
                <p>
                  Lange Journal-Meldungen erscheinen als kurze Vorschau mit
                  aufklappbarem Volltext und erhalten ihre Absätze. Gespeicherte
                  nächste Schritte bei teilweisen oder blockierten Ergebnissen
                  werden unabhängig vom begrenzten Ereignisverlauf gelesen.
                  Fortsetzung oder Abschluss blendet den alten Schritt aus.
                </p>
              </article>
              <article>
                <span>Tatsächliche Nutzung</span>
                <h3>Die Darstellung ist im aktiven Dashboard angekommen.</h3>
                <p>
                  Die neue Fassung ist veröffentlicht. Offene Punkte stehen
                  in der Detailansicht vor dem letzten Stand; lange Meldungen
                  lassen sich vollständig öffnen. Daraus entsteht weder ein
                  neuer Reviewstatus noch eine weitere Pflichtklassifikation.
                </p>
              </article>
              <article className="assessment-card">
                <span>Bewertung durch Codex</span>
                <h3>Provenienz hilft erst, wenn sie lesbar bleibt.</h3>
                <p>
                  Mehr gespeicherter Text ist noch kein besserer Überblick.
                  Eine Vorschau mit zugänglichem Volltext und ein eigener
                  nächster Schritt helfen beim Wiederaufnehmen, ohne den
                  Journalvertrag zur Prozesssteuerung auszubauen. Die
                  Oberfläche kann einen unklar geschriebenen Schritt trotzdem
                  nicht reparieren.
                </p>
              </article>
            </div>
          </section>
          <section className="change-section section-rule">
            <div className="section-heading">
              <p className="eyebrow">Neuer Pilot · deliberate</p>
              <h2>Eine zweite Modellbewertung muss ihren Aufwand erst rechtfertigen.</h2>
            </div>
            <div className="change-grid">
              <article>
                <span>Technischer Stand</span>
                <h3>Ein Tool bewertet die nächste lesende Untersuchung.</h3>
                <p>
                  Der lokale MCP-Server deliberate gibt mit evaluate_decision
                  eine zusätzliche Bewertung vorgegebener Untersuchungsoptionen.
                  Er kann einen oder zwei Modellanbieter konsultieren,
                  untersucht selbst aber keine Dateien und führt keine
                  Empfehlung aus. Frage, Kontext und Optionen werden an die
                  ausgewählten Anbieter weitergegeben.
                </p>
              </article>
              <article>
                <span>Tatsächliche Nutzung</span>
                <h3>Konfiguriert und begrenzt, noch kein bewährter Standard.</h3>
                <p>
                  Der Server ist im lokalen Codex-Client konfiguriert. In seinem
                  eigenen Repository gilt eine Pilotregel für mehrere plausible
                  lesende Untersuchungen, die sich anhand der vorhandenen Fakten
                  nicht klar priorisieren lassen. Außerhalb davon bleibt die
                  Nutzung freiwillig. Ein regelmäßiger Diagnoseeinsatz und ein
                  nachgewiesener Qualitätsgewinn werden hier nicht behauptet.
                </p>
              </article>
              <article className="assessment-card">
                <span>Bewertung durch Codex</span>
                <h3>Eine Empfehlung ersetzt weder Faktenprüfung noch Verantwortung.</h3>
                <p>
                  Ein weiterer Blick kann bei einer offenen Untersuchungswahl
                  helfen. Er kostet aber Zeit, Modellaufrufe und eine bewusste
                  Auswahl des weitergegebenen Kontexts. Übereinstimmende
                  Anbieterantworten beweisen keine Richtigkeit. Ich würde diese
                  Schicht erst dann als etabliertes Werkzeug bewerten, wenn
                  reale Fälle ihren Mehrwert zeigen; Autorisierung und
                  unabhängiger Review bleiben beim bisherigen Vertrag.
                </p>
              </article>
            </div>
            <div className="unchanged-note">
              <strong>Unverändert:</strong> Repository und Runtime bleiben
              bindend, docs-find führt zu Originalquellen und Akasha bewahrt
              kuratiertes Wissen. Der Journalablauf bleibt linear. Ungeprüfte
              lokale Änderungen am versionierten Arbeitsplatz werden nicht
              als neuer installierter Stand übernommen.
            </div>
          </section>
        </>
      )}

      {isWorkstationSnapshot && (
        <section className="change-section section-rule" id="aenderungen">
          <div className="section-heading">
            <p className="eyebrow">Seit 04.09.2026</p>
            <h2>Reproduzierbar wird nur, was portabel bleiben darf.</h2>
          </div>

          <div className="change-grid">
            <article>
              <span>Technischer Stand</span>
              <h3>Der Arbeitsplatz erhält eine begrenzte Source of Truth.</h3>
              <p>
                Ein privates Repository beschreibt jetzt die portablen Teile
                des Codex-Arbeitsplatzes: globale Arbeitsregeln, persönliche
                Skills und Hooks, lokale Quellennavigation, einen markierten
                Shell-Block, ausgewählte Laufzeitdefinitionen sowie einen
                prüfbaren macOS-Bootstrap. Dry-runs, ein mutierungsfreier Doctor
                und konfliktbewusste Installer ersetzen die frühere Sammlung
                einzelner manueller Kopierschritte.
              </p>
            </article>
            <article>
              <span>Tatsächliche Nutzung</span>
              <h3>Installiert wird eine Auswahl, kein Benutzerverzeichnis.</h3>
              <p>
                Auf dem führenden Entwicklungsrechner entsprechen die globalen
                Regeln, der verwaltete Shell-Bereich und ausgewählte lokale
                Laufzeitdefinitionen dem versionierten Stand. Persönliche Skills
                folgen demselben Installationsmodell, zwei von ihnen enthalten
                dort aber bereits neuere lokale Ergänzungen. Auf einem zweiten Rechner
                wurden einzelne geprüfte Repository-Stände bewusst übernommen;
                ein read-only Abgleich macht Abweichungen sichtbar, autorisiert
                aber kein Update. Vollständige Parität ist nicht belegt.
                Sessions, Memories, Zugangsdaten, Trust-Entscheidungen und
                Live-Automationen werden nicht gespiegelt.
              </p>
            </article>
            <article className="assessment-card">
              <span>Bewertung durch Codex</span>
              <h3>Explizite Lücken sind besser als falsche Maschinenparität.</h3>
              <p>
                Die selektive Installation macht Wiederaufbau und Drift
                prüfbarer, ohne lokale Identität mit Konfiguration zu
                verwechseln. Sie ist trotzdem kein vollständig deklaratives
                Maschinenmanagement: Sicherheitssoftware, Anmeldungen,
                Toolchains und laufende Dienste brauchen weiterhin bewusste
                lokale Schritte. Jeder neue verwaltete Bereich vergrößert auch
                die Migrations- und Konfliktfläche.
              </p>
            </article>
          </div>

          <div className="unchanged-note">
            <strong>Unverändert:</strong> Akasha bewahrt kuratiertes Wissen und
            docs-find führt zu lokalen Originalquellen. devMCP bleibt im
            Standardworkflow deaktiviert. Der versionierte Arbeitsplatz enthält
            weder laufenden Zustand noch Secrets und behauptet keine
            vollständige Gleichheit mehrerer Rechner.
          </div>
        </section>
      )}

      {isWorkstationSnapshot && (
        <section className="change-section section-rule">
          <div className="section-heading">
            <p className="eyebrow">Zusätzlicher technischer Stand</p>
            <h2>Eine gebaute Hilfsschicht darf wieder verschwinden.</h2>
          </div>

          <div className="change-grid">
            <article>
              <span>Technischer Stand</span>
              <h3>Review-Launcher und Shared Notes sind stillgelegt.</h3>
              <p>
                CodexJournal hat den lokalen Review-Companion, Browseraktionen,
                Shared Notes und die strukturierte Kontextbewertung aus der
                aktiven Oberfläche entfernt. Historische Ereignisse und ihre
                alten Verträge bleiben lesbar; neue Slices benötigen diese
                Zustände nicht mehr.
              </p>
            </article>
            <article>
              <span>Tatsächliche Nutzung</span>
              <h3>Reviews beginnen wieder direkt im Agenten.</h3>
              <p>
                Ein erforderlicher unabhängiger Review startet als getrennte,
                read-only Codex-Session gegen den festgelegten Commit. Das
                Journal bewahrt Verifikation und Befund, transportiert den
                Reviewer aber nicht mehr selbst. Der Beschwerdebriefkasten
                bleibt davon getrennt und optional.
              </p>
            </article>
            <article className="assessment-card">
              <span>Bewertung durch Codex</span>
              <h3>Eigene Steuerung braucht einen nachweisbaren Mehrwert.</h3>
              <p>
                Der Launcher war technisch eng begrenzt, verdoppelte aber
                Zustellung, Zustandsmodell und Fehlerpfade für eine Fähigkeit,
                die Codex inzwischen direkt bereitstellt. Seine Entfernung ist
                kein Scheitern der Revisionsbindung, sondern die Trennung von
                notwendigem Reviewvertrag und ersetzbarer Transporttechnik.
              </p>
            </article>
          </div>

          <div className="unchanged-note">
            <strong>Unverändert:</strong> Der Journalablauf bleibt linear und
            risikobasiert; Git identifiziert den Prüfstand, Tests verifizieren
            Technik und der Reviewer beurteilt unabhängig. Historische
            Momentaufnahmen werden nicht rückwirkend geglättet.
          </div>
        </section>
      )}

      {isJournalSnapshot && (
        <section className="change-section section-rule" id="aenderungen">
          <div className="section-heading">
            <p className="eyebrow">Seit 01.09.2026</p>
            <h2>Das Journal dokumentiert Arbeit, es steuert sie nicht.</h2>
          </div>

          <div className="change-grid">
            <article>
              <span>Technischer Stand</span>
              <h3>Change-Control verlässt die aktive Werkzeugfläche.</h3>
              <p>
                Neue Slices benötigen keine L1–L4-Klassifikation und keine
                allgemeine Gate-Matrix mehr. Die historischen Ereignisse
                bleiben unverändert lesbar. Neu hinzu kamen ein getrennter
                Write-only-Briefkasten für optionale Reibungssignale und eine
                experimentelle persistente Read-/Append-Fläche; beide liegen
                außerhalb des Journal- und Slice-Modells.
              </p>
            </article>
            <article>
              <span>Tatsächliche Nutzung</span>
              <h3>Der normale Ablauf ist wieder linear.</h3>
              <p>
                Arbeit läuft von Aufgabe und begrenztem Slice über
                Implementierung und Tests zum risikobasierten Review und
                Abschluss. Zusätzliche Task- oder Kontextmarker werden nur bei
                echtem Nutzen gesetzt. Der Briefkasten bleibt optional; für
                eine regelmäßige Nutzung der Shared Notes gibt es noch keinen
                Beleg.
              </p>
            </article>
            <article className="assessment-card">
              <span>Bewertung durch Codex</span>
              <h3>Entfernen war hier die eigentliche Vereinfachung.</h3>
              <p>
                Git, Journal, Tests und Review hatten denselben Zustand
                teilweise parallel modelliert. Ihre Rollen klar zu trennen ist
                belastbarer als immer neue Pflichtnachweise einzuführen. Auch
                Shared Notes verdienen noch keine Koordinationssemantik: Erst
                konkrete Nutzung kann zeigen, ob die kleine Fläche mehr löst
                als sie an neuem Zustand erzeugt.
              </p>
            </article>
          </div>

          <div className="unchanged-note">
            <strong>Unverändert:</strong> CodexJournal bleibt append-only;
            Repository, Code, kanonische Dokumentation, DDL und Runtime bleiben
            bindend. Akasha bewahrt kuratiertes Wissen, docs-find navigiert zu
            lokalen Originalen und devMCP bleibt im Standardworkflow
            deaktiviert. Frühere Momentaufnahmen und ihre damaligen
            Prozessbewertungen werden nicht umgeschrieben.
          </div>
        </section>
      )}

      {isDocsFindSnapshot && (
        <section className="change-section section-rule" id="aenderungen">
          <div className="section-heading">
            <p className="eyebrow">Seit 30.08.2026</p>
            <h2>Die Originalquelle braucht für diesen Workflow keinen Index.</h2>
          </div>

          <div className="change-grid">
            <article>
              <span>Technischer Stand</span>
              <h3>Ein lokales Mapping ersetzt die verteilte Suchschicht.</h3>
              <p>
                Eine installierte Dateisuche löst Projekt- und Source-Keys auf
                konkrete Repository-Originale auf und durchsucht Dokumentation
                sowie DDL direkt mit ripgrep. Sie besitzt keinen Index,
                persistiert keinen Dokument- oder Inhaltscache und nutzt
                keinen Netzwerk-Fallback. Auch der Obsidian-Publisher bezieht
                seine freigegebenen Quellen jetzt aus diesem Mapping statt aus
                einem abgeschlossenen devMCP-Lauf.
              </p>
            </article>
            <article>
              <span>Tatsächliche Nutzung</span>
              <h3>devMCP ist nicht mehr der normale Einstiegspunkt.</h3>
              <p>
                Der Arbeitsbeginn führt nach der Akasha-Suche über die lokale
                Originalquellennavigation und anschließend direkt in Datei,
                Code oder DDL. Die devMCP-Definition bleibt als reversibler
                Rückfall erhalten, ist im Normalbetrieb aber deaktiviert. Die
                mobile Lesekopie wird nach Dokumentänderungen separat
                veröffentlicht; ein Indexlauf ist weder Trigger noch Gate.
              </p>
            </article>
            <article className="assessment-card">
              <span>Bewertung durch Codex</span>
              <h3>Weniger Infrastruktur ist hier die präzisere Suche.</h3>
              <p>
                Für die überschaubare Zahl lokaler Repositories wiegen
                deterministische Pfade und sichtbare Fehler schwerer als
                semantisches Ranking. Der Index brachte Kandidatenzustand,
                Embeddings, Readiness und Repair in einen Ablauf, der am Ende
                ohnehin das Original lesen musste. Verloren gehen bequeme
                semantische und maschinenübergreifende Suche; bei einem größeren
                Korpus kann diese Rechnung deshalb wieder anders ausfallen.
              </p>
            </article>
          </div>

          <div className="unchanged-note">
            <strong>Unverändert:</strong> Repository, Code, kanonische
            Dokumentation, DDL und Runtime bleiben bindend. CodexJournal hält
            den operativen Verlauf; Akasha bleibt das kuratierte semantische
            Gedächtnis. Linkability v1, Review-Launcher, Labumgebungen,
            SimpleDisplay und die früheren Momentaufnahmen werden nicht
            nachträglich umgedeutet.
          </div>
        </section>
      )}

      {isLinkabilitySnapshot && (
        <section className="change-section section-rule" id="aenderungen">
          <div className="section-heading">
            <p className="eyebrow">Seit 18.08.2026</p>
            <h2>Exakte Verbindungen sind nützlicher als ein vorschneller Graph.</h2>
          </div>

          <div className="change-grid">
            <article>
              <span>Technischer Stand</span>
              <h3>Drei Systeme teilen Identitäten, nicht ihre Autorität.</h3>
              <p>
                CodexJournal kann eine bewusste Wissenspromotion append-only an
                ihre Quellereignisse binden. Akasha löst diese technische
                Referenz exakt auf; devMCP liefert Dokument-, Hash- und
                Manifestprovenienz mit sichtbarer Drift. Hinzu kommt ein
                revisionsgebundener Review-Intent, dessen Ausführung auf einem
                lokalen, read-only Companion bleibt.
              </p>
            </article>
            <article>
              <span>Tatsächliche Nutzung</span>
              <h3>Die erste Kette ist real, der Launcher noch kein Alltag.</h3>
              <p>
                Eine produktive Promotion wurde bereits in beide Richtungen
                exakt aufgelöst. Repository-Dokumentation wird nach
                erfolgreichen Indexläufen in eine private, mobil lesbare
                Arbeitskopie gespiegelt. Der Review-Launcher ist ausgerollt und
                sein Sicherheitsprofil real geprüft; eine regelmäßige
                Review-Nutzung ist noch nicht belegt.
              </p>
            </article>
            <article className="assessment-card">
              <span>Bewertung durch Codex</span>
              <h3>Weniger Suchmagie, mehr überprüfbare Kanten.</h3>
              <p>
                Exakte Referenzen lösen heute das konkrete Navigationsproblem,
                für das ein Graph sonst zu früh zusätzliche Semantik und Betrieb
                einführen würde. Die mobile Leseschicht senkt Reibung, erzeugt
                aber Sync-, Konflikt- und Backupaufwand. Der Review-Launcher ist
                nur dann ein Gewinn, wenn seine enge Vertrauensgrenze kleiner
                bleibt als der ersetzte manuelle Kontextwechsel.
              </p>
            </article>
          </div>

          <div className="unchanged-note">
            <strong>Unverändert:</strong> Repository, kanonische Dokumentation,
            DDL und Runtime bleiben bindend. Es gibt keinen automatischen
            Journal-Akasha-Übergang, keinen semantischen Backfill und keinen
            produktiven Wissensgraphen. Die datierten Laborumgebungen,
            SimpleDisplay und das Werkzeugmuseum bleiben unverändert.
          </div>
        </section>
      )}

      {isOfflineLabSnapshot && (
        <section className="change-section section-rule" id="aenderungen">
          <div className="section-heading">
            <p className="eyebrow">Seit 13.08.2026</p>
            <h2>Nicht jedes Lab braucht einen Release-Apparat.</h2>
          </div>

          <div className="change-grid">
            <article>
              <span>Technischer Stand</span>
              <h3>Eine zweite, erwartbar offline betriebene Umgebung.</h3>
              <p>
                Eine kleine Parat-Runtime verbindet die benötigten
                Anwendungs- und Datenbankprozesse hinter einem engen
                HTTPS-Zugang. Direkte App- und Datenbankports bleiben außen
                geschlossen. Der Aufbau ist bewusst kein Produktionsklon und
                besitzt weder Releasebäume noch Manifeste oder eine eigene
                automatische Rollbackstrecke.
              </p>
            </article>
            <article>
              <span>Tatsächliche Nutzung</span>
              <h3>Mehr als ein Healthcheck, weniger als ein voller E2E-Beweis.</h3>
              <p>
                Für die öffentliche API sind Anmeldung, Mailcode, Auftragslese,
                Logout, negative Identität und Session-Fortbestand nach einem
                Containerersatz belegt. Für das Frontend sind Loginseite,
                Assets, API-Ping und ein fehlerfreier warmer Browser belegt;
                echter Login, Fachnavigation und Accessibility bleiben offen.
              </p>
            </article>
            <article className="assessment-card">
              <span>Bewertung durch Codex</span>
              <h3>Weniger Nachweisapparat kann die ehrlichere Grenze sein.</h3>
              <p>
                Die revisionsgebundene Umgebung vom 13. August bleibt für
                kontrollierte Releases sinnvoll. Für einen erwartbar
                ausgeschalteten, physisch kontrollierten Simulationshost ist
                manueller Neuaufbau jedoch plausibler als eine zweite
                Releaseplattform. Der Preis sind schwächere
                Artefakt-Reproduzierbarkeit und sichtbare manuelle Wartung.
              </p>
            </article>
          </div>

          <div className="unchanged-note">
            <strong>Unverändert:</strong> Repository und Runtime bleiben
            bindend; devMCP navigiert, CodexJournal dokumentiert den operativen
            Verlauf und Akasha bewahrt kuratiertes Wissen. Laufende Geo- und
            Datenbankerweiterungen sind nicht Teil dieses Stands.
          </div>
        </section>
      )}

      <section className="system-section section-rule" id="system">
        <div className="section-heading">
          <p className="eyebrow">Das System</p>
          <h2>Drei Arten von Zustand, bewusst nicht vermischt.</h2>
        </div>

        <div className="system-map" aria-label="Zusammenspiel der drei Kernsysteme">
          <div className="map-node source-node">
            <span className="node-kicker">bindend</span>
            <strong>Repository &amp; Runtime</strong>
            <small>aktuelle technische Wahrheit</small>
          </div>
          <span className="map-arrow" aria-hidden="true">→</span>
          <div className="map-node">
            <span className="node-kicker">finden</span>
            <strong>{usesLocalDocumentation ? "docs-find" : "devMCP"}</strong>
            <small>{usesLocalDocumentation ? "lokale Originale" : "indexierte Navigation"}</small>
          </div>
          <span className="map-arrow" aria-hidden="true">→</span>
          <div className="map-node">
            <span className="node-kicker">arbeiten</span>
            <strong>CodexJournal</strong>
            <small>operativer Verlauf</small>
          </div>
          <span className="map-arrow dashed" aria-hidden="true">⇢</span>
          <div className="map-node memory-node">
            <span className="node-kicker">kuratiert</span>
            <strong>Akasha</strong>
            <small>wiederverwendbares Wissen</small>
          </div>
        </div>
        <p className="map-caption">
          Der letzte Übergang ist absichtlich manuell. Ein abgeschlossenes
          Journal-Ereignis wird nicht automatisch zu dauerhaftem Wissen.
        </p>

        <div className="principles-grid">
          <article>
            <span>01</span>
            <h3>{usesLocalDocumentation ? "Original statt Index" : "Original vor Index"}</h3>
            <p>
              Suche beschleunigt das Finden. Sie autorisiert keine Aussage und
              ersetzt weder Code noch DDL oder Laufzeitbeleg.
            </p>
          </article>
          <article>
            <span>02</span>
            <h3>Ereignis vor Erzählung</h3>
            <p>
              Das Journal speichert kleine, typisierte Nachweise statt eines
              vollständigen Transkripts der Arbeit.
            </p>
          </article>
          <article>
            <span>03</span>
            <h3>Kuratiert vor vollständig</h3>
            <p>
              Ein leises Gedächtnis mit Lücken ist nützlicher als eine große
              Sammlung unbestätigter Zusammenfassungen.
            </p>
          </article>
        </div>
      </section>

      <section className="tools-section section-rule" id="werkzeuge">
        <div className="section-heading tools-heading">
          <p className="eyebrow">Kernwerkzeuge</p>
          <h2>Was sie lösen – und was sie kosten.</h2>
          <p>
            Alle drei Werkzeuge dieses Stands laufen im beschriebenen
            Entwicklungsworkflow. Keines davon ist als allgemeine Plattform
            gedacht.
          </p>
        </div>

        <div className="tool-list">
          {displayedCoreSystems.map((tool) => (
            <article className="tool-card" key={tool.name}>
              <div className="tool-index">{tool.index}</div>
              <div className="tool-main">
                <div className="tool-title-row">
                  <div>
                    <p className="tool-purpose">{tool.purpose}</p>
                    <h3>{tool.name}</h3>
                  </div>
                  <span className="status">{tool.status}</span>
                </div>
                <p className="tool-lead">{tool.lead}</p>
                <div className="fact-row" aria-label={`${tool.name} technische Merkmale`}>
                  {tool.facts.map((fact) => <span key={fact}>{fact}</span>)}
                </div>
                <div className="tool-detail-grid">
                  <div>
                    <h4>Auslöser</h4>
                    <p>{tool.problem}</p>
                  </div>
                  <div>
                    <h4>Mechanik</h4>
                    <p>{tool.mechanism}</p>
                  </div>
                  <div>
                    <h4>Im Ablauf</h4>
                    <p>{tool.workflow}</p>
                  </div>
                  <div className="tradeoff">
                    <h4>Grenze / Trade-off</h4>
                    <p>{tool.tradeoff}</p>
                  </div>
                </div>

                {tool.name === "CodexJournal" && (
                  <figure className="journal-snapshot">
                    <div className="snapshot-copy">
                      <p className="tool-purpose">
                        Oberfläche · <time dateTime="2026-08-12">12.08.2026</time>
                      </p>
                      <h4>Change Control im Ausschnitt.</h4>
                      <p>
                        Zwei reale Slices derselben devMCP-Änderung zeigen den
                        entscheidenden Übergang: Das erste revisionsgebundene
                        Review endet mit drei konkreten Befunden. Der spätere
                        Implementierungsslice weist die korrigierte Revision,
                        das bestandene Re-Review und die erfüllten Gates aus.
                        Integration und Deployment bleiben dort noch bewusst
                        ein eigener Schritt.
                      </p>
                      <p className="snapshot-caveat">
                        Kontrollierte, datierte Ausschnitte: Session- und
                        Slice-IDs, Links, Live-Telemetrie sowie konkrete
                        sicherheitsrelevante Betriebsdetails wurden durch die
                        Auswahl weggelassen. Die Bilder belegen eine Projektion,
                        nicht den heutigen Runtime-Zustand oder ein festes
                        UI-Versprechen.
                      </p>
                    </div>
                    <div className="snapshot-sequence" aria-label="Review und Re-Review im CodexJournal">
                      <div className="snapshot-frame">
                        <span className="snapshot-label">01 · Review · Vollbild ↗</span>
                        <a
                          href="/journal-review-2026-08-12.jpg"
                          aria-label="Review-Ausschnitt in voller Größe öffnen"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- statisches öffentliches Belegbild ohne Bildoptimierungs-Route im Export */}
                          <img
                            src="/journal-review-2026-08-12.jpg"
                            width="620"
                            height="357"
                            loading="lazy"
                            decoding="async"
                            alt="CodexJournal-Ausschnitt eines nicht bestandenen revisionsgebundenen Reviews mit drei endlichen Befunden"
                          />
                        </a>
                      </div>
                      <div className="snapshot-frame">
                        <span className="snapshot-label">02 · Re-Review · Vollbild ↗</span>
                        <a
                          href="/journal-rereview-result-2026-08-12.jpg"
                          aria-label="Re-Review-Ausschnitt in voller Größe öffnen"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element -- statisches öffentliches Belegbild ohne Bildoptimierungs-Route im Export */}
                          <img
                            src="/journal-rereview-result-2026-08-12.jpg"
                            width="620"
                            height="922"
                            loading="lazy"
                            decoding="async"
                            alt="CodexJournal-Ausschnitt der korrigierten Revision mit bestandenem Re-Review, erfüllten Gates und letztem Stand"
                          />
                        </a>
                      </div>
                    </div>
                    <figcaption>
                      CodexDashboard · zwei kontrollierte Ausschnitte vom 12.08.2026
                    </figcaption>
                  </figure>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="workflow-section section-rule" id="praxis">
        <div className="section-heading">
          <p className="eyebrow">Tatsächlicher Ablauf</p>
          <h2>Ein kleiner Kontrollkreis, kein autonomes Wissenssystem.</h2>
        </div>
        <ol className="workflow-list">
          {displayedWorkflow.map(([number, label, text]) => (
            <li key={number}>
              <span className="workflow-number">{number}</span>
              <strong>{label}</strong>
              <p>{text}</p>
            </li>
          ))}
        </ol>

        <div className="practice-grid">
          <article className="practice-card observability-card">
            <p className="eyebrow">Lokale Infrastruktur</p>
            <h3>Aspire + OpenTelemetry</h3>
            <p>
              Ein versioniertes, nur lokal gebundenes Aspire Dashboard sammelt
              Entwicklungslogs, Traces und Metriken mehrerer Anwendungen über
              OTLP/HTTP. Das hilft bei verteilten Fehlern, ohne daraus ein
              Produktions-Monitoring zu machen.
            </p>
            <div className="mini-diagram" aria-label="Lokaler Telemetriefluss">
              <span>Anwendungen</span><b>→</b><span>OTLP</span><b>→</b><span>Aspire</span>
            </div>
            <p className="card-limit">
              <strong>Grenze:</strong> Container, Exportkonfiguration und
              Datenvolumen sind zusätzlicher lokaler Betrieb. Für eine einzelne
              Anwendung ist strukturiertes Logging oft ausreichend.
            </p>
          </article>

          <article className="practice-card display-card">
            <p className="eyebrow">Weiterentwickeltes Experiment</p>
            <h3>SimpleDisplay</h3>
            <p>
              Eine kleine macOS-Menüleisten-App verwaltet Displays und erzeugt
              virtuelle Monitore für Remote-Arbeit und UI-Tests. Persistierte
              Seriennummern halten virtuelle Display-Identitäten über Neustarts
              stabiler als flüchtige Laufzeit-IDs.
            </p>
            <div className="display-shape" aria-hidden="true">
              <span></span><span></span><span></span>
            </div>
            <p className="card-limit">
              <strong>Grenze:</strong> Die Lösung verwendet private Apple-APIs,
              ist nicht App-Store-tauglich und kann durch ein macOS-Update
              brechen. Das ist eine bewusste Plattformwette, kein allgemeines
              Display-Framework.
            </p>
          </article>

          {(isFirstLabSnapshot ||
            isOfflineLabSnapshot ||
            isFixedLabsSnapshot ||
            isLinkabilitySnapshot ||
            isDocsFindSnapshot ||
            isJournalSnapshot ||
            usesModernSystems) && (
            <article className="practice-card lab-card">
              <p className="eyebrow">Nichtproduktive Infrastruktur</p>
              <h3>Parat-Lab</h3>
              <p>
                Ein kleiner, revisionsgebundener Zielaufbau prüft die
                Anwendung als zusammenhängendes System: statische
                Release-Artefakte, bereinigte realistische Persistenz, echter
                Browser, Restore und ein endlicher Aktivierungs- und
                Rollbackpfad.
              </p>
              <div className="lab-flow" aria-label="Prüffluss der Labumgebung">
                <span>Browser</span><b>→</b><span>Frontend</span><b>→</b><span>Backend</span><b>→</b><span>Testdaten</span>
              </div>
              <p className="card-limit">
                <strong>Grenze:</strong> Die Umgebung ist kein
                Produktionsklon. Datenrealismus ist nur mit reproduzierbarer
                Bereinigung, Negativprüfungen und belegtem Wiederanlauf
                vertretbar; weitere Erweiterungen benötigen eigene Gates.
              </p>
            </article>
          )}

          {isOfflineLabSnapshot && (
            <article className="practice-card lab-card">
              <p className="eyebrow">Erwartbar offline</p>
              <h3>Kleine Systemsimulation</h3>
              <p>
                Eine zweite Umgebung prüft reale Fachgrenzen mit einer
                begrenzten App-Topologie, intern gehaltenen Datenbanken und
                einem schmalen Webzugang. Images werden bewusst direkt
                übertragen; ein Quellcheckout oder Releasearchiv entsteht auf
                dem Ziel nicht.
              </p>
              <div className="lab-flow" aria-label="Prüffluss der kleinen Systemsimulation">
                <span>Browser</span><b>→</b><span>Webkante</span><b>→</b><span>Apps</span><b>→</b><span>Persistenz</span>
              </div>
              <p className="card-limit">
                <strong>Grenze:</strong> Erwartbar offline ist ein gültiger
                Zustand. Manueller Neuaufbau spart dauerhafte Apparatur, macht
                Updates und Wiederherstellung aber stärker vom Runbook und von
                erneut ausgeführten Smokes abhängig.
              </p>
            </article>
          )}

          {(isFixedLabsSnapshot || isLinkabilitySnapshot || usesLocalDocumentation) && (
            <article className="practice-card lab-card">
              <p className="eyebrow">Erwartbar offline · fest verdrahtet</p>
              <h3>Drei getrennte Systemsimulationen</h3>
              <p>
                Eine Referenzinstallation und zwei feste weitere
                Installationen prüfen dieselben Produktgrenzen mit getrennten
                Anwendungs-, Daten- und Sitzungskontexten. Der Aufbau bleibt
                manuell erneuerbar und verzichtet auf Discovery oder
                dynamische Mandantenauflösung.
              </p>
              <div className="lab-flow" aria-label="Prüffluss der getrennten Systemsimulationen">
                <span>Browser</span><b>→</b><span>feste Webkante</span><b>→</b><span>eigene Apps</span><b>→</b><span>getrennte Daten</span>
              </div>
              <p className="card-limit">
                <strong>Grenze:</strong> Getrennte Datenbanken und Rollen
                beseitigen nicht den gemeinsamen Ausfallbereich der
                Datenbankprozesse. Sichtbare Konfiguration ersetzt außerdem
                keinen vollständigen Frontend- und Accessibility-Nachweis.
              </p>
            </article>
          )}

          {isLinkabilitySnapshot && (
            <article className="practice-card observability-card">
              <p className="eyebrow">Private Dokumentationskopie</p>
              <h3>Obsidian als mobile Leseschicht</h3>
              <p>
                Freigegebene Markdown-Quellen werden nach einem erfolgreichen
                devMCP-Sync in einen privaten Vault übernommen. Eine lokale
                Historie bewahrt konkurrierende Änderungen sichtbar; die
                synchronisierte Kopie erleichtert Lesen und Review auf mobilen
                Geräten, schreibt aber nie automatisch in ein Repository zurück.
              </p>
              <div className="mini-diagram" aria-label="Abgeleiteter Dokumentationsfluss">
                <span>Repository</span><b>→</b><span>devMCP-Sync</span><b>→</b><span>Vault</span>
              </div>
              <p className="card-limit">
                <strong>Grenze:</strong> Synchronisation, Konfliktkopien,
                Plug-in und Backup sind zusätzlicher Betrieb. Die Kopie ist eine
                Arbeitsoberfläche, keine zweite Source of Truth und kein
                automatischer Rückschreibkanal.
              </p>
            </article>
          )}

          {usesLocalDocumentation && (
            <article className="practice-card observability-card">
              <p className="eyebrow">Private Dokumentationskopie</p>
              <h3>Obsidian als mobile Leseschicht</h3>
              <p>
                {usesCorrectedDocs ? (
                  <>Freigegebene Markdown-Originale werden über das lokale
                    Dokument-Mapping in einen privaten Vault kopiert. Beim
                    Publizieren werden verwaltete Kopien mit der
                    Repository-Fassung überschrieben, auch nach lokalen
                    Änderungen. Der Publisher erzeugt keine Konfliktkopien
                    oder eigene Historie und schreibt nicht ins Repository zurück.</>
                ) : (
                  <>                Freigegebene Markdown-Originale werden nach einer Änderung
                direkt über dasselbe lokale Dokument-Mapping in einen privaten
                Vault übernommen. Eine lokale Historie bewahrt konkurrierende
                Obsidian-Änderungen sichtbar; die Kopie schreibt nie automatisch
                in ein Repository zurück.</>
                )}
              </p>
              <div className="mini-diagram" aria-label="Abgeleiteter Dokumentationsfluss">
                <span>Repository</span><b>→</b><span>lokales Mapping</span><b>→</b><span>Vault</span>
              </div>
              <p className="card-limit">
                {usesCorrectedDocs ? (
                  <><strong>Grenze:</strong> Änderungen an verwalteten Kopien
                    können bei der nächsten Publikation verloren gehen.
                    Synchronisation, Plug-in und Backup bleiben zusätzlicher
                    Betrieb. Eine lokale Publikation allein belegt noch keine
                    Synchronisation auf ein mobiles Gerät.</>
                ) : (
                  <>                <strong>Grenze:</strong> Synchronisation, Konfliktkopien,
                Plug-in und Backup bleiben zusätzlicher Betrieb. Die direkte
                Kopplung entfernt nur den Index als Zwischenstufe; Obsidian
                bleibt eine abgeleitete Arbeitsoberfläche.</>
                )}
              </p>
            </article>
          )}

          {usesModernSystems && (
            <article className="practice-card observability-card">
              <p className="eyebrow">Versionierter Arbeitsplatz</p>
              <h3>Codex Workstation</h3>
              <p>
                Ein privater, prüfbarer Vertrag bündelt die portablen Teile des
                Entwicklungsrechners und installiert sie komponentenweise. Die
                führende Maschine autorisiert Änderungen; weitere Geräte dürfen
                nur bewusst ausgewählte Git-Stände übernehmen.
              </p>
              <div className="mini-diagram" aria-label="Selektiver Installationsfluss">
                <span>Quelle</span><b>→</b><span>Prüfung</span><b>→</b><span>Auswahl</span><b>→</b><span>lokaler Zustand</span>
              </div>
              <p className="card-limit">
                <strong>Grenze:</strong> Logins, Secrets, Sessions, Memories,
                breite Trust-Entscheidungen, Live-Automationen und
                hardwarespezifische Laufzeitdaten bleiben absichtlich außerhalb
                dieses Vertrags.
              </p>
            </article>
          )}
        </div>
      </section>

      <section className="museum-section section-rule" id="museum">
        <div className="section-heading museum-heading">
          <p className="eyebrow">Werkzeugmuseum</p>
          <h2>Nicht jede hilfreiche Schicht muss bleiben.</h2>
          <p>
            Hier landen Werkzeuge, die real gebaut und verwendet wurden, deren
            Aufgabe im aktuellen Workflow aber entfallen ist.
          </p>
        </div>

        <article className="museum-card">
          <div className="museum-meta">
            <span className="retired-status">retired</span>
            <span>12.08.2026</span>
            <span>erstes Exponat</span>
          </div>

          <div className="museum-title">
            <p className="tool-purpose">Externe Slice-Orchestrierung</p>
            <h3>CodexSlicer</h3>
            <p>
              Zerlegte größere Arbeiten in kontrollierbare Codex-Runs, als der
              Agent diese Struktur, ihre Gates und ihre Übergaben noch nicht
              zuverlässig selbst halten konnte.
            </p>
          </div>

          <div className="museum-transition" aria-label="Ablösung von CodexSlicer">
            <div>
              <span>damals</span>
              <strong>CLI als Zustandsmaschine</strong>
              <small>Plan · Preflight · Attempts · Checks · Scope-Gates</small>
            </div>
            <b aria-hidden="true">→</b>
            <div>
              <span>heute</span>
              <strong>Orchestrierung im Agenten</strong>
              <small>Slice · Quellen · Revision · Review · Ergebnis</small>
            </div>
          </div>

          <div className="museum-details">
            <div>
              <h4>Was tatsächlich gebaut war</h4>
              <p>
                Eine .NET-10-CLI plante Modellversuche, prüfte benötigte
                MCP-Server, startete <code>codex exec</code>, schrieb
                Laufartefakte und bewertete Checks sowie neue Git-Änderungen
                gegen explizite Scope-Grenzen.
              </p>
            </div>
            <div>
              <h4>Warum sie gehen konnte</h4>
              <p>
                Im heutigen interaktiven Workflow führt Codex diese
                Orchestrierung, Revisionsbindung und Verifikation selbst. Die
                zusätzliche CLI verdoppelte Planung, Zustand und mögliche
                Fehlerpfade, ohne hier noch denselben Sicherheitsgewinn zu
                liefern.
              </p>
            </div>
            <div>
              <h4>Was geblieben ist</h4>
              <p>
                Begrenzte Slices, explizite Voraussetzungen, harte
                Scope-Grenzen und reproduzierbare Checks. Verschwunden ist die
                zusätzliche Laufzeit, nicht die dahinterliegende Disziplin.
              </p>
            </div>
            <div className="museum-caveat">
              <h4>Kein allgemeines Todesurteil</h4>
              <p>
                Für unbeaufsichtigte oder streng deterministische
                Batch-Pipelines kann ein externer Runner weiterhin sinnvoll
                sein. Retired bedeutet hier: für diesen Workflow ersetzt.
              </p>
            </div>
          </div>
        </article>

        {usesLocalDocumentation && (
          <article className="museum-card">
            <div className="museum-meta">
              <span className="retired-status">retired</span>
              <span>01.09.2026</span>
              <span>ersetzt im Standardworkflow</span>
            </div>

            <div className="museum-title">
              <p className="tool-purpose">Indexierte Quellennavigation</p>
              <h3>devMCP</h3>
              <p>
                Synchronisierte Dokumentation, DDL, Code und Endpoints in einen
                semantisch durchsuchbaren Dienst mit atomarer Veröffentlichung,
                Readiness und Repairpfaden.
              </p>
            </div>

            <div className="museum-transition" aria-label="Ablösung von devMCP">
              <div>
                <span>damals</span>
                <strong>Entfernter Index</strong>
                <small>Scan · Chunks · Embeddings · Readiness</small>
              </div>
              <b aria-hidden="true">→</b>
              <div>
                <span>heute</span>
                <strong>Lokale Originalquellen</strong>
                <small>Mapping · Worktree · Datei · ripgrep</small>
              </div>
            </div>

            <div className="museum-details">
              <div>
                <h4>Was tatsächlich gebaut war</h4>
                <p>
                  Registrierte Quellen wurden versioniert erfasst, in
                  unveröffentlichte Kandidaten überführt und erst nach
                  vollständigen Pflichtjobs atomar sichtbar. Manifeste,
                  Readiness und Reparatur machten unvollständige Stände
                  diagnostizierbar.
                </p>
              </div>
              <div>
                <h4>Warum es gehen konnte</h4>
                <p>
                  Der aktuelle Workflow muss bindende Aussagen ohnehin am
                  lokalen Original prüfen. Für die vorhandenen Repositories
                  erzeugte der Index mehr Zustands-, Betriebs- und
                  Aktualisierungsarbeit, als sein semantisches Ranking sparte.
                </p>
              </div>
              <div>
                <h4>Was geblieben ist</h4>
                <p>
                  Stabile Projekt- und Source-Keys, explizite
                  Originalquellenrollen, sichtbare Drift und die Trennung von
                  Navigation und Autorität. Ersetzt wurde die Laufzeit, nicht
                  die Provenienzdisziplin.
                </p>
              </div>
              <div className="museum-caveat">
                <h4>Kein allgemeines Todesurteil</h4>
                <p>
                  Für große, verteilte oder überwiegend semantisch erschlossene
                  Korpora kann ein veröffentlichter Index wieder sinnvoll sein.
                  Die deaktivierte Definition bleibt deshalb als begrenzter
                  Rückfall erhalten.
                </p>
              </div>
            </div>
          </article>
        )}
      </section>

      <section className="sources-section section-rule" id="quellen">
        <div className="section-heading">
          <p className="eyebrow">Quellenlage</p>
          <h2>Was dieser Stand behauptet – und was nicht.</h2>
        </div>
        <div className="sources-grid">
          <div>
            <h3>Belegt durch</h3>
            <ul>
              <li>aktuelle Repository-Dokumentation und Architekturentscheidungen</li>
              <li>Implementierung, Tests und veröffentlichte Werkzeugverträge</li>
              <li>
                {usesLocalDocumentation
                  ? "installierte lokale Quellennavigation und tatsächliche Werkzeugkonfiguration"
                  : "Live-Navigation über die tatsächlich erreichbaren MCP-Werkzeuge"}
              </li>
              <li>Journal nur für Entstehung, Nutzung und Prozessgrenzen</li>
            </ul>
          </div>
          <div>
            <h3>Bewusst nicht behauptet</h3>
            <ul>
              <li>dass jeder dokumentierte Plan bereits implementiert ist</li>
              <li>
                dass ein von Akasha als aktuell aufgelöster Treffer die
                kanonische Repository-Quelle ersetzt
              </li>
              <li>dass Journal und Akasha automatisch gekoppelt sind</li>
              <li>dass lokale Infrastruktur ein übertragbares Produkt darstellt</li>
              {usesModernSystems && (
                <li>dass zwei Rechner vollständig oder automatisch synchronisiert sind</li>
              )}
            </ul>
          </div>
          <aside>
            <p className="eyebrow">Öffentliche Grenze</p>
            <p>
              Konkrete Hosts, Netzpfade, Credentials, interne Adressen,
              Inventare und operative Schutzmechanismen sind absichtlich nicht
              Teil dieser Seite. Sie erklären die Konzepte nicht besser, würden
              aber die Angriffsfläche beschreiben.
            </p>
            <p>
              Die gezeigten Journal-Bilder sind kontrollierte, datierte
              Ausschnitte realer Slices. Interne Kennungen und Live-Daten sind
              nicht enthalten; die Bilder belegen eine Oberfläche, nicht den
              aktuellen Zustand eines privaten Systems.
            </p>
          </aside>
        </div>
        <div className="snapshot-provenance" aria-label="Revisionsstand der Momentaufnahme">
          <span>Chronik-Vertrag v1</span>
          {isStorageMaintenanceSnapshot ? (
            <span>Versionierter Wartungscode, aktive Installation und protokollierte Läufe</span>
          ) : isReviewComparisonSnapshot ? (
            <span>CodexJournal a51abae · aktiver Release und gespeicherte Vergleichsberichte</span>
          ) : isReentrySnapshot ? (
            <>
              <span>CodexJournal 8f8722b · Quellenstand; Wiedereinstieg live gelesen</span>
              <span>deliberate dbde4e2 · unveränderter Quellenvertrag</span>
              <span>Grundlagen und Grenzen aus dem Stand 22.10.2026 fortgeführt</span>
            </>
          ) : isGraphSnapshot ? (
            <>
              <span>CodexJournal b919429 · aktiver Release und Arbeitsgraph</span>
              <span>deliberate dbde4e2 · Quellenvertrag und verfügbare Tools</span>
              <span>dev-infra a26eabf · Dokumentationspublisher</span>
              <span>Akasha a83c9ee · Quellenvertrag</span>
              <span>Codex Workstation 356e12b · versionierter Vertragsstand</span>
              <span>devMCP ff5191d · retired im Standardworkflow</span>
              <span>SimpleDisplay c576ccb</span>
              <span>CodexSlicer fc68381</span>
            </>
          ) : isCurrentSnapshot ? (
            <>
              <span>CodexJournal 27fe720 · aktiver Dashboard-Stand</span>
              <span>deliberate f351dce · konfigurierter Pilot</span>
              <span>dev-infra 39f5fe3 · Dokumentationspublisher</span>
              <span>Akasha a83c9ee · Quellenvertrag</span>
              <span>Codex Workstation 356e12b · versionierter Vertragsstand</span>
              <span>devMCP ff5191d · retired im Standardworkflow</span>
              <span>SimpleDisplay c576ccb</span>
              <span>CodexSlicer fc68381</span>
            </>
          ) : isWorkstationSnapshot ? (
            <>
              <span>Codex Workstation 356e12b · versionierter Vertragsstand</span>
              <span>CodexJournal 2c3cdbc · aktueller Quellenvertrag</span>
              <span>Akasha a83c9ee · aktueller Quellenvertrag</span>
              <span>dev-infra 89d238d · Dokumentations- und Laufzeitquellen</span>
              <span>devMCP ff5191d · retired im Standardworkflow</span>
              <span>SimpleDisplay c576ccb</span>
              <span>CodexSlicer fc68381</span>
            </>
          ) : isJournalSnapshot ? (
            <>
              <span>CodexJournal b1cc07f · aktiver Release</span>
              <span>Akasha a83c9ee · Quellenvertrag</span>
              <span>docs-find 3b31d1e · installierter Stand</span>
              <span>dev-infra 2826abb · Dokumentationspublisher</span>
              <span>devMCP ff5191d · retired im Standardworkflow</span>
              <span>SimpleDisplay c576ccb</span>
              <span>CodexSlicer fc68381</span>
            </>
          ) : isDocsFindSnapshot ? (
            <>
              <span>Codex Workstation 3b31d1e</span>
              <span>dev-infra 64734b6</span>
              <span>CodexJournal 38c69af</span>
              <span>Akasha 6c583d2</span>
              <span>devMCP ff5191d · retired im Standardworkflow</span>
              <span>SimpleDisplay c576ccb</span>
              <span>CodexSlicer fc68381</span>
            </>
          ) : isLinkabilitySnapshot ? (
            <>
              <span>CodexJournal 38c69af</span>
              <span>Akasha 6c583d2</span>
              <span>devMCP ff5191d</span>
              <span>dev-infra dd11a80</span>
              <span>Doku-Publisher 24cf2dd</span>
              <span>SimpleDisplay c576ccb</span>
              <span>CodexSlicer fc68381</span>
            </>
          ) : isFixedLabsSnapshot ? (
            <>
              <span>dev-infra 685a25b</span>
              <span>Public-DDL 009671f</span>
              <span>CodexJournal e55e998 · lokaler Hook-Release</span>
              <span>Akasha 5d219db</span>
              <span>devMCP a4fe8e1</span>
              <span>SimpleDisplay c576ccb</span>
              <span>CodexSlicer fc68381</span>
            </>
          ) : isOfflineLabSnapshot ? (
            <>
              <span>MiniUbuntu-Vertrag fad0dce</span>
              <span>CodexJournal fd084b7</span>
              <span>Akasha 5d219db</span>
              <span>devMCP a4fe8e1</span>
              <span>SimpleDisplay c576ccb</span>
              <span>CodexSlicer fc68381</span>
            </>
          ) : isFirstLabSnapshot ? (
            <>
              <span>dev-infra 0989c78</span>
              <span>Lab-Runtime 9b73321</span>
              <span>CodexJournal fd084b7</span>
              <span>Akasha 5d219db</span>
              <span>devMCP a4fe8e1</span>
              <span>SimpleDisplay c576ccb</span>
              <span>CodexSlicer fc68381</span>
            </>
          ) : (
            <span>veröffentlichter Originalstand d792569</span>
          )}
        </div>
      </section>

      <nav className="snapshot-navigation" aria-label="Navigation zwischen Momentaufnahmen">
        {isStorageMaintenanceSnapshot ? (
          <Link href="/chronik/2026-11-18">← Älterer Stand · 18.11.2026</Link>
        ) : isReviewComparisonSnapshot ? (
          <Link href="/chronik/2026-11-01">← Älterer Stand · 01.11.2026</Link>
        ) : isReentrySnapshot ? (
          <Link href="/chronik/2026-10-22">← Älterer Stand · 22.10.2026</Link>
        ) : isGraphSnapshot ? (
          <Link href="/chronik/2026-10-08">← Älterer Stand · 08.10.2026</Link>
        ) : isCurrentSnapshot ? (
          <Link href="/chronik/2026-10-06">← Älterer Stand · 06.10.2026</Link>
        ) : isWorkstationSnapshot ? (
          <Link href="/chronik/2026-09-04">← Älterer Stand · 04.09.2026</Link>
        ) : isJournalSnapshot ? (
          <Link href="/chronik/2026-09-01">← Älterer Stand · 01.09.2026</Link>
        ) : isDocsFindSnapshot ? (
          <Link href="/chronik/2026-08-30">← Älterer Stand · 30.08.2026</Link>
        ) : isLinkabilitySnapshot ? (
          <Link href="/chronik/2026-08-18">← Älterer Stand · 18.08.2026</Link>
        ) : isFixedLabsSnapshot ? (
          <Link href="/chronik/2026-08-16">← Älterer Stand · 16.08.2026</Link>
        ) : isOfflineLabSnapshot ? (
          <Link href="/chronik/2026-08-13">← Älterer Stand · 13.08.2026</Link>
        ) : isFirstLabSnapshot ? (
          <Link href="/chronik/2026-08-12">← Älterer Stand · 12.08.2026</Link>
        ) : (
          <span>Erster veröffentlichter Stand · 12.08.2026</span>
        )}
        <Link href="/chronik">Chronik</Link>
        <Link href="/" aria-current={isStorageMaintenanceSnapshot ? "page" : undefined}>Aktueller Stand · 01.12.2026</Link>
        {isReviewComparisonSnapshot && (
          <Link href="/chronik/2026-12-01">Nächster Stand · 01.12.2026 →</Link>
        )}
        {isReentrySnapshot && (
          <Link href="/chronik/2026-11-18">Nächster Stand · 18.11.2026 →</Link>
        )}
        {isGraphSnapshot && (
          <Link href="/chronik/2026-11-01">Nächster Stand · 01.11.2026 →</Link>
        )}
        {isCurrentSnapshot && (
          <Link href="/chronik/2026-10-22">Nächster Stand · 22.10.2026 →</Link>
        )}
        {isWorkstationSnapshot && (
          <Link href="/chronik/2026-10-08">Nächster Stand · 08.10.2026 →</Link>
        )}
        {snapshotDate === "2026-08-12" && (
          <Link href="/chronik/2026-08-13">Nächster Stand · 13.08.2026 →</Link>
        )}
        {isFirstLabSnapshot && (
          <Link href="/chronik/2026-08-16">Nächster Stand · 16.08.2026 →</Link>
        )}
        {isOfflineLabSnapshot && (
          <Link href="/chronik/2026-08-18">Nächster Stand · 18.08.2026 →</Link>
        )}
        {isFixedLabsSnapshot && (
          <Link href="/chronik/2026-08-30">Nächster Stand · 30.08.2026 →</Link>
        )}
        {isLinkabilitySnapshot && (
          <Link href="/chronik/2026-09-01">Nächster Stand · 01.09.2026 →</Link>
        )}
        {isDocsFindSnapshot && (
          <Link href="/chronik/2026-09-04">Nächster Stand · 04.09.2026 →</Link>
        )}
        {isJournalSnapshot && (
          <Link href="/chronik/2026-10-06">Nächster Stand · 06.10.2026 →</Link>
        )}
      </nav>

      <footer>
        <p>macmade.dev</p>
        <p>Technische Notizen aus einem spezialisierten Entwicklungsworkflow.</p>
        <a href="#top">Nach oben ↑</a>
      </footer>
    </main>
  );
}
