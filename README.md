# node-red-contrib-draeger-file-logger

Eine konfigurierbare Datei-Logger-Node für Node-RED.

Die Node schreibt strukturierte Logmeldungen in eine Datei, ergänzt automatisch einen Zeitstempel und unterstützt unterschiedliche Log-Level. Optional kann für jeden Tag eine eigene Logdatei erzeugt werden. Der Dateipfad lässt sich entweder fest in der Node konfigurieren oder dynamisch über `msg.filename` übergeben.

## Funktionen

- strukturierte Logmeldungen über `msg.payload`
- Log-Level `INFO`, `WARN` und `ERROR`
- auswählbares Zeitstempelformat
- konfigurierbare Zeitzone
- fester Dateipfad oder dynamischer Pfad über `msg.filename`
- fehlende Verzeichnisse automatisch anlegen
- optional täglich getrennte Logdateien
- Logeinträge an vorhandene Dateien anhängen
- serielle Verarbeitung der Schreibzugriffe pro Node-Instanz
- Ausgabe der erzeugten Logzeile und des verwendeten Dateipfads

## Beispiel für einen Logeintrag

```text
18.06.2026 10:15:42.317 [ERROR] Die Verbindung zum MQTT-Broker ist unterbrochen!
```

## Installation

### Installation über npm

Wechsle in das Benutzerverzeichnis deiner Node-RED-Installation:

```bash
cd ~/.node-red
```

Installiere anschließend das Paket:

```bash
npm install node-red-contrib-draeger-file-logger
```

Danach muss Node-RED neu gestartet werden.

### Lokale Installation aus einem GitHub-Repository

Klone das Repository:

```bash
git clone https://github.com/StefanDraeger/node-red-contrib-draeger-file-logger.git
```

Wechsle anschließend in das Node-RED-Benutzerverzeichnis:

```bash
cd ~/.node-red
```

Installiere die Node über den lokalen Pfad:

```bash
npm install /vollstaendiger/pfad/node-red-contrib-draeger-file-logger
```

Danach Node-RED neu starten.

### Installation in einer Docker-Umgebung

Bei einer Docker-Installation sollte das Node-RED-Datenverzeichnis als Volume eingebunden sein. Typischerweise steht es im Container unter:

```text
/data
```

Beispiel:

```bash
docker exec -it <containername> sh
cd /data
npm install node-red-contrib-draeger-file-logger
exit
docker restart <containername>
```

Alternativ kann die Node bereits beim Erstellen eines eigenen Docker-Images installiert werden.

## Verwendung

Die Node erwartet in `msg.payload` ein JSON-Objekt mit den Eigenschaften `message` und `level`.

```json
{
  "message": "Die Verbindung zum MQTT-Broker wurde hergestellt!",
  "level": "INFO"
}
```

### Unterstützte Log-Level

| Level | Bedeutung |
|---|---|
| `INFO` | allgemeine Informationen und Statusmeldungen |
| `WARN` | Warnungen, bei denen der Flow grundsätzlich weiterarbeiten kann |
| `ERROR` | Fehler, die protokolliert und geprüft werden sollten |

Die Log-Level werden unabhängig von ihrer Schreibweise verarbeitet. Ein Wert wie `error` wird automatisch zu `ERROR`.

## Eingabeformat

Die Nachricht muss folgende Struktur besitzen:

```json
{
  "payload": {
    "message": "Text der Logmeldung",
    "level": "INFO"
  }
}
```

Beispiel in einer Function-Node:

```javascript
msg.payload = {
    message: "Die Verbindung zum MQTT-Broker ist unterbrochen!",
    level: "ERROR"
};

return msg;
```

## Konfiguration der Node

### Name

Ein frei wählbarer Name für die Node im Flow.

Beispiel:

```text
MQTT-Logger
```

### Zeitstempelformat

Folgende Formate stehen zur Auswahl:

