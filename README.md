# calendar-viewer

A calendar viewer that displays events from iCal feeds and Todoist tasks.

## Setup

To install dependencies:

```bash
bun install
```

## Configuration

Create a `.env` file or set the following environment variables:

- `CALENDAR_URL`: URL to your iCal feed (required)
- `TODOIST_API_TOKEN`: Your Todoist API token (optional, for Todoist integration)

Example `.env` file:

```
CALENDAR_URL=https://calendar.google.com/calendar/ical/your-calendar/basic.ics
TODOIST_API_TOKEN=your-todoist-api-token-here
```

To get your Todoist API token, go to [Todoist Settings > Integrations > Developer](https://todoist.com/app/settings/integrations/developer).

## Development

To start a development server:

```bash
bun dev
```

## Production

To run for production:

```bash
bun start
```

## Features

- Display iCal calendar events
- Display Todoist tasks with due dates
- Filter events and tasks by date range
- Responsive calendar view

This project was created using `bun init` in bun v1.3.1. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
