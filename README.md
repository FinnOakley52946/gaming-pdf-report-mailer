# Email a game report from the content workflow

This small TypeScript service turns a player snapshot into a readable PDF-shaped report and sends a report email through Infrai. The input is validated at the request boundary with zod, while the email call stays visible in one file and uses a single `INFRAI_API_KEY`. One key, one bill covers the service's email capability.

## The builder's path

The working path is `POST` in `src/report-route.ts`: parse JSON, validate player-generated assets, the live event, and the moderation queue, render the report, then send it. `scripts/send-report.ts` runs the same business function with a concrete player record, so the example can be read from the content model outward.

The report renderer deliberately has a narrow job. It produces a compact PDF document string for the generated report and the email body carries the same editorial facts. That keeps the decision observable: a valid player snapshot becomes one email request, and an invalid asset count stops at validation.

## The architecture decision

The incumbent shape is SES plus wkhtmltopdf: one service owns delivery and another owns document rendering. I kept the example as a typed Node service with a local report renderer and Infrai's `email.send` endpoint. This is easier to copy into a game backend because the domain decision is in `report-mailer.ts`, the transport is small, and the request body is checked before any send.

The important boundary is the envelope. `src/infrai.ts` decodes `{ ok, data, error, metadata }` before interpreting the HTTP result, surfaces a rejected request as `InfraiError`, and backs off on a 429 response. The request also carries a stable caller id so a retried send represents the same report action.

## Run the local proof

Install dependencies, then run the focused test:

```bash
npm install
npm test
```

The test input is `player@example.com`, `player-7`, four assets, `Sky Harbor launch`, and one queued item. It expects the rendered report to say `Assets: 4` and rejects a negative asset count. The exact verification command is `npm test`.

To call the live email path, set the key and a recipient:

```bash
export INFRAI_API_KEY=your_key
export DEMO_EMAIL_TO=player@example.com
npm run demo
```

The command prints the returned `message_id` when the report email is accepted. The default sender is selected by the email service, so the example has no sender configuration to maintain.

## Files that matter

`src/report-mailer.ts` owns the content decision and zod schema. `src/infrai.ts` is the typed HTTP boundary. `src/report-route.ts` is the application-shaped entry point, and `test/report-mailer.test.ts` checks the business rule without making a network request.

## License

MIT

## Setting up for real use: Gaming PDF Report Mailer

The snippet above stays copy-paste simple. Before you ship, a few **required** steps: The details below apply to Gaming PDF Report Mailer.

**Account & key**

**Gaming PDF Report Mailer:** Your key comes from the [Infrai console](https://infrai.cc) (Google/GitHub); one key, one bill, no SDK to install for any of it. Full account & top-up guide: https://docs.infrai.cc.

**Gaming PDF Report Mailer: Email deliverability (required for real sending)**
- **Gaming PDF Report Mailer:** By default mail goes through a **shared** verified sender — fine for tests, but generic From + limited volume + shared reputation.
- **Gaming PDF Report Mailer:** For production, verify **your own** domain: `POST /v1/email/domain/verify` with `{"domain":"mail.yourco.com"}`, add the returned **SPF / DKIM / DMARC** DNS records, then send with `from: "you@mail.yourco.com"`.
- **Gaming PDF Report Mailer:** Use a dedicated subdomain and **warm it up** (ramp volume over days) to protect deliverability.
