import { z } from "zod";
import { sendEmail } from "./infrai.ts";

export const reportRequest = z.object({
  userEmail: z.string().email(),
  playerId: z.string().min(1),
  assetCount: z.number().int().nonnegative(),
  liveEvent: z.string().min(1),
  moderationQueueSize: z.number().int().nonnegative(),
});

export type ReportRequest = z.infer<typeof reportRequest>;

export function renderPdfReport(input: ReportRequest): string {
  return `%PDF-1.4\nPlayer report\nPlayer: ${input.playerId}\nAssets: ${input.assetCount}\nEvent: ${input.liveEvent}\nModeration queue: ${input.moderationQueueSize}\n%%EOF`;
}

export async function emailPlayerReport(raw: unknown, requestId: string) {
  const input = reportRequest.parse(raw);
  const pdf = renderPdfReport(input);
  const body = [
    `Player report for ${input.playerId}`,
    `Generated PDF bytes: ${pdf.length}`,
    `Live event: ${input.liveEvent}`,
    `Assets awaiting review: ${input.moderationQueueSize}`,
  ].join("\n");
  return sendEmail({
    to: input.userEmail,
    subject: `Game report for ${input.playerId}`,
    body,
  }, requestId);
}
