import "dotenv/config";
import session from "express-session";

const SESSION_SECRET = process.env.SESSION_SECRET;

const SESSION_MAX_AGE = Number(process.env.SESSION_MAX_AGE || 604800000);

const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME || "sessionId";

const isProduction = process.env.NODE_ENV === "production";

const secureCookies =
    process.env.COOKIE_SECURE === undefined
        ? isProduction
        : process.env.COOKIE_SECURE === "true";

if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
    throw new Error("SESSION_SECRET is missing or too short.");
}

if (!Number.isSafeInteger(SESSION_MAX_AGE) || SESSION_MAX_AGE <= 0) {
    throw new Error("Invalid SESSION_MAX_AGE");
}

export const sessionConfig = session({
    name: SESSION_COOKIE_NAME,

    secret: SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    rolling: true,

    cookie: {
        httpOnly: true,
        secure: secureCookies,
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE,
        path: "/",
    },
});
