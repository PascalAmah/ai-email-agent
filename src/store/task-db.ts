import mongoose, { Schema, model } from "mongoose";

const TaskSchema = new Schema({
  task: { type: String, required: true },
  due_date: { type: String, default: null },
  priority: { type: String, default: "normal" },
  sender: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

const TaskModel = model("Task", TaskSchema);

let isConnected = false;
export async function connectDB() {
  if (!isConnected) {
    await mongoose.connect(process.env.MONGO_URI!, {
      dbName: process.env.DB_NAME || "mastraAgentDB",
    });
    isConnected = true;
    console.log("✅ MongoDB connected");
  }
}

// Exported actions
export const taskDb = {
  save: async (task: any) => {
    await connectDB();
    const newTask = new TaskModel(task);
    await newTask.save();
    console.log("💾 Task saved to MongoDB:", task.task);
    return newTask;
  },
  list: async () => {
    await connectDB();
    return await TaskModel.find().sort({ createdAt: -1 }).lean();
  },
  clear: async () => {
    await connectDB();
    await TaskModel.deleteMany({});
    console.log("🧹 MongoDB tasks cleared");
  },
};
