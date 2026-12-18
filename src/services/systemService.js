import mongoose from "mongoose";
import os from "node:os";

const databaseStates = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
};

function bytesToMb(bytes) {
    return Number((bytes / 1024 / 1024).toFixed(2));
}

export function getHealthStatus() {
    return {
        status: "healthy",
        service: "Homework68 Express",
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
    };
}

export async function getDatabaseStatus() {
    const connection = mongoose.connection;

    const state = databaseStates[connection.readyState] ?? "unknown";

    const result = {
        status: state,
        connected: connection.readyState === 1,
        database: connection.name ?? null,
        host: connection.host ?? null,
        port: connection.port ?? null,
        ping: false,
        latencyMs: null,
    };

    if (!result.connected || !connection.db) {
        return result;
    }

    try {
        const start = performance.now();

        await connection.db.admin().command({ ping: 1 }, { timeoutMS: 2000 });

        result.ping = true;
        result.latencyMs = Number((performance.now() - start).toFixed(2));
    } catch {
        result.status = "unavailable";
    }

    return result;
}

export async function getReadinessStatus() {
    const database = await getDatabaseStatus();

    const ready = database.connected && database.ping;

    return {
        status: ready ? "ready" : "not_ready",
        ready,
        timestamp: new Date().toISOString(),
        services: {
            express: "running",
            mongodb: ready ? "healthy" : "unhealthy",
        },
    };
}

export async function getSystemStatus() {
    const memory = process.memoryUsage();

    const database = await getDatabaseStatus();

    return {
        status: database.ping ? "healthy" : "degraded",

        timestamp: new Date().toISOString(),

        application: {
            name: "Homework68",
            environment: process.env.NODE_ENV ?? "development",
            docker: process.env.DOCKER_ENV === "true",
            port: Number(process.env.PORT ?? 3000),
            uptime: Math.floor(process.uptime()),
            workingDirectory: process.cwd(),
        },

        runtime: {
            nodeVersion: process.version,
            platform: process.platform,
            architecture: process.arch,
            hostname: os.hostname(),
            cpuCores: os.availableParallelism(),
        },

        memory: {
            rssMb: bytesToMb(memory.rss),
            heapTotalMb: bytesToMb(memory.heapTotal),
            heapUsedMb: bytesToMb(memory.heapUsed),
            externalMb: bytesToMb(memory.external),
        },

        database,
    };
}
