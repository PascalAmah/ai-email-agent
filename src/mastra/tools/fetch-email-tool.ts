import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { ImapFlow, FetchMessageObject } from "imapflow";
import { simpleParser } from "mailparser";

export const fetchEmailTool = createTool({
  id: "fetch-email",
  description: "Fetch unread emails from an IMAP inbox (non-streaming, safe).",
  inputSchema: z.object({ limit: z.number().default(5) }),
  outputSchema: z.array(
    z.object({
      from: z.string(),
      subject: z.string(),
      text: z.string(),
    })
  ),

  execute: async ({ context }) => {
    console.log("📬 Connecting to IMAP server...");

    const client = new ImapFlow({
      host: process.env.IMAP_HOST!,
      port: Number(process.env.IMAP_PORT!) || 993,
      secure: true,
      auth: {
        user: process.env.IMAP_USER!,
        pass: process.env.IMAP_PASS!,
      },
      logger: false,
    });

    const emails: { from: string; subject: string; text: string }[] = [];

    try {
      await client.connect();
      console.log("✅ Connected to IMAP");

      const lock = await client.getMailboxLock("INBOX");
      try {
        const messages = await client.search({ seen: false });
        const limit = context.limit || 3;
        let messageIds = Array.isArray(messages) ? messages : [];
        messageIds.sort((a, b) => b - a);

        messageIds = messageIds.slice(0, limit);
        console.log(`📨 Found ${messageIds.length} unread emails`);

        for (const uid of messageIds) {
          console.log(`🔍 Fetching message UID ${uid}...`);
          const msg = (await client.fetchOne(uid, {
            source: true,
          })) as false | FetchMessageObject;

          if (!msg || !("source" in msg) || !msg.source) {
            console.warn(`⚠️ No source found for message UID ${uid}`);
            continue;
          }

          const parsed = await simpleParser(msg.source);
          console.log(`✅ Parsed: ${parsed.subject}`);

          emails.push({
            from: parsed.from?.text || "Unknown Sender",
            subject: parsed.subject || "(No Subject)",
            text: parsed.text?.trim() || "",
          });

          await client.messageFlagsAdd(uid, ["\\Seen"]);
        }

        console.log("🧭 Finished fetching all emails");
      } finally {
        lock.release();
      }
    } catch (err) {
      console.error("❌ IMAP Fetch Error:", err);
    } finally {
      try {
        console.log("🔌 Logging out...");
        await client.logout();
      } catch (e) {
        console.warn("⚠️ Logout failed:", e);
      }

      try {
        client.close();
      } catch (e) {
        console.warn("⚠️ Close failed:", e);
      }

      console.log("✅ Connection fully closed.");
    }

    console.log(`✅ Returning ${emails.length} emails`);
    return emails;
  },
});
