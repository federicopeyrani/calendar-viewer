import { serve } from "bun";
import index from "./index.html";
import wretch from "wretch";
import { from as fromTodoist } from "@/converters/todoist.ts";

const server = serve({
  port: 3001,
  routes: {
    "/*": index,
    "/calendar": async () =>
      new Response(
        await wretch()
          .url(Bun.env["CALENDAR_URL"] ?? "")
          .get()
          .text(),
      ),
    "/todoist": async (req) => {
      const apiToken = Bun.env["TODOIST_API_TOKEN"] ?? "";
      if (!apiToken) {
        return new Response(
          JSON.stringify({ error: "TODOIST_API_TOKEN not set" }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" },
          },
        );
      }

      const url = new URL(req.url);
      const startDateParam = url.searchParams.get("startDate");
      const endDateParam = url.searchParams.get("endDate");

      const options = {
        startDate: startDateParam ? new Date(startDateParam) : undefined,
        endDate: endDateParam ? new Date(endDateParam) : undefined,
      };

      const tasks = await fromTodoist(apiToken, options);
      return new Response(JSON.stringify(tasks), {
        headers: { "Content-Type": "application/json" },
      });
    },
  },
  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
