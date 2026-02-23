import { NextRequest, NextResponse } from "next/server";

const ALLOWED_HOSTS = ["data.kalbarprov.go.id"];

export async function GET(request: NextRequest) {
    const targetUrl = request.nextUrl.searchParams.get("url");

    if (!targetUrl) {
        return NextResponse.json(
            { error: "Parameter 'url' wajib diisi" },
            { status: 400 }
        );
    }

    try {
        const parsed = new URL(targetUrl);
        if (!ALLOWED_HOSTS.includes(parsed.hostname)) {
            return NextResponse.json(
                { error: "Host tidak diizinkan" },
                { status: 403 }
            );
        }

        const upstream = await fetch(targetUrl, {
            headers: { Accept: "*/*" },
            signal: AbortSignal.timeout(30_000),
        });

        if (!upstream.ok) {
            return NextResponse.json(
                { error: `Upstream error: ${upstream.status}` },
                { status: upstream.status }
            );
        }

        const contentType = upstream.headers.get("content-type") || "application/octet-stream";
        const body = await upstream.arrayBuffer();

        return new NextResponse(body, {
            status: 200,
            headers: {
                "Content-Type": contentType,
                "Cache-Control": "public, max-age=300",
            },
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Proxy error";
        return NextResponse.json({ error: message }, { status: 502 });
    }
}
