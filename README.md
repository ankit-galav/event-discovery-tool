# Event Discovery & Tracking Tool (Partial Build)

A JavaScript tool that scrapes event data from BookMyShow for a selected city and stores it in an Excel sheet. Built with Bun runtime.

## Features

- ✅ Scrapes events from BookMyShow for a specified city
- ✅ Stores event data in Excel format (.xlsx)
- ✅ Deduplicates events based on URL and name+date
- ✅ Updates existing events with new information
- ✅ Marks expired/past events automatically
- ✅ Tracks event details: name, date, venue, city, category, URL, status

## Prerequisites

- [Bun](https://bun.sh/) installed on your system
- Node.js is NOT required (Bun is the runtime)

## Installation

1. Clone or download this project
2. Install dependencies:
```bash
bun install
```

## Configuration

Create a `.env` file in the project root:

```env
# City to scrape events for
CITY=Mumbai

# Sheet file path
SHEET_PATH=./events.xlsx
```

### Supported Cities

You can use any city name that BookMyShow supports. Common examples:
- Mumbai
- Delhi
- Bangalore
- Chennai
- Hyderabad
- Pune
- Kolkata

## Usage

Run the scraper:

```bash
bun run index.js
```

Or:

```bash
bun start
```

The script will:
1. Scrape events from BookMyShow for the configured city
2. Load existing events from the Excel sheet (if it exists)
3. Add new events
4. Update existing events with new information
5. Mark expired events as "expired"
6. Save everything to the Excel sheet

## Output

The script creates/updates an Excel file (`events.xlsx` by default) with the following columns:

| Column | Description |
|--------|-------------|
| Event Name | Name of the event |
| Date | Event date |
| Venue | Venue name |
| City | City name |
| Category | Event category (Music, Comedy, etc.) |
| URL | Link to event page |
| Status | active/expired |
| Last Updated | Timestamp of last update |

## How It Works

### Data Extraction
- Uses web scraping to fetch event data from BookMyShow
- Extracts: event name, date, venue, city, category, URL
- Handles multiple HTML structures and fallback methods

### Deduplication Strategy
- Primary key: Event URL (most reliable)
- Fallback: Event name + date combination
- Prevents duplicate entries in the sheet

### Update Logic
- Compares scraped events with existing sheet data
- Updates fields if they've changed (date, venue, category)
- Always updates the "Last Updated" timestamp

### Expiry Handling
- Automatically checks event dates
- Marks events as "expired" if date is in the past
- Runs on every sync operation

## Project Structure

```
.
├── index.js           # Main entry point
├── scraper.js         # Web scraping logic for BookMyShow
├── sheetHandler.js    # Excel file operations
├── package.json       # Dependencies and scripts
├── .env              # Configuration (create this)
└── README.md         # This file
```

## Limitations (Partial Build)

This is Option A - Partial Build, which means:
- ✅ Works for one city at a time (configured via .env)
- ✅ Basic scraping and sheet updates
- ⚠️ No scheduling automation (can be added with cron/scheduler)
- ⚠️ Scraping may break if BookMyShow changes their HTML structure

## Troubleshooting

### No events found
- Check if the city name is correct
- BookMyShow website structure may have changed (selectors may need updating)
- Check network connectivity

### Scraping fails
- The script includes fallback sample data for testing
- You may need to update CSS selectors in `scraper.js` if BookMyShow changes their HTML

### Excel file errors
- Ensure write permissions in the project directory
- Close the Excel file if it's open in another program

## Future Enhancements (Full Build)

For a complete solution, consider adding:
- Multi-city support
- Automated scheduling (cron jobs, task scheduler)
- Google Sheets integration option
- Better error handling and retry logic
- Email/notification alerts
- Web dashboard for viewing events

## License

MIT
