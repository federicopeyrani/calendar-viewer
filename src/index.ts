import { serve } from "bun";
import index from "./index.html";
import wretch from "wretch";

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
  },
  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
