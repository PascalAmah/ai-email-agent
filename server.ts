// server.ts
import express from "express";
import { taskStore } from "./src/store/task-store";
import { taskDb } from "./src/store/task-db";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(express.json());

// Get all tasks (in-memory + MongoDB)
app.get("/tasks", async (req, res) => {
  const memoryTasks = taskStore.list();
  const dbTasks = await taskDb.list();

  res.json({
    inMemory: memoryTasks,
    mongo: dbTasks,
    total: memoryTasks.length + dbTasks.length,
  });
});

// Clear both stores
app.delete("/tasks", async (req, res) => {
  taskStore.clear();
  await taskDb.clear();
  res.json({ message: "🧹 All tasks cleared successfully" });
});

// Sync memory → MongoDB
app.post("/tasks/sync", async (req, res) => {
  const memoryTasks = taskStore.list();
  for (const t of memoryTasks) await taskDb.save(t);
  res.json({
    message: "✅ Synced memory tasks to MongoDB",
    count: memoryTasks.length,
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () =>
  console.log(`🚀 Task API running at http://localhost:${PORT}`)
);
