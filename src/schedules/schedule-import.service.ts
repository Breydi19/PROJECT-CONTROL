import { Injectable } from '@nestjs/common';

const pdfParse = require('pdf-parse');

@Injectable()
export class ScheduleImportService {

  async parsePdf(buffer: Buffer) {

    const data = await pdfParse(buffer);

    const text: string = data.text || '';

    const lines = text
      .split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 5);

    const tasks: any[] = [];

    for (const line of lines) {

      const match = line.match(
        /^(\d+(\.\d+)?)\s*(.*?)\s*(\d+)\s*días.*?(\d+\/\d+\/\d+).*?(\d+\/\d+\/\d+)/
      );

      if (!match) continue;

      const wbs_code = match[1];

      const name = match[3];

      const duration_days =
        parseInt(match[4]);

      const start_date =
        this.parseDate(match[5]);

      const end_date =
        this.parseDate(match[6]);

      tasks.push({
        wbs_code,
        name,
        duration_days,
        start_date,
        end_date,
        percent_complete: 0,
        is_critical: false,
        status: 'PENDING',
      });

    }

    return tasks;
  }

  parseDate(dateStr: string) {

    const parts =
      dateStr.split('/');

    const day = parts[0];
    const month = parts[1];
    const year = '20' + parts[2];

    return `${year}-${month}-${day}`;
  }

}
