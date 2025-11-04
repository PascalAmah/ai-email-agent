import { taskStore } from "./src/store/task-store";
import { taskDb } from "./src/store/task-db";
import dotenv from "dotenv";

dotenv.config();

const args = process.argv.slice(2);
const command = args[0];

async function main() {
  switch (command) {
    case "list":
      console.log("📋 In-memory tasks:");
      console.table(taskStore.list());

      console.log("\n🗄️ MongoDB tasks:");
      console.table(await taskDb.list());
      break;

    case "clear":
      taskStore.clear();
      await taskDb.clear();
      console.log("🧹 Cleared all tasks.");
      break;

    case "sync":
      const memoryTasks = taskStore.list();
      for (const t of memoryTasks) await taskDb.save(t);
      console.log(`✅ Synced ${memoryTasks.length} memory tasks to MongoDB.`);
      break;

    default:
      console.log(`
Usage:
  npx ts-node cli.ts list   # View tasks
  npx ts-node cli.ts clear  # Clear all tasks
  npx ts-node cli.ts sync   # Sync memory → MongoDB
      `);
  }
}

main();
