import { emailPlayerReport } from "./report-mailer.ts";

export async function POST(request: Request): Promise<Response> {
  try {
    const requestId = request.headers.get("x-report-request-id") ?? crypto.randomUUID();
    const result = await emailPlayerReport(await request.json(), requestId);
    return Response.json({ ok: true, data: result });
  } catch (error) {
    return Response.json({ ok: false, error: String(error) }, { status: 400 });
  }
}
