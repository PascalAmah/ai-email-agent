import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export const notifyUserTool = createTool({
  id: "notify-user",
  description: "Notify a user via email (mock).",
  inputSchema: z.object({
    to: z.string(),
    message: z.string(),
  }),
  outputSchema: z.object({
    sent: z.boolean(),
  }),
  execute: async ({ context }) => {
    console.log(`📧 Notification sent to ${context.to}: ${context.message}`);
    return { sent: true };
  },
});
