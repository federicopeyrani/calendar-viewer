[![Calendar Viewer Screenshot](./preview.jpeg)](./preview.jpeg)

# Calendar Viewer

A unified calendar interface that combines events from iCal feeds with tasks from Todoist, displaying them together in a clean, time-aware weekly view.

## The Main Feature

Calendar Viewer solves a fundamental problem with traditional calendar applications: the need to constantly scroll vertically to see your full day. Instead of forcing you to navigate up and down through 24 hours of equal-height time slots, this calendar uses an adaptive compression algorithm that keeps your entire schedule visible at once.

The layout engine analyzes the temporal distribution of your events and dynamically adjusts the height of each 15-minute quarter-hour block. Periods with no events are compressed to minimal height, while time slots containing events expand proportionally based on event density and duration. Empty morning hours before your first meeting shrink down, lunch breaks with back-to-back appointments get more vertical space, and quiet evening periods compress again. This creates a natural rhythm where the calendar expands and contracts throughout the day, allocating screen real estate exactly where you need it.

The algorithm works by assigning weights to each quarter-hour interval across all visible days, calculating optimal proportions that ensure longer events receive adequate vertical space without wasting pixels on empty time periods. These weights are converted to CSS Grid fractional units that fluidly resize as you add or remove events, maintaining the full-day overview while adapting to your schedule's unique pattern.

## Additional Features

Beyond the adaptive layout, Calendar Viewer brings together your scheduled events and tasks into a single, cohesive view. It fetches events from any iCal-compatible calendar (like Google Calendar, Outlook, or Apple Calendar) and seamlessly integrates them with your Todoist tasks, automatically filtering to show only items with due dates within a two-week window.

The calendar intelligently handles different types of entries. All-day events appear at the top of each day with a distinctive style, regular timed events are displayed in their proper time slots, and Todoist tasks appear with interactive checkboxes. Each type has its own visual treatment to make scanning your schedule effortless.

A live current-time indicator moves across the calendar as time progresses, updating every minute to help you stay oriented throughout your day. The layout automatically calculates optimal spacing for overlapping events, ensuring everything remains visible and readable even when your schedule gets busy.

The application handles recurring events correctly by expanding them within the visible date range, and it gracefully manages tasks without specific times by treating them as all-day items. Everything updates in real-time through a responsive React interface built with TypeScript for type safety.

## Getting Started

Installation is straightforward with Bun. Clone the repository and install dependencies:

```bash
bun install
```

Before running the application, you'll need to configure it with your calendar and task sources. Create a `.env` file in the project root with the following variables:

```
CALENDAR_URL=https://calendar.google.com/calendar/ical/your-calendar/basic.ics
TODOIST_API_TOKEN=your-todoist-api-token-here
```

The `CALENDAR_URL` is required and should point to an iCal feed from your calendar provider. The `TODOIST_API_TOKEN` is optional but needed if you want task integration. You can obtain your Todoist API token from the [Todoist Settings > Integrations > Developer](https://todoist.com/app/settings/integrations/developer) page.

For development, start the server with hot reloading enabled:

```bash
bun dev
```

For production deployment, run:

```bash
bun start
```

The application will be available in your browser, displaying events from yesterday through the next two weeks.

## Technical Details

This project is built with React 19 and TypeScript, running on the Bun runtime for fast performance. The backend serves calendar data through simple HTTP endpoints, fetching and parsing iCal feeds using the ical.js library with ical-expander for recurring event support. Todoist integration uses the official Todoist API TypeScript client.

The calendar layout system uses a custom adapter pattern that converts time-based events into CSS Grid coordinates, with intelligent weight calculations for optimal column sizing. Styling is handled by Tailwind CSS 4, and the build process leverages Bun's native bundler with Tailwind plugin support for efficient compilation.

Testing is available through Bun's built-in test runner. Run all tests with:

```bash
bun test
```

Or test specific files:

```bash
bun test src/path/to/file.test.ts
```
