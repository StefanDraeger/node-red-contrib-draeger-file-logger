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
