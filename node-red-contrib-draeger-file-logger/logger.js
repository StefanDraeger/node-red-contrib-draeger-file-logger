const fs = require("node:fs");
const path = require("node:path");

module.exports = function (RED) {
    function DraegerFileLoggerNode(config) {
        RED.nodes.createNode(this, config);

        const node = this;

        node.pathSource = config.pathSource || "fixed";
        node.filePath = config.filePath || "";
        node.timestampFormat = config.timestampFormat || "german-ms";
        node.timezone = config.timezone || "Europe/Berlin";
        node.customTimezone = config.customTimezone || "";
        node.createDirectory = config.createDirectory !== false;
        node.dailyLog = config.dailyLog === true;
        node.debugOutput = config.debugOutput === true;
        node.writeQueue = Promise.resolve();

        node.on("input", function (msg, send, done) {
            send = send || function () {
                node.send.apply(node, arguments);
            };

            node.writeQueue = node.writeQueue
                .then(async function () {
                    const logData = readLogData(msg);
                    const timezone = resolveTimezone(node.timezone, node.customTimezone);
                    const now = new Date();
                    const dateParts = getDateParts(now, timezone);

                    let targetFile = resolveTargetFile(node, msg);

                    if (node.dailyLog) {
                        const dateSuffix = `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
                        targetFile = addDateSuffix(targetFile, dateSuffix);
                    }

                    const targetDirectory = path.dirname(targetFile);

                    if (node.createDirectory) {
                        await fs.promises.mkdir(targetDirectory, { recursive: true });
                    }

                    const timestamp = formatTimestamp(
                        now,
                        node.timestampFormat,
                        timezone,
                        dateParts
                    );

                    const line = `${timestamp} [${logData.level}] ${logData.message}`;

                    await fs.promises.appendFile(
                        targetFile,
                        line + "\n",
                        { encoding: "utf8" }
                    );

                    msg.logLine = line;
                    msg.logFile = targetFile;

                    node.status({
                        fill: "green",
                        shape: "dot",
                        text: path.basename(targetFile)
                    });

                    const loggerDebug = resolveLoggerDebug(
                        msg.loggerDebug,
                        node.debugOutput
                    );

                    if (loggerDebug) {
                        node.warn({
                            loggerDebug: true,
                            logLine: line,
                            logFile: targetFile
                        });
                    }

                    send(msg);
                    done();
                })
                .catch(function (err) {
                    node.status({ fill: "red", shape: "ring", text: "Schreibfehler" });
                    node.error(err.message, msg);
                    done(err);
                });
        });
    }

    function resolveLoggerDebug(messageSetting, nodeSetting) {
        if (typeof messageSetting === "boolean") {
            return messageSetting;
        }

        return nodeSetting === true;
    }

    function readLogData(msg) {
        const data = msg.payload;

        if (!data || typeof data !== "object" || Array.isArray(data)) {
            throw new Error("msg.payload muss ein Objekt mit message und level enthalten.");
        }

        if (typeof data.message !== "string" || data.message.trim() === "") {
            throw new Error("msg.payload.message muss ein nicht leerer Text sein.");
        }

        const level = String(data.level || "").toUpperCase();
        const allowedLevels = new Set(["INFO", "WARN", "ERROR"]);

        if (!allowedLevels.has(level)) {
            throw new Error("msg.payload.level muss INFO, WARN oder ERROR sein.");
        }

        return {
            message: data.message.trim(),
            level
        };
    }

    function resolveTargetFile(node, msg) {
        const targetFile = node.pathSource === "msg" ? msg.filename : node.filePath;

        if (typeof targetFile !== "string" || targetFile.trim() === "") {
            const source = node.pathSource === "msg" ? "msg.filename" : "der konfigurierte Pfad";
            throw new Error(`Kein gültiger Dateipfad in ${source} gefunden.`);
        }

        return path.resolve(targetFile.trim());
    }

    function resolveTimezone(timezone, customTimezone) {
        if (timezone === "CUSTOM") {
            if (!customTimezone || customTimezone.trim() === "") {
                throw new Error("Für die benutzerdefinierte Zeitzone muss ein IANA-Zeitzonenname angegeben werden.");
            }
            validateTimezone(customTimezone.trim());
            return customTimezone.trim();
        }

        if (timezone === "SYSTEM") {
            return null;
        }

        validateTimezone(timezone);
        return timezone;
    }

    function validateTimezone(timezone) {
        try {
            new Intl.DateTimeFormat("de-DE", { timeZone: timezone }).format();
        } catch (err) {
            throw new Error(`Ungültige Zeitzone: ${timezone}`);
        }
    }

    function getDateParts(date, timezone) {
        if (!timezone) {
            return {
                year: String(date.getFullYear()),
                month: pad(date.getMonth() + 1),
                day: pad(date.getDate()),
                hour: pad(date.getHours()),
                minute: pad(date.getMinutes()),
                second: pad(date.getSeconds()),
                millisecond: String(date.getMilliseconds()).padStart(3, "0")
            };
        }

        const formatter = new Intl.DateTimeFormat("en-CA", {
            timeZone: timezone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23"
        });

        const values = {};
        for (const part of formatter.formatToParts(date)) {
            if (part.type !== "literal") {
                values[part.type] = part.value;
            }
        }

        return {
            year: values.year,
            month: values.month,
            day: values.day,
            hour: values.hour,
            minute: values.minute,
            second: values.second,
            millisecond: String(date.getMilliseconds()).padStart(3, "0")
        };
    }

    function formatTimestamp(date, format, timezone, parts) {
        switch (format) {
            case "german":
                return `${parts.day}.${parts.month}.${parts.year} ${parts.hour}:${parts.minute}:${parts.second}`;
            case "german-ms":
                return `${parts.day}.${parts.month}.${parts.year} ${parts.hour}:${parts.minute}:${parts.second}.${parts.millisecond}`;
            case "iso-local":
                return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}.${parts.millisecond}`;
            case "unix-ms":
                return String(date.getTime());
            default:
                throw new Error(`Unbekanntes Zeitstempelformat: ${format}`);
        }
    }

    function addDateSuffix(filePath, dateSuffix) {
        const parsed = path.parse(filePath);

        if (parsed.ext) {
            return path.join(parsed.dir, `${parsed.name}-${dateSuffix}${parsed.ext}`);
        }

        return path.join(parsed.dir, `${parsed.name}-${dateSuffix}`);
    }

    function pad(value) {
        return String(value).padStart(2, "0");
    }

    RED.nodes.registerType("draeger-file-logger", DraegerFileLoggerNode);
};
