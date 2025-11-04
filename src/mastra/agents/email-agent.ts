import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";
import { fetchEmailTool } from "../tools/fetch-email-tool";
import { storeTaskTool } from "../tools/store-task-tool";
import { notifyUserTool } from "../tools/notify-user-tool";
import { listTasksTool } from "../tools/list-task-tool";

export const emailAgent = new Agent({
  name: "Email Task Agent",
  model: "google/gemini-2.5-flash",
  instructions: `
You are an intelligent assistant that reads emails and extracts actionable tasks.

When analyzing an email:
- Identify if the message requests a clear action.
- If yes, summarize the task in one short sentence.
- Infer a due date if mentioned or implied.
- Assign a priority: low, medium, or high.
Return structured JSON with keys:
{ "task": string, "due_date": string | null, "priority": string, "isActionable": boolean }.
  `,
  tools: { fetchEmailTool, storeTaskTool, listTasksTool, notifyUserTool },
  memory: new Memory({
    storage: new LibSQLStore({
      url: "file:../mastra.db",
    }),
  }),
});
