import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import ejs from "ejs";

const admin = {
    id: 1,
    name: "Administrator",
    email: "admin@example.com",
    role: "admin",
};

const user = {
    id: 2,
    name: "Regular User",
    email: "user@example.com",
    role: "user",
};

const systemTemplate = path.resolve("views/ejs/system.ejs");

const headerTemplate = path.resolve("views/ejs/partials/databaseHeader.ejs");

function renderSystem(theme = "light") {
    return ejs.renderFile(systemTemplate, {
        theme,
        currentUser: admin,
        currentPath: "/system",
        currentUrl: "/system",
    });
}

function renderHeader(currentUser = null) {
    return ejs.renderFile(headerTemplate, {
        theme: "light",
        currentUser,
        currentPath: "/system",
        currentUrl: "/system",
    });
}

describe("System Dashboard View", () => {
    it("should render dashboard title", async () => {
        const html = await renderSystem();

        assert.match(html, /Docker System Dashboard/);
    });

    it("should include dashboard stylesheet", async () => {
        const html = await renderSystem();

        assert.match(html, /\/css\/system\.css/);
    });

    it("should include dashboard JavaScript", async () => {
        const html = await renderSystem();

        assert.match(html, /\/js\/system\.js/);
    });

    it("should render memory chart", async () => {
        const html = await renderSystem();

        assert.match(html, /id="memoryChart"/);
    });

    it("should render refresh button", async () => {
        const html = await renderSystem();

        assert.match(html, /id="refreshButton"/);
    });

    it("should render system status container", async () => {
        const html = await renderSystem();

        assert.match(html, /id="systemStatus"/);
    });

    const metricIds = [
        "expressStatus",
        "databaseStatus",
        "environment",
        "uptime",
        "heapUsed",
        "latency",
        "nodeVersion",
        "platform",
        "architecture",
        "hostname",
        "cpuCores",
        "appPort",
        "workingDirectory",
        "databaseName",
        "databaseHost",
        "databasePort",
        "connectionState",
        "databasePing",
        "databaseLatency",
        "rssMemory",
        "heapTotal",
        "heapUsedDetail",
        "externalMemory",
    ];

    for (const id of metricIds) {
        it(`should render ${id} metric`, async () => {
            const html = await renderSystem();

            assert.ok(html.includes(`id="${id}"`));
        });
    }

    it("should support light theme", async () => {
        const html = await renderSystem("light");

        assert.match(html, /data-theme="light"/);
    });

    it("should support dark theme", async () => {
        const html = await renderSystem("dark");

        assert.match(html, /data-theme="dark"/);
    });
});

describe("System Dashboard Navigation", () => {
    it("should display System link for administrators", async () => {
        const html = await renderHeader(admin);

        assert.match(html, /href="\/system"/);
    });

    it("should hide System link from regular users", async () => {
        const html = await renderHeader(user);

        assert.doesNotMatch(html, /href="\/system"/);
    });

    it("should hide System link from guests", async () => {
        const html = await renderHeader();

        assert.doesNotMatch(html, /href="\/system"/);
    });

    it("should include responsive navigation", async () => {
        const html = await renderHeader(admin);

        assert.match(html, /dashboard-mobile-toggle/);
    });

    it("should include navigation JavaScript", async () => {
        const html = await renderHeader(admin);

        assert.match(html, /\/js\/navigation\.js/);
    });

    it("should preserve System URL in theme form", async () => {
        const html = await renderHeader(admin);

        assert.match(html, /name="redirectTo"\s+value="\/system"/);
    });

    it("should render Management dropdown", async () => {
        const html = await renderHeader(admin);

        assert.match(html, /Management/);
        assert.match(html, /dashboard-dropdown/);
    });
});
