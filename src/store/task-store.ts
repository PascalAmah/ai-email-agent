interface Task {
  id: string;
  task: string;
  due_date?: string | null;
  priority?: string;
  sender?: string;
  createdAt: Date;
}

const tasks: Task[] = [];

export const taskStore = {
  add: (task: Omit<Task, "id" | "createdAt">) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      createdAt: new Date(),
      ...task,
    };
    tasks.push(newTask);
    return newTask;
  },
  list: () => [...tasks],
  clear: () => {
    tasks.length = 0;
  },
};
