import { describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import {
    getHealthStatus,
    getDatabaseStatus,
    getReadinessStatus,
    getSystemStatus,
} from "../src/services/systemService.js";

function mockDatabase(t, state = 1, shouldFail = false) {
    const connection = mongoose.connection;

    const originalState = connection._readyState;
    const originalDb = connection.db;

    connection._readyState = state;

    const ping = async () => {
        if (shouldFail) {
            throw new Error("Database unavailable");
        }

        return { ok: 1 };
    };

    connection.db = {
        admin() {
            return {
                ping,
                command: ping,
            };
        },
    };

    t.after(() => {
        connection._readyState = originalState;
        connection.db = originalDb;
    });
}

describe("System Health Service", () => {
    it("should return healthy status", () => {
        const result = getHealthStatus();

        assert.equal(result.status, "healthy");
    });

    it("should return application name", () => {
        const result = getHealthStatus();

        assert.equal(result.service, "Homework68 Express");
    });

    it("should return valid timestamp", () => {
        const result = getHealthStatus();

        assert.ok(!Number.isNaN(Date.parse(result.timestamp)));
    });

    it("should return positive process uptime", () => {
        const result = getHealthStatus();

        assert.ok(result.uptime >= 0);
        assert.ok(Number.isInteger(result.uptime));
    });
});

describe("System Database Service", () => {
    it("should detect connected database", async (t) => {
        mockDatabase(t);

        const result = await getDatabaseStatus();

        assert.equal(result.connected, true);
        assert.equal(result.status, "connected");
    });

    it("should perform successful database ping", async (t) => {
        mockDatabase(t);

        const result = await getDatabaseStatus();

        assert.equal(result.ping, true);
        assert.ok(result.latencyMs >= 0);
    });

    it("should detect disconnected database", async (t) => {
        mockDatabase(t, 0);

        const result = await getDatabaseStatus();

        assert.equal(result.status, "disconnected");
        assert.equal(result.connected, false);
        assert.equal(result.ping, false);
        assert.equal(result.latencyMs, null);
    });

    it("should detect connecting database", async (t) => {
        mockDatabase(t, 2);

        const result = await getDatabaseStatus();

        assert.equal(result.status, "connecting");
        assert.equal(result.connected, false);
    });

    it("should detect disconnecting database", async (t) => {
        mockDatabase(t, 3);

        const result = await getDatabaseStatus();

        assert.equal(result.status, "disconnecting");
        assert.equal(result.connected, false);
    });

    it("should handle unknown database state", async (t) => {
        mockDatabase(t, 99);

        const result = await getDatabaseStatus();

        assert.equal(result.status, "unknown");
        assert.equal(result.ping, false);
    });

    it("should handle failed database ping", async (t) => {
        mockDatabase(t, 1, true);

        const result = await getDatabaseStatus();

        assert.equal(result.status, "unavailable");
        assert.equal(result.ping, false);
        assert.equal(result.latencyMs, null);
    });
});

describe("System Readiness Service", () => {
    it("should report ready when database is healthy", async (t) => {
        mockDatabase(t);

        const result = await getReadinessStatus();

        assert.equal(result.ready, true);
        assert.equal(result.status, "ready");
        assert.equal(result.services.express, "running");
        assert.equal(result.services.mongodb, "healthy");
    });

    it("should report not ready when database is disconnected", async (t) => {
        mockDatabase(t, 0);

        const result = await getReadinessStatus();

        assert.equal(result.ready, false);
        assert.equal(result.status, "not_ready");
        assert.equal(result.services.mongodb, "unhealthy");
    });

    it("should report not ready when ping fails", async (t) => {
        mockDatabase(t, 1, true);

        const result = await getReadinessStatus();

        assert.equal(result.ready, false);
        assert.equal(result.status, "not_ready");
    });
});

describe("System Information Service", () => {
    it("should return healthy system information", async (t) => {
        mockDatabase(t);

        const result = await getSystemStatus();

        assert.equal(result.status, "healthy");
        assert.equal(result.application.name, "Homework68");
    });

    it("should return degraded system information", async (t) => {
        mockDatabase(t, 0);

        const result = await getSystemStatus();

        assert.equal(result.status, "degraded");
    });

    it("should return Node.js runtime information", async (t) => {
        mockDatabase(t);

        const result = await getSystemStatus();

        assert.equal(result.runtime.nodeVersion, process.version);
        assert.equal(result.runtime.platform, process.platform);
        assert.equal(result.runtime.architecture, process.arch);
        assert.ok(result.runtime.cpuCores > 0);
        assert.ok(result.runtime.hostname);
    });

    it("should return application information", async (t) => {
        mockDatabase(t);

        const result = await getSystemStatus();

        assert.ok(result.application.uptime >= 0);
        assert.equal(result.application.workingDirectory, process.cwd());
    });

    it("should return valid memory metrics", async (t) => {
        mockDatabase(t);

        const result = await getSystemStatus();

        for (const value of Object.values(result.memory)) {
            assert.ok(Number.isFinite(value));
            assert.ok(value >= 0);
        }

        assert.ok(result.memory.heapUsedMb <= result.memory.heapTotalMb);
    });

    it("should not expose environment secrets", async (t) => {
        mockDatabase(t);

        const result = await getSystemStatus();
        const json = JSON.stringify(result);

        assert.doesNotMatch(json, /SESSION_SECRET/);
        assert.doesNotMatch(json, /ADMIN_PASSWORD/);
        assert.doesNotMatch(json, /MONGO_PASSWORD/);
        assert.doesNotMatch(json, /MONGODB_URI/);
    });
});
