import assert from "node:assert/strict";
import { reportRequest, renderPdfReport } from "../src/report-mailer.ts";

const input = {
  userEmail: "player@example.com",
  playerId: "player-7",
  assetCount: 4,
  liveEvent: "Sky Harbor launch",
  moderationQueueSize: 1,
};

const parsed = reportRequest.parse(input);
assert.match(renderPdfReport(parsed), /Assets: 4/);
assert.throws(() => reportRequest.parse({ ...input, assetCount: -1 }));
console.log("report boundary and PDF decision passed");
