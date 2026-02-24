export async function authMiddleware(c, next) {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) {
        return c.json({ error: 'Missing authorization header' }, 401);
    }
    const token = authHeader.replace('Bearer ', '');
    const validToken = process.env.API_TOKEN;
    if (!validToken) {
        console.warn('API_TOKEN not set, skipping auth');
        await next();
        return;
    }
    if (token !== validToken) {
        return c.json({ error: 'Invalid token' }, 401);
    }
    await next();
}
//# sourceMappingURL=auth.js.map