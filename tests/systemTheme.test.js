import { describe, it } from "node:test";
import assert from "node:assert/strict";

import express from "express";
import request from "supertest";

import themeRoutes from "../src/routes/themeRoutes.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/theme", themeRoutes);

describe("System Dashboard Theme Switching", () => {
    it("should switch to dark theme", async () => {
        const response = await request(app).post("/theme").send({
            theme: "dark",
            redirectTo: "/system",
        });

        assert.equal(response.status, 303);

        assert.match(response.headers["set-cookie"][0], /theme=dark/);
    });

    it("should switch to light theme", async () => {
        const response = await request(app).post("/theme").send({
            theme: "light",
            redirectTo: "/system",
        });

        assert.equal(response.status, 303);

        assert.match(response.headers["set-cookie"][0], /theme=light/);
    });

    it("should preserve System Dashboard URL", async () => {
        const response = await request(app).post("/theme").send({
            theme: "dark",
            redirectTo: "/system",
        });

        assert.equal(response.headers.location, "/system");
    });

    it("should preserve System query parameters", async () => {
        const response = await request(app).post("/theme").send({
            theme: "light",
            redirectTo: "/system?refresh=5",
        });

        assert.equal(response.headers.location, "/system?refresh=5");
    });

    it("should reject invalid theme", async () => {
        const response = await request(app).post("/theme").send({
            theme: "blue",
            redirectTo: "/system",
        });

        assert.equal(response.status, 400);
    });

    const invalidRedirects = [
        "https://example.com",
        "//example.com",
        "/\\example.com",
        "/unknown",
        "/api/system/status",
    ];

    for (const redirectTo of invalidRedirects) {
        it(`should reject unsafe redirect: ${redirectTo}`, async () => {
            const response = await request(app).post("/theme").send({
                theme: "dark",
                redirectTo,
            });

            assert.equal(response.status, 303);
            assert.equal(response.headers.location, "/users");
        });
    }

    it("should set HttpOnly cookie", async () => {
        const response = await request(app).post("/theme").send({
            theme: "dark",
            redirectTo: "/system",
        });

        assert.match(response.headers["set-cookie"][0], /HttpOnly/i);
    });

    it("should set SameSite=Lax cookie", async () => {
        const response = await request(app).post("/theme").send({
            theme: "dark",
            redirectTo: "/system",
        });

        assert.match(response.headers["set-cookie"][0], /SameSite=Lax/i);
    });
});