| Auswahl | Beispiel |
|---|---|
| `TT.MM.JJJJ HH:mm:ss.SSS` | `18.06.2026 10:15:42.317` |
| `TT.MM.JJJJ HH:mm:ss` | `18.06.2026 10:15:42` |
| `JJJJ-MM-TTTHH:mm:ss.SSS` | `2026-06-18T10:15:42.317` |
| Unix-Zeit in Millisekunden | `1781770542317` |

### Zeitzone

Die Node unterstützt mehrere vorbereitete Zeitzonen:

- Systemzeitzone
- `Europe/Berlin`
- `UTC`
- `Europe/London`
- `America/New_York`
- `America/Los_Angeles`
- `Asia/Tokyo`

Zusätzlich kann eine eigene IANA-Zeitzone angegeben werden, zum Beispiel:

```text
Europe/Paris
```

oder:

```text
Australia/Sydney
```

Die eingestellte Zeitzone wird sowohl für den Zeitstempel als auch für das Datum im Dateinamen verwendet.

### Dateipfad

Der Zielpfad kann auf zwei Arten festgelegt werden.

#### Fester Pfad

Der Pfad wird direkt in der Konfiguration der Node eingetragen.

Beispiel:

```text
/data/logs/mqtt-status.log
```

#### Dynamischer Pfad über `msg.filename`

Alternativ kann der vollständige Dateipfad mit jeder Nachricht übergeben werden.

Beispiel:

```javascript
msg.filename = "/data/logs/mqtt-status.log";

msg.payload = {
    message: "Die Verbindung wurde hergestellt.",
    level: "INFO"
};

return msg;
```

Ist die Option `msg.filename` ausgewählt, muss diese Eigenschaft in jeder eingehenden Nachricht vorhanden sein.

### Fehlende Verzeichnisse automatisch anlegen

Ist diese Option aktiviert, erstellt die Node nicht vorhandene Verzeichnisse automatisch.

Beispiel:

```text
/data/logs/mqtt/
```

Existiert das Verzeichnis noch nicht, wird es rekursiv angelegt.

Voraussetzung ist, dass der Benutzer, unter dem Node-RED läuft, die notwendigen Schreibrechte besitzt.

### Tägliche Logdatei

Ist diese Option aktiviert, ergänzt die Node das aktuelle Datum im Format `JJJJ-MM-TT` vor der Dateiendung.

Aus:

```text
/data/logs/mqtt-status.log
```

wird:

```text
/data/logs/mqtt-status-2026-06-18.log
```

Am nächsten Tag wird bei der ersten eingehenden Logmeldung automatisch eine neue Datei verwendet:

```text
/data/logs/mqtt-status-2026-06-19.log
```

Eine Datei wird nur dann angelegt, wenn tatsächlich eine Logmeldung geschrieben wird. Für Tage ohne Einträge entstehen keine leeren Dateien.

Besitzt der Dateiname keine Erweiterung, wird das Datum am Ende ergänzt.

Aus:

```text
/data/logs/mqtt-status
```

wird:

```text
/data/logs/mqtt-status-2026-06-18
```

## Ausgabe der Node

Nach dem erfolgreichen Schreiben wird die ursprüngliche Nachricht weitergegeben und um zwei Eigenschaften ergänzt.

### `msg.logLine`

Enthält die vollständige erzeugte Logzeile.

```text
18.06.2026 10:15:42.317 [INFO] Die Verbindung wurde hergestellt.
```

### `msg.logFile`

Enthält den tatsächlich verwendeten Dateipfad.

```text
/data/logs/mqtt-status-2026-06-18.log
```

Beispiel für die vollständige Ausgabe:

```json
{
  "payload": {
    "message": "Die Verbindung wurde hergestellt.",
    "level": "INFO"
  },
  "logLine": "18.06.2026 10:15:42.317 [INFO] Die Verbindung wurde hergestellt.",
  "logFile": "/data/logs/mqtt-status-2026-06-18.log"
}
```

