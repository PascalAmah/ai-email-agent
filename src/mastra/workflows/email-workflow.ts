import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
// import { emailAgent } from "../agents/email-agent";
import { fetchEmailTool } from "../tools/fetch-email-tool";
import { storeTaskTool } from "../tools/store-task-tool";
import { notifyUserTool } from "../tools/notify-user-tool";

const processEmails = createStep({
  id: "process-emails",
  description: "Fetch unread emails, extract tasks, and store them.",
  inputSchema: z.object({ limit: z.number().default(2) }),
  outputSchema: z.object({
    processedCount: z.number(),
    storedCount: z.number(),
  }),

  execute: async ({ mastra, inputData, runtimeContext }) => {
    console.log("⚙️ Starting processEmails step...");

    const emails = await fetchEmailTool.execute({
      context: { limit: inputData.limit },
      runtimeContext,
    });

    console.log(`📨 Retrieved ${emails.length} email(s)`);

    // --- Step 2: Prepare the LLM agent ---
    const agent = mastra.getAgent("emailAgent");
    let storedCount = 0;

    // --- Step 3: Process each email ---
    for (const email of emails) {
      console.log(`🧠 Processing email from ${email.from}: "${email.subject}"`);

      const prompt = `
Extract actionable task details from this email:
"${email.text}"

Respond as *pure JSON only*, without markdown or code fences.
JSON format:
{
  "task": string,
  "due_date": string | null,
  "priority": string,
  "isActionable": boolean
}
`;

      const response = await agent.generate(prompt);
      let parsed;

      try {
        // --- Clean Gemini's fenced output ---
        const cleanText = response.text
          .replace(/```json/gi, "")
          .replace(/```/g, "")
          .trim();

        parsed = JSON.parse(cleanText);
      } catch (err) {
        console.warn("⚠️ Could not parse agent response:", response.text);
        continue;
      }

      // --- Step 4: Store actionable tasks ---
      if (parsed.isActionable) {
        console.log(`💾 Storing actionable task: ${parsed.task}`);

        await storeTaskTool.execute({
          context: {
            task: parsed.task,
            due_date: parsed.due_date,
            priority: parsed.priority,
            sender: email.from,
          },
          runtimeContext,
        });

        // --- Step 5: Notify the user ---
        await notifyUserTool.execute({
          context: {
            to: email.from,
            message: `✅ Task saved: ${parsed.task}`,
          },
          runtimeContext,
        });

        storedCount++;
      } else {
        console.log(`⚪ Skipping non-actionable email: "${email.subject}"`);
      }
    }

    console.log("✅ Finished processing all emails");
    return { processedCount: emails.length, storedCount };
  },
});

// --- Define the workflow ---
export const emailWorkflow = createWorkflow({
  id: "email-workflow",
  inputSchema: z.object({ limit: z.number().default(2) }),
  outputSchema: z.object({
    processedCount: z.number(),
    storedCount: z.number(),
  }),
})
  .then(processEmails)
  .commit();
