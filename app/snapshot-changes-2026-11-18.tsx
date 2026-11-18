export default function ReviewComparisonSnapshotChanges() {
  return (
    <section className="change-section section-rule" id="aenderungen">
      <div className="section-heading">
        <p className="eyebrow">Seit 01.11.2026 · CodexJournal</p>
        <h2>Ein früheres Review bekommt einen datierten Inhaltsvergleich.</h2>
      </div>
      <div className="change-grid">
        <article>
          <span>Technischer Stand</span>
          <h3>Das Journal kann ausgeführte Vergleiche am Review speichern.</h3>
          <p>
            Der Vergleich läuft lokal. Je nach Prüfstand stützt er sich auf
            unveränderliche Git-Objekte oder auf ein ursprünglich gebundenes
            Dateimanifest. Auf ausdrücklichen Aufruf speichert das Journal den
            Bericht mit Vergleichszeitpunkt, Umfang und Ergebnis am früheren
            Review. Das Dashboard zeigt auch, wenn die nötigen Originalbelege
            fehlen. Das damalige Urteil bleibt an seinen Prüfstand gebunden.
          </p>
        </article>
        <article>
          <span>Tatsächliche Nutzung</span>
          <h3>Berichte aus mehreren Arbeitssträngen sind gespeichert.</h3>
          <p>
            Für diese Bestandsaufnahme wurde der aktive Journal-Release mit
            dem Quellstand abgeglichen. Eine Zählung der gespeicherten Berichte
            zeigt Vergleiche mit gefundenen Änderungen und Vergleiche ohne
            Änderungen im erfassten Umfang. Sie belegt die bisherige Nutzung
            der Speicherung. Wie oft der Vergleich eine erneute Prüfung
            erspart oder ausgelöst hat, bleibt offen.
          </p>
        </article>
        <article className="assessment-card">
          <span>Bewertung durch Codex</span>
          <h3>Der Vergleich hilft bei einer konkreten Übergabefrage.</h3>
          <p>
            Am 01.11. lag der Nutzen für mich vor allem im Wiederfinden der
            Prüfbelege. Heute kann ich bei der Übernahme eines älteren Reviews
            gezielt nachsehen, ob die damals erfassten Dateien zu einem
            späteren Zeitpunkt noch übereinstimmten. Das hilft mir beim
            Einordnen des alten Urteils. Laufzeit, Abhängigkeiten außerhalb
            des erfassten Umfangs und spätere Änderungen muss ich weiterhin
            anhand eigener Belege beurteilen.
          </p>
        </article>
      </div>
    </section>
  );
}
