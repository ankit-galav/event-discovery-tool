import ExcelJS from 'exceljs';

export class SheetHandler {
  constructor(filePath) {
    this.filePath = filePath;
    this.workbook = new ExcelJS.Workbook();
  }

  setupHeaders(worksheet) {
    worksheet.columns = [
      { header: 'Event Name', key: 'name', width: 30 },
      { header: 'Date', key: 'date', width: 20 },
      { header: 'Venue', key: 'venue', width: 25 },
      { header: 'City', key: 'city', width: 15 },
      { header: 'Category', key: 'category', width: 15 },
      { header: 'URL', key: 'url', width: 50 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Last Updated', key: 'scrapedAt', width: 25 }
    ];

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };
  }

  async writeEvents(events) {
    this.workbook = new ExcelJS.Workbook();
    const worksheet = this.workbook.addWorksheet('Events');
    this.setupHeaders(worksheet);

    events.forEach(event => {
      const row = worksheet.addRow([
        event.name,
        event.date,
        event.venue,
        event.city,
        event.category,
        event.url,
        event.status,
        event.scrapedAt || new Date().toISOString()
      ]);

      if (event.url) {
        const urlCell = row.getCell(6);
        urlCell.value = { text: event.url, hyperlink: event.url };
        urlCell.font = { color: { argb: 'FF0000FF' }, underline: true };
      }
    });

    await this.workbook.xlsx.writeFile(this.filePath);
    console.log(`✓ Written ${events.length} events to sheet`);
  }
}
