import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { taskStore } from "../../store/task-store";
import { taskDb } from "../../store/task-db";

export const storeTaskTool = createTool({
  id: "store-task",
  description: "Store extracted tasks in memory and MongoDB.",
  inputSchema: z.object({
    task: z.string(),
    due_date: z.string().nullable().optional(),
    priority: z.string().optional(),
    sender: z.string().optional(),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    task: z.string(),
  }),
  execute: async ({ context, runtimeContext }) => {
    const { task, due_date, priority, sender } = context;

    // Save in-memory
    const savedInMemory = taskStore.add({
      task,
      due_date,
      priority,
      sender,
    });
    console.log("📝 Task stored in-memory:", savedInMemory.task);

    // Save in MongoDB
    try {
      await taskDb.save(savedInMemory);
    } catch (err) {
      console.error("❌ MongoDB save failed:", err);
    }

    return {
      success: true,
      task: savedInMemory.task,
    };
  },
});
