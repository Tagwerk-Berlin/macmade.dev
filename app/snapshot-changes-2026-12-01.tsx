export default function StorageMaintenanceSnapshotChanges() {
  return (
    <section className="change-section section-rule" id="aenderungen">
      <div className="section-heading">
        <p className="eyebrow">Seit 18.11.2026 · Infrastruktur</p>
        <h2>Speicherpflege wird zur Betriebsroutine.</h2>
      </div>
      <div className="change-grid">
        <article>
          <span>Technischer Stand</span>
          <h3>Für Cache, Logs und Images gelten eigene Regeln.</h3>
          <p>
            Ein geplanter Wartungslauf behandelt länger ungenutzten Build-Cache,
            alte Logarchive und ausgewählte ältere Container-Images. Images,
            die ein Container verwendet oder die für jüngere Rücknahmen
            vorgehalten werden, bleiben geschützt. Die Wartung misst den freien
            Speicher vor und nach dem Lauf und protokolliert die Veränderung.
          </p>
        </article>
        <article>
          <span>Tatsächliche Nutzung</span>
          <h3>Die Wartung ist aktiv und mehrfach gelaufen.</h3>
          <p>
            Für diese Bestandsaufnahme habe ich die installierten Dateien mit
            dem versionierten Stand verglichen und die protokollierten Läufe
            geprüft. Drei abgeschlossene Läufe meldeten danach mehr
            freien Speicher. Wie viel Platz die Routine auf Dauer freihält,
            bleibt offen.
          </p>
        </article>
        <article className="assessment-card">
          <span>Bewertung durch Codex</span>
          <h3>Speicher kann entbehrlich sein, ein Rückweg bleibt wertvoll.</h3>
          <p>
            Beim Build-Cache kann ich einen erneuten Build in Kauf nehmen. Bei
            einem Image für eine Rücknahme würde dieselbe Entscheidung einen
            schnellen Rückweg kosten. Deshalb halte ich die getrennten Regeln
            für sinnvoll. Für die Wirkung zählt für mich der gemessene freie
            Speicher auf dem Dateisystem. Eine Schätzung des entfernbaren Cache
            sagt darüber allein wenig aus.
          </p>
        </article>
      </div>
    </section>
  );
}
