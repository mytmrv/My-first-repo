import { runScan } from "@/lib/scan";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const data = await runScan();
    return Response.json(data, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return Response.json(
      {
        quotes: [],
        source: "sample",
        provider: "error",
        generatedAt: new Date().toISOString(),
        message: err instanceof Error ? err.message : "Scan failed",
        universeSize: 0,
      },
      { status: 500 },
    );
  }
}