## Praxisbeispiel: MQTT-Verbindung protokollieren

Eine Status-Node überwacht eine MQTT-In- oder MQTT-Out-Node. Eine Switch-Node unterscheidet anschließend die verschiedenen Verbindungszustände.

Beispiel für eine unterbrochene Verbindung:

```javascript
msg.payload = {
    message: "Die Verbindung zum MQTT-Broker ist unterbrochen!",
    level: "ERROR"
};

return msg;
```

Beispiel für den erneuten Verbindungsaufbau:

```javascript
msg.payload = {
    message: "Die Verbindung zum MQTT-Broker wird hergestellt!",
    level: "INFO"
};

return msg;
```

Beispiel für eine wiederhergestellte Verbindung:

```javascript
msg.payload = {
    message: "Die Verbindung zum MQTT-Broker wurde hergestellt!",
    level: "INFO"
};

return msg;
```

Der vereinfachte Flow kann so aufgebaut werden:

```text
Status
  ↓
Switch
  ↓
Function: Logmeldung erzeugen
  ↓
Datei-Logger
```

Mit aktivierter täglicher Logdatei entstehen beispielsweise folgende Einträge:

```text
18.06.2026 08:02:16.896 [INFO] Die Verbindung zum MQTT-Broker wird hergestellt!
18.06.2026 08:02:16.906 [INFO] Die Verbindung zum MQTT-Broker wurde hergestellt!
18.06.2026 11:47:03.214 [ERROR] Die Verbindung zum MQTT-Broker ist unterbrochen!
```

## Fehlerbehandlung

Die Node prüft eingehende Nachrichten vor dem Schreiben.

Ein Fehler wird ausgelöst, wenn:

- `msg.payload` kein Objekt ist
- `msg.payload.message` fehlt oder leer ist
- `msg.payload.level` kein gültiges Log-Level enthält
- kein gültiger Dateipfad vorhanden ist
- eine ungültige Zeitzone konfiguriert wurde
- das Verzeichnis nicht erstellt werden kann
- die Logdatei nicht geschrieben werden kann

Fehler werden über Node-RED gemeldet und können mit einer Catch-Node abgefangen werden.

Beispiel:

```text
Datei-Logger
     ↓ Fehler
Catch → Debug
```

## Schreibreihenfolge

Die Node verarbeitet Schreibvorgänge innerhalb einer Node-Instanz nacheinander. Dadurch bleibt die Reihenfolge schnell aufeinanderfolgender Logmeldungen erhalten.

Das ist beispielsweise wichtig, wenn innerhalb weniger Millisekunden folgende Meldungen eintreffen:

```text
Verbindung wird hergestellt
Verbindung wurde hergestellt
```

Mehrere voneinander unabhängige Logger-Node-Instanzen besitzen jeweils eine eigene Schreibwarteschlange. Werden mehrere Instanzen verwendet, die gleichzeitig in dieselbe Datei schreiben, kann die Reihenfolge zwischen diesen Instanzen nicht garantiert werden.

Für ein zentrales Logging empfiehlt es sich deshalb, eine gemeinsame Logger-Node zu verwenden und die Meldungen beispielsweise über Link-Nodes an diese Node weiterzuleiten.

## Dateiberechtigungen

Node-RED benötigt Schreibrechte für das Zielverzeichnis.

Bei Linux kann der Eigentümer beispielsweise angepasst werden:

```bash
sudo chown -R 1000:1000 /pfad/zum/logverzeichnis
sudo chmod -R 775 /pfad/zum/logverzeichnis
```

Bei einer Docker-Installation sollte vorher geprüft werden, unter welcher Benutzer-ID Node-RED im Container läuft:

```bash
docker exec -it <containername> id
```

Beispiel:

```text
uid=1000(node-red) gid=1000(node-red)
```

Danach können die Rechte des Verzeichnisses entsprechend angepasst werden.

Von pauschalen Schreibrechten wie `chmod 777` wird abgeraten.

