export function themeMiddleware(req, res, next) {
    const savedTheme = req.cookies?.theme;

    res.locals.theme = savedTheme === "dark" ? "dark" : "light";

    res.locals.currentPath = req.path;
    res.locals.currentUrl = req.originalUrl;

    next();
}
