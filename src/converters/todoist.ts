import {
  TodoistApi,
  type Task as TodoistTask,
} from "@doist/todoist-api-typescript";
import { Task } from "@/entries/Task.ts";

export interface Options {
  startDate?: Date;
  endDate?: Date;
}

export const from = async (
  apiToken: string,
  options: Options = {},
): Promise<Task[]> => {
  const api = new TodoistApi(apiToken);

  console.log("Fetching tasks from Todoist...");

  try {
    const { results } = await api.getTasks();

    return results
      .filter((task) => filterByDateRange(task, options))
      .map((task) => convert(task));
  } catch (error) {
    console.error("Error fetching tasks from Todoist:", error);
    throw error;
  }
};

const filterByDateRange = (
  task: TodoistTask,
  { startDate, endDate }: Options,
): boolean => {
  if (!task.due) {
    return false;
  }

  const taskDate = parseDueDate(task.due);

  if (!taskDate) {
    return false;
  }

  if (startDate && taskDate < startDate) {
    return false;
  }

  return !(endDate && taskDate > endDate);
};

const parseDueDate = (due: TodoistTask["due"]): Date | null => {
  if (!due) {
    return null;
  }

  // If datetime is available, use it
  if (due.datetime) {
    console.log("Parsing due date with time:", due.datetime);
    return new Date(due.datetime);
  }

  // Otherwise use date (which is just YYYY-MM-DD)
  if (due.date) {
    console.log("Parsing due date without time:", due.date);
    const date = new Date(due.date);
    date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
    return date;
  }

  return null;
};

const convert = (task: TodoistTask): Task => {
  const startDate = parseDueDate(task.due) ?? new Date();
  return new Task(task.id, task.content, startDate);
};
