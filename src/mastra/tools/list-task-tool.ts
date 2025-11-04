import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { taskStore } from "../../store/task-store";

export const listTasksTool = createTool({
  id: "list-tasks",
  description: "List all stored tasks in memory.",
  inputSchema: z.object({}),
  outputSchema: z.array(
    z.object({
      id: z.string(),
      task: z.string(),
      due_date: z.string().nullable().optional(),
      priority: z.string().optional(),
      sender: z.string().optional(),
    })
  ),
  execute: async () => {
    const tasks = taskStore.list();
    console.log("📋 Current Tasks:", tasks.length);
    return tasks;
  },
});
