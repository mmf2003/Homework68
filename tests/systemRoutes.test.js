import { describe, it } from "node:test";
import assert from "node:assert/strict";

import express from "express";
import request from "supertest";
import mongoose from "mongoose";
import path from "node:path";

import systemRoutes from "../src/routes/systemRoutes.js";

function createTestApp(role = null) {
    const app = express();

    app.set("views", path.resolve("views"));
    app.set("view engine", "ejs");

    app.use(express.json());

    app.use((req, res, next) => {
        req.user = role
            ? {
                  id: 1,
                  name: "Test User",
                  email: "test@example.com",
                  role,
              }
            : undefined;

        res.locals.currentUser = req.user ?? null;
        res.locals.theme = "light";
        res.locals.currentPath = req.path;
        res.locals.currentUrl = req.originalUrl;

        next();
    });

    app.use("/", systemRoutes);

    return app;
}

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

describe("GET /health", () => {
    it("should return HTTP 200", async () => {
        const response = await request(createTestApp()).get("/health");

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
    });

    it("should return healthy status", async () => {
        const response = await request(createTestApp()).get("/health");

        assert.equal(response.body.status, "healthy");
    });

    it("should return JSON response", async () => {
        const response = await request(createTestApp()).get("/health");

        assert.match(response.headers["content-type"], /application\/json/);
    });

    it("should remain healthy without database connection", async (t) => {
        mockDatabase(t, 0);

        const response = await request(createTestApp()).get("/health");

        assert.equal(response.status, 200);
        assert.equal(response.body.status, "healthy");
    });
});

describe("GET /ready", () => {
    it("should return HTTP 200 when database is available", async (t) => {
        mockDatabase(t);

        const response = await request(createTestApp()).get("/ready");

        assert.equal(response.status, 200);
        assert.equal(response.body.ready, true);
        assert.equal(response.body.success, true);
    });

    it("should return HTTP 503 when database is disconnected", async (t) => {
        mockDatabase(t, 0);

        const response = await request(createTestApp()).get("/ready");

        assert.equal(response.status, 503);
        assert.equal(response.body.ready, false);
        assert.equal(response.body.success, false);
    });

    it("should return HTTP 503 when database ping fails", async (t) => {
        mockDatabase(t, 1, true);

        const response = await request(createTestApp()).get("/ready");

        assert.equal(response.status, 503);
        assert.equal(response.body.status, "not_ready");
    });
});

describe("GET /system", () => {
    it("should redirect guests to login", async () => {
        const response = await request(createTestApp()).get("/system");

        assert.equal(response.status, 302);
        assert.equal(response.headers.location, "/auth/login");
    });

    it("should deny regular users", async () => {
        const response = await request(createTestApp("user")).get("/system");

        assert.equal(response.status, 403);
    });

    it("should allow administrators", async () => {
        const response = await request(createTestApp("admin")).get("/system");

        assert.equal(response.status, 200);
        assert.match(response.text, /Docker System Dashboard/);
    });

    it("should include dashboard JavaScript", async () => {
        const response = await request(createTestApp("admin")).get("/system");

        assert.match(response.text, /\/js\/system\.js/);
    });
});

describe("GET /api/system/status", () => {
    it("should return HTTP 401 for guests", async () => {
        const response =
            await request(createTestApp()).get("/api/system/status");

        assert.equal(response.status, 401);
        assert.equal(response.body.success, false);
    });

    it("should return HTTP 403 for regular users", async () => {
        const response = await request(createTestApp("user")).get(
            "/api/system/status",
        );

        assert.equal(response.status, 403);
        assert.equal(response.body.success, false);
    });

    it("should return HTTP 200 for administrators", async (t) => {
        mockDatabase(t);

        const response = await request(createTestApp("admin")).get(
            "/api/system/status",
        );

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
    });

    it("should return complete system metrics", async (t) => {
        mockDatabase(t);

        const response = await request(createTestApp("admin")).get(
            "/api/system/status",
        );

        const { data } = response.body;

        assert.ok(data.application);
        assert.ok(data.runtime);
        assert.ok(data.memory);
        assert.ok(data.database);
    });

    it("should return degraded status without MongoDB", async (t) => {
        mockDatabase(t, 0);

        const response = await request(createTestApp("admin")).get(
            "/api/system/status",
        );

        assert.equal(response.status, 200);
        assert.equal(response.body.data.status, "degraded");
    });
});
