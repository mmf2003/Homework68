const REFRESH_INTERVAL = 5000;
const MAX_SAMPLES = 60;

const memoryHistory = [];

let isLoading = false;

const canvas = document.getElementById("memoryChart");
const context = canvas.getContext("2d");

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value ?? "—";
    }
}

function formatMemory(value) {
    return Number.isFinite(value) ? `${value.toFixed(2)} MB` : "—";
}

function formatLatency(value) {
    return Number.isFinite(value) ? `${value.toFixed(2)} ms` : "—";
}

function formatUptime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [hours, minutes, remainingSeconds]
        .map((value) => String(value).padStart(2, "0"))
        .join(":");
}

function updateStatus(message, status) {
    const element = document.getElementById("systemStatus");

    element.textContent = message;
    element.className = `system-status ${status}`;
}

function drawMemoryChart() {
    const width = canvas.clientWidth;
    const height = 240;

    if (!width || !context) {
        return;
    }

    const ratio = window.devicePixelRatio || 1;

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    const styles = getComputedStyle(document.body);

    const textColor =
        styles.getPropertyValue("--text-muted").trim() || "#64748b";

    const gridColor =
        styles.getPropertyValue("--border-color").trim() || "#e2e8f0";

    const padding = 45;
    const chartWidth = Math.max(1, width - padding - 15);
    const chartHeight = height - padding;

    const maxValue = Math.max(
        10,
        ...memoryHistory.map((item) => item.rss),
        ...memoryHistory.map((item) => item.heap),
    );

    const upperLimit = Math.ceil(maxValue / 10) * 10;

    context.font = "11px sans-serif";

    for (let index = 0; index <= 4; index++) {
        const y = 15 + (chartHeight / 4) * index;

        const value = upperLimit - (upperLimit / 4) * index;

        context.strokeStyle = gridColor;
        context.lineWidth = 1;

        context.beginPath();
        context.moveTo(padding, y);
        context.lineTo(width - 15, y);
        context.stroke();

        context.fillStyle = textColor;
        context.fillText(`${value.toFixed(0)} MB`, 0, y + 4);
    }

    function drawLine(key, color) {
        context.beginPath();
        context.strokeStyle = color;
        context.lineWidth = 2.5;

        memoryHistory.forEach((item, index) => {
            const x =
                padding + (index / Math.max(MAX_SAMPLES - 1, 1)) * chartWidth;

            const y = 15 + chartHeight - (item[key] / upperLimit) * chartHeight;

            if (index === 0) {
                context.moveTo(x, y);
            } else {
                context.lineTo(x, y);
            }
        });

        context.stroke();

        if (memoryHistory.length === 1) {
            const y =
                15 +
                chartHeight -
                (memoryHistory[0][key] / upperLimit) * chartHeight;

            context.beginPath();
            context.arc(padding, y, 3, 0, Math.PI * 2);
            context.fillStyle = color;
            context.fill();
        }
    }

    drawLine("heap", "#3b82f6");
    drawLine("rss", "#16a34a");
}

function updateDashboard(data) {
    const { application, runtime, memory, database } = data;

    setText("expressStatus", "Running");

    setText("databaseStatus", database.ping ? "Connected" : "Unavailable");

    setText(
        "environment",
        application.docker ? "Docker" : application.environment,
    );

    setText("uptime", formatUptime(application.uptime));

    setText("heapUsed", formatMemory(memory.heapUsedMb));
    setText("latency", formatLatency(database.latencyMs));

    setText("nodeVersion", runtime.nodeVersion);
    setText("platform", runtime.platform);
    setText("architecture", runtime.architecture);
    setText("hostname", runtime.hostname);
    setText("cpuCores", runtime.cpuCores);

    setText("appPort", application.port);

    setText("workingDirectory", application.workingDirectory);

    setText("databaseName", database.database);
    setText("databaseHost", database.host);
    setText("databasePort", database.port);
    setText("connectionState", database.status);

    setText("databasePing", database.ping ? "Successful" : "Failed");

    setText("databaseLatency", formatLatency(database.latencyMs));

    setText("rssMemory", formatMemory(memory.rssMb));
    setText("heapTotal", formatMemory(memory.heapTotalMb));

    setText("heapUsedDetail", formatMemory(memory.heapUsedMb));

    setText("externalMemory", formatMemory(memory.externalMb));

    memoryHistory.push({
        heap: memory.heapUsedMb,
        rss: memory.rssMb,
    });

    if (memoryHistory.length > MAX_SAMPLES) {
        memoryHistory.shift();
    }

    drawMemoryChart();

    const time = new Date(data.timestamp).toLocaleTimeString();

    updateStatus(
        data.status === "healthy"
            ? `All systems operational · Updated at ${time} · Auto-refresh: 5s`
            : `Database unavailable · Updated at ${time}`,
        data.status === "healthy" ? "healthy" : "degraded",
    );
}

async function loadSystemStatus() {
    if (isLoading) {
        return;
    }

    isLoading = true;

    try {
        const response = await fetch("/api/system/status", {
            credentials: "same-origin",
            cache: "no-store",
            signal: AbortSignal.timeout(10000),
        });

        if (response.status === 401) {
            window.location.href = "/auth/login";
            return;
        }

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error("System status unavailable.");
        }

        updateDashboard(result.data);
    } catch (error) {
        setText("expressStatus", "Unknown");
        setText("databaseStatus", "Unknown");

        updateStatus(
            `Unable to refresh system status: ${error.message}. Other values may be outdated.`,
            "error",
        );
    } finally {
        isLoading = false;
    }
}

document
    .getElementById("refreshButton")
    .addEventListener("click", loadSystemStatus);

window.addEventListener("resize", drawMemoryChart);

loadSystemStatus();

setInterval(loadSystemStatus, REFRESH_INTERVAL);
