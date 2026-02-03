import { scrapeBookMyShowEvents } from './scraper.js';
import { SheetHandler } from './sheetHandler.js';

async function main() {
    console.log('=== Event Discovery & Tracking Tool ===\n');

    const city = process.env.CITY || 'Jaipur';
    const sheetPath = process.env.SHEET_PATH || './events.xlsx';

    console.log(`Configuration:`);
    console.log(`  City: ${city}`);
    console.log(`  Sheet Path: ${sheetPath}\n`);

    try {
        console.log(`Scraping events for ${city}...`);
        const events = await scrapeBookMyShowEvents(city);

        if (events.length === 0) {
            console.warn(`No events found for ${city}. Please check:`);
            console.warn('  1. The city name is correct');
            console.warn('  2. BookMyShow website structure hasn\'t changed');
            console.warn('  3. Network connectivity');
            return;
        }

        console.log(`✓ Scraped ${events.length} events\n`);

        console.log(`Writing events to sheet...`);
        const sheetHandler = new SheetHandler(sheetPath);
        await sheetHandler.writeEvents(events);

        console.log(`\n=== Complete ===`);
        console.log(`  Total events written: ${events.length}`);
        console.log(`\nSheet saved to: ${sheetPath}`);
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

main();
