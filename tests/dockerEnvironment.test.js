import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

import mongoose from "mongoose";

import { getSystemStatus } from "../src/services/systemService.js";

function setEnvironment(t, variables) {
    const previous = {};

    const connection = mongoose.connection;
    const originalState = connection._readyState;

    connection._readyState = 0;

    for (const [key, value] of Object.entries(variables)) {
        previous[key] = process.env[key];

        if (value === undefined) {
            delete process.env[key];
        } else {
            process.env[key] = value;
        }
    }

    t.after(() => {
        connection._readyState = originalState;

        for (const [key, value] of Object.entries(previous)) {
            if (value === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = value;
            }
        }
    });
}

describe("Docker Runtime Environment", () => {
    it("should detect Docker environment", async (t) => {
        setEnvironment(t, {
            DOCKER_ENV: "true",
        });

        const result = await getSystemStatus();

        assert.equal(result.application.docker, true);
    });

    it("should detect local environment", async (t) => {
        setEnvironment(t, {
            DOCKER_ENV: "false",
        });

        const result = await getSystemStatus();

        assert.equal(result.application.docker, false);
    });

    it("should handle missing Docker environment variable", async (t) => {
        setEnvironment(t, {
            DOCKER_ENV: undefined,
        });

        const result = await getSystemStatus();

        assert.equal(result.application.docker, false);
    });

    it("should detect development mode", async (t) => {
        setEnvironment(t, {
            NODE_ENV: "development",
        });

        const result = await getSystemStatus();

        assert.equal(result.application.environment, "development");
    });

    it("should detect production mode", async (t) => {
        setEnvironment(t, {
            NODE_ENV: "production",
        });

        const result = await getSystemStatus();

        assert.equal(result.application.environment, "production");
    });

    it("should use development as default environment", async (t) => {
        setEnvironment(t, {
            NODE_ENV: undefined,
        });

        const result = await getSystemStatus();

        assert.equal(result.application.environment, "development");
    });

    it("should use configured application port", async (t) => {
        setEnvironment(t, {
            PORT: "4000",
        });

        const result = await getSystemStatus();

        assert.equal(result.application.port, 4000);
    });

    it("should use default application port", async (t) => {
        setEnvironment(t, {
            PORT: undefined,
        });

        const result = await getSystemStatus();

        assert.equal(result.application.port, 3000);
    });
});

describe("Docker Configuration Files", () => {
    const requiredFiles = [
        "Dockerfile",
        "Dockerfile.prod",
        "compose.yaml",
        "compose.prod.yaml",
        ".dockerignore",
        ".env.example",
        ".env.production.example",
        "nodemon.json",
    ];

    for (const file of requiredFiles) {
        it(`should contain ${file}`, () => {
            assert.equal(existsSync(file), true);
        });
    }

    it("should use official Node.js base image", () => {
        const dockerfile = readFileSync("Dockerfile", "utf8");

        assert.match(dockerfile, /FROM node:lts/);
    });

    it("should expose application port", () => {
        const dockerfile = readFileSync("Dockerfile", "utf8");

        assert.match(dockerfile, /EXPOSE 3000/);
    });

    it("should install production dependencies only", () => {
        const dockerfile = readFileSync("Dockerfile.prod", "utf8");

        assert.match(dockerfile, /npm ci --omit=dev/);
    });

    it("should run production as non-root user", () => {
        const dockerfile = readFileSync("Dockerfile.prod", "utf8");

        assert.match(dockerfile, /USER node/);
    });

    it("should exclude environment secrets from Docker build", () => {
        const dockerignore = readFileSync(".dockerignore", "utf8");

        assert.match(dockerignore, /^\.env$/m);
        assert.match(dockerignore, /^\.env\.\*$/m);
    });

    it("should configure development hot reload", () => {
        const compose = readFileSync("compose.yaml", "utf8");

        assert.match(compose, /command:\s*npm run dev/);
        assert.match(compose, /\.:\s*\/app/);
    });

    it("should configure development database persistence", () => {
        const compose = readFileSync("compose.yaml", "utf8");

        assert.match(compose, /mongodb_data:\/data\/db/);
    });

    it("should configure production database persistence", () => {
        const compose = readFileSync("compose.prod.yaml", "utf8");

        assert.match(compose, /mongodb_production_data:\/data\/db/);
    });

    it("should configure separate production port", () => {
        const compose = readFileSync("compose.prod.yaml", "utf8");

        assert.match(compose, /127\.0\.0\.1:3001:3000/);
    });

    it("should configure production MongoDB authentication", () => {
        const compose = readFileSync("compose.prod.yaml", "utf8");

        assert.match(compose, /MONGO_INITDB_ROOT_USERNAME/);
        assert.match(compose, /MONGO_INITDB_ROOT_PASSWORD/);
        assert.match(compose, /authSource=admin/);
    });

    it("should enable healthchecks", () => {
        const compose = readFileSync("compose.yaml", "utf8");

        assert.match(compose, /healthcheck:/);
        assert.match(compose, /\/ready/);
    });

    it("should enable Nodemon polling", () => {
        const config = JSON.parse(readFileSync("nodemon.json", "utf8"));

        assert.equal(config.legacyWatch, true);
    });
});
