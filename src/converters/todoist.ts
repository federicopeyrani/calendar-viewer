import {
  type Task as TodoistTask,
  TodoistApi,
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

  const taskDate = parseDate(task.due) ?? parseDate(task.deadline);

  if (!taskDate) {
    return false;
  }

  if (startDate && taskDate < startDate) {
    return false;
  }

  return !(endDate && taskDate > endDate);
};

const parseDate = (date: TodoistTask["due" | "deadline"]): Date | null => {
  const dateStringToUse = date?.date;

  if (!dateStringToUse) {
    return null;
  }

  // Date can be in the format "YYYY-MM-DD" or "YYYY-MM-DDTHH:MM".
  //
  // From https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date#date_time_string_format:
  //
  // "When the time zone offset is absent, date-only forms are interpreted as a
  // UTC time and date-time forms are interpreted as a local time. The
  // interpretation as a UTC time is due to a historical spec error that was not
  // consistent with ISO 8601 but could not be changed due to web compatibility."
  //
  // Thus, depending on the format, we need to parse it differently to ensure the
  // correct local time is used.

  if (dateStringToUse.length === 10) {
    // "YYYY-MM-DD" format
    return new Date(`${dateStringToUse}T00:00`);
  }

  // "YYYY-MM-DDTHH:MM" format
  return new Date(dateStringToUse);
};

const convert = (task: TodoistTask): Task => {
  const startDate = parseDate(task.due) ?? new Date();
  const deadlineDate = parseDate(task.deadline);
  return new Task(task.id, task.content, startDate, deadlineDate ?? undefined);
};
