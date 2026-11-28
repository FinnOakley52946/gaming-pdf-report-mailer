import { emailPlayerReport } from "../src/report-mailer.ts";

const recipient = process.env.DEMO_EMAIL_TO;
if (!recipient) throw new Error("DEMO_EMAIL_TO is required");

const result = await emailPlayerReport({
  userEmail: recipient,
  playerId: "player-2048",
  assetCount: 12,
  liveEvent: "Neon Arena weekend",
  moderationQueueSize: 2,
}, "demo-player-2048-report");
console.log("report email accepted:", result);
