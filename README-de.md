# dsh-store-replenish

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Filial-SKU-Nachschubvorschläge, filialbezogene Nachschubpläne und formelsichere Nachschub-CSV-Exporte aus lokalen Dateien.

![dsh-store-replenish Werkzeugkarte](docs/assets/dsh-store-replenish-tool-card-2026-12-13.png)

## Überblick

`dsh-store-replenish` ist ein lokales DeepSeek Harness (DSH)-Plugin für Einzelhandelsketten und Filial-Bestandsteams. Es liest eine 10-spaltige Filial-SKU-Verkaufs- und Bestands-CSV, berechnet MOQ-gerundete Nachschubmengen, markiert Fehlbestands- und Langsamdreher-Risiken, aggregiert nach Dringlichkeit sortierte Filialpläne und exportiert eine standardisierte 13-spaltige CSV.

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin add dsh-store-replenish
```

### 2. Mit dem mitgelieferten Beispiel ausführen

Fragen Sie DeepSeek Harness im Chat:

> Using the bundled 2-store × 8-SKU sales and inventory CSV, calculate 30-day replenishment suggestions, summarize per-store plans, and export the replenishment CSV.

Das Plugin liest `samples/quickstart/input/store-replenish.csv`, markiert Fehlbestandsrisiken und exportiert die Nachschub-CSV nach `$DSH_HOME/dsh-store-replenish/exports/`.

![dsh-store-replenish Schnellstart-Beispiel](docs/assets/quickstart.png)

## Kernfunktionen

- **Deterministische Nachschubberechnung**: `replenish_suggest` berechnet `target = avg_daily * (cycle_days + safety_days)`, zieht `stock_qty + in_transit` ab und rundet auf ein ganzzahliges Vielfaches von `moq` auf.
- **Bestandsrisiko-Markierungen**: Kennzeichnet automatisch `stockout_now`, `stockout_risk` und `slow_moving` (>60 Tage Reichweite).
- **Priorisierte Filialpläne**: `replenish_plan` aggregiert pro Filiale und sortiert nach `stockout_now` → `stockout_risk` → Nachschubwert → Filialname.
- **Formelsicherer CSV-Export**: `replenish_export` schreibt eine feste 13-spaltige CSV (`include_zero` standardmäßig `false`), neutralisiert Tabellenkalkulations-Formelpräfixe und liefert einen `sha256`-Hash zurück.

## Funktionsweise

Ohne Laufzeitabhängigkeiten und vollständig offline verarbeitet das Plugin eine 10-spaltige CSV (mit englischen Spaltenköpfen und chinesischen Aliasen), ermittelt SKU-Bedarfe und Risiken, aggregiert Filialsummen und schreibt geprüfte CSV-Exporte in das lokale Exportverzeichnis.

![dsh-store-replenish Ablauf](docs/assets/dsh-store-replenish-flow-v5-light.svg)

## Befehle, Werkzeuge & Oberfläche

| Werkzeug | Risikostufe | Zweck |
|---|---|---|
| `replenish_suggest` | R0 (Nur lesen) | Berechnet SKU-Nachschubmengen und Risikomarkierungen für ein angegebenes `window_days` |
| `replenish_plan` | R0 (Nur lesen) | Aggregiert Nachschubaufträge pro Filiale sortiert nach Fehlbestandsdringlichkeit und Wert |
| `replenish_export` | R1 (Lokales Schreiben) | Exportiert eine feste 13-spaltige CSV in das lokale Exportverzeichnis und gibt `sha256` zurück |

Vollständige CSV-Schemata, Formeln und Fehlercodes finden Sie in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Sofort einsatzbereit ohne Konfigurationsdatei. Setzen Sie `DSH_STORE_REPLENISH_HOME`, um das Standard-Exportverzeichnis (`$DSH_HOME/dsh-store-replenish`) zu überschreiben. Alle Details stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Reiner Offline-Betrieb**: Keine Netzwerkanfragen und keine Verbindung zu externen ERP-/POS-APIs.
- **Dateigrößenlimit**: CSV-Dateien bis **20 MB** werden unterstützt.
- **Pfadbeschränkung & CSV-Sicherheit**: Exporte bleiben auf `$DSH_HOME/dsh-store-replenish/exports/` beschränkt und neutralisieren Formelpräfixe.
- **Fail-Fast-Validierung**: Ungültige Mengen (`E_REPL_QTY`), fehlerhafte Zeilen (`E_REPL_CSV_ROW`), leere Dateien (`E_REPL_EMPTY`) und ungültige Pfade (`E_REPL_PATH_INVALID`) brechen sofort mit Fehler ab.

## Kompatibilität

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · Keine Laufzeitabhängigkeiten
<!-- /automd:compat -->

## Erweiterungen & fortgeschrittene Nutzung

- Passen Sie `window_days` (`1–3650`, Standard `30`) an, um Aktionsspitzen mit dem Normalbedarf zu vergleichen.
- Übergeben Sie `include_zero: true` an `replenish_export`, um eine vollständige SKU-Übersicht inklusive Nullbestellungen zu exportieren.
- Importieren Sie die exportierten CSVs direkt in nachgelagerte Bestell- oder Freigabesysteme.

## FAQ

**F: Werden chinesische CSV-Spaltenköpfe unterstützt?**
A: Ja. Alle 10 Pflichtspalten unterstützen sowohl englische Standardköpfe als auch chinesische Aliase (siehe [docs/configuration.md](docs/configuration.md)).

**F: Warum werden Stückpreise in Cent (`unit_price_cents`) gespeichert?**
A: Ganzzahlige Cent-Beträge vermeiden Gleitkomma-Rundungsfehler in den Filialsummen.

**F: Warum fehlen SKUs mit Nachschubmenge 0 in der Export-CSV?**
A: `include_zero` ist standardmäßig `false`; setzen Sie `include_zero: true`, um alle SKUs einzuschließen.

## Ökosystem & Interoperabilität

- Lässt sich mit `dsh-table-ingest` kombinieren, um mehrformatige Betriebstabellen vor der Filial-Nachschubberechnung zu normalisieren.
- Alle 99 PerryLink-DSH-Plugins finden Sie in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run check
```

`pnpm run check` führt `pnpm run lint && pnpm run typecheck && pnpm test && pnpm run check:readmes && pnpm gate` aus.

Lizenziert unter [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