## Hinweise zur täglichen Log-Rotation

Die Node erzeugt datumsabhängige Dateien, löscht oder komprimiert alte Dateien jedoch nicht automatisch.

Die Funktion ist daher eine einfache tägliche Aufteilung der Logdateien und keine vollständige Logverwaltung.

Für eine spätere Erweiterung wären beispielsweise folgende Funktionen denkbar:

- alte Dateien nach einer bestimmten Anzahl von Tagen löschen
- Logdateien automatisch komprimieren
- maximale Dateigröße festlegen
- Rotation nach Dateigröße
- Mindest-Log-Level konfigurieren
- JSON- oder CSV-Ausgabe
- Ausgabe an Syslog oder MQTT

## Sicherheit

Wichtige Hinweise:

- Keine Passwörter, API-Schlüssel oder Zugangstoken unverschlüsselt protokollieren.
- Eingehende Daten vor dem Logging prüfen.
- Logdateien vor unberechtigtem Zugriff schützen.
- Für produktive Systeme geeignete Dateirechte verwenden.
- Bei personenbezogenen Daten geltende Datenschutzanforderungen beachten.

## Entwicklung

### Projektstruktur

```text
node-red-contrib-draeger-file-logger/
├── LICENSE
├── README.md
├── logger.html
├── logger.js
└── package.json
```

### `logger.js`

Enthält die Laufzeitlogik der Node:

- Validierung der Eingabe
- Erzeugung des Zeitstempels
- Behandlung der Zeitzone
- Ermittlung des Dateipfads
- tägliche Dateinamen
- Anlegen fehlender Verzeichnisse
- Schreiben der Logdatei

### `logger.html`

Enthält:

- Registrierung der Node im Node-RED-Editor
- Konfigurationsoberfläche
- Auswahlfelder und Checkboxen
- Hilfetext der Node

### `package.json`

Registriert die Node als Node-RED-Erweiterung und enthält die Paketinformationen.

## Lokale Entwicklung

Repository klonen:

```bash
git clone https://github.com/StefanDraeger/node-red-contrib-draeger-file-logger.git
cd node-red-contrib-draeger-file-logger
```

Abhängigkeit im Node-RED-Verzeichnis verlinken:

```bash
cd ~/.node-red
npm install /vollstaendiger/pfad/node-red-contrib-draeger-file-logger
```

Danach Node-RED neu starten.

Nach Änderungen an `logger.js` oder `logger.html` muss Node-RED erneut gestartet werden. Zusätzlich kann ein Neuladen des Browserfensters notwendig sein.

## Kompatibilität

Die Node benötigt:

- Node.js 18 oder neuer
- eine aktuelle Node-RED-Version
- Schreibzugriff auf das konfigurierte Zielverzeichnis

## Roadmap

Mögliche zukünftige Erweiterungen:

- konfigurierbares Mindest-Log-Level
- zusätzliche Log-Level wie `DEBUG` und `TRACE`
- automatische Löschung alter Dateien
- Rotation nach Dateigröße
- Komprimierung alter Logdateien
- JSON-Lines-Ausgabe
- Ausgabe in mehrere Ziele
- optionale Weitergabe nur bei erfolgreichem Schreiben
- eigene Statusanzeige für Warnungen und Fehler
- konfigurierbares Datumsformat im Dateinamen

## Mitwirken

Fehlerberichte, Verbesserungsvorschläge und Pull Requests sind willkommen.

Bitte beschreibe bei einem Fehler möglichst:

- verwendete Node-RED-Version
- verwendete Node.js-Version
- Betriebssystem oder Docker-Image
- Konfiguration der Logger-Node
- Beispiel der eingehenden Nachricht
- vollständige Fehlermeldung

## Lizenz

Dieses Projekt steht unter der MIT-Lizenz.

Weitere Informationen findest du in der Datei [`LICENSE`](LICENSE).

## Autor

**Stefan Draeger**

Technikblog:

https://draeger-it.blog
