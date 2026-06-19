# node-red-contrib-draeger-file-logger

Eine einfache Datei-Logger-Node für Node-RED.

## Eingabe

Die Node erwartet ein Objekt in `msg.payload`:

```json
{
  "message": "Die Verbindung zum MQTT-Broker wurde hergestellt!",
  "level": "INFO"
}
```

Erlaubte Level: `INFO`, `WARN`, `ERROR`.

## Funktionen

- auswählbares Zeitstempelformat
- auswählbare Zeitzone
- fester Dateipfad oder `msg.filename`
- fehlende Verzeichnisse optional automatisch anlegen
- optional täglich getrennte Logdateien
- Logeinträge werden an vorhandene Dateien angehängt
- Schreibzugriffe einer Node-Instanz werden seriell ausgeführt
- Ausgabe über `msg.logLine` und `msg.logFile`

## Lokale Installation

```bash
cd ~/.node-red
npm install /vollstaendiger/pfad/node-red-contrib-draeger-file-logger
```

Danach Node-RED neu starten.

## Beispiel

Fester Pfad:

```text
/data/logs/mqtt-status.log
```

Mit aktivierter täglicher Logdatei entsteht beispielsweise:

```text
/data/logs/mqtt-status-2026-06-18.log
```


## Debug-Ausgabe

Die Logger-Node kann erfolgreiche Schreibvorgänge zusätzlich im Debug-Bereich von Node-RED anzeigen.

Dafür steht in der Konfiguration die Checkbox **Debug-Ausgabe aktivieren** zur Verfügung.

Die Einstellung kann für jede Nachricht über `msg.loggerDebug` überschrieben werden:

```javascript
msg.loggerDebug = true;
```

oder:

```javascript
msg.loggerDebug = false;
```

Dabei haben echte Boolean-Werte Priorität vor der Checkbox:

| Checkbox | `msg.loggerDebug` | Ergebnis |
|---|---:|---|
| deaktiviert | nicht gesetzt | keine Debug-Ausgabe |
| aktiviert | nicht gesetzt | Debug-Ausgabe |
| deaktiviert | `true` | Debug-Ausgabe |
| aktiviert | `false` | keine Debug-Ausgabe |

Die Debugmeldung enthält die erzeugte Logzeile und den verwendeten Dateipfad:

```json
{
  "loggerDebug": true,
  "logLine": "18.06.2026 10:15:42.317 [INFO] Die Verbindung wurde hergestellt.",
  "logFile": "/data/logs/mqtt-status-2026-06-18.log"
}
```

Verwende für `msg.loggerDebug` echte Boolean-Werte ohne Anführungszeichen. Die Zeichenketten `"true"` und `"false"` werden nicht als Boolean-Überschreibung behandelt.
