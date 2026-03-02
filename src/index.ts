import express, { Request, Response } from "express";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ─── Types ───────────────────────────────────────────────────────────

interface CheckResult {
    url: string;
    status: number;
    ok: boolean;
    redirect: boolean;
    finalUrl: string;
    responseTime: number;
}

// ─── Core URL Check Logic ────────────────────────────────────────────

async function checkUrl(url: string): Promise<CheckResult> {
    const start = performance.now();

    try {
        const response = await fetch(url, {
            method: "GET",
            redirect: "follow",
            signal: AbortSignal.timeout(15_000), // 15s timeout
        });

        const responseTime = Math.round(performance.now() - start);
        const finalUrl = response.url || url;

        return {
            url,
            status: response.status,
            ok: response.ok,
            redirect: finalUrl !== url,
            finalUrl,
            responseTime,
        };
    } catch (error) {
        const responseTime = Math.round(performance.now() - start);
        const message = error instanceof Error ? error.message : "Unknown error";

        return {
            url,
            status: 0,
            ok: false,
            redirect: false,
            finalUrl: url,
            responseTime,
        };
    }
}

// ─── Routes ──────────────────────────────────────────────────────────

// Health check
app.get("/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Single URL check — GET /check?url=https://example.com
app.get("/check", async (req: Request, res: Response) => {
    const url = req.query.url as string;

    if (!url) {
        res.status(400).json({ error: "Missing 'url' query parameter" });
        return;
    }

    try {
        new URL(url);
    } catch {
        res.status(400).json({ error: "Invalid URL format" });
        return;
    }

    const result = await checkUrl(url);
    res.json(result);
});

// Bulk URL check — POST /check  { "urls": ["...", "..."] }
app.post("/check", async (req: Request, res: Response) => {
    const { urls } = req.body;

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
        res.status(400).json({ error: "Body must contain 'urls' array" });
        return;
    }

    if (urls.length > 100) {
        res.status(400).json({ error: "Maximum 100 URLs per request" });
        return;
    }

    // Validate all URLs first
    for (const url of urls) {
        try {
            new URL(url);
        } catch {
            res.status(400).json({ error: `Invalid URL format: ${url}` });
            return;
        }
    }

    const results = await Promise.all(urls.map(checkUrl));
    res.json(results);
});

// ─── Start Server ────────────────────────────────────────────────────

app.listen(PORT, () => {
    console.log(`🔗 URL Checker running on http://localhost:${PORT}`);
    console.log(`   GET  /check?url=<url>   — check single URL`);
    console.log(`   POST /check             — check multiple URLs`);
    console.log(`   GET  /health            — health check`);
});
