import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UploadedFile,
  UseInterceptors
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';

import { SchedulesService } from './schedules.service';
import { ScheduleImportService } from './schedule-import.service';
import { WbsService } from '../wbs/wbs.service';
import { TasksService } from '../tasks/tasks.service';
import { DataSource } from 'typeorm';

@Controller('schedules')
export class SchedulesController {

  constructor(
    private readonly service: SchedulesService,
    private readonly importService: ScheduleImportService,
    private readonly wbsService: WbsService,
    private readonly tasksService: TasksService,
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Get('project/:project_id')
  findByProject(@Param('project_id') project_id: string) {
    return this.service.findByProject(Number(project_id));
  }

  // IMPORTACIÓN COMPLETA CON PESO REAL
  @Post('import/:project_id')
  @UseInterceptors(FileInterceptor('file'))
  async importSchedule(
    @Param('project_id') project_id: string,
    @UploadedFile() file: any
  ) {

    if (!file) {
      return { error: 'No se recibió archivo' };
    }

    // 1. Parsear PDF
    const tasks =
      await this.importService.parsePdf(file.buffer);

    if (!tasks || tasks.length === 0) {
      return { error: 'No se detectaron tareas en el archivo' };
    }

    // 2. Crear Schedule
    const schedule =
      await this.service.create({
        project_id: Number(project_id),
        version: 'IMPORT_PDF',
        source: 'PDF',
        is_active: true,
      });

    // 3. Calcular duración total del proyecto
    const totalDuration =
      tasks.reduce(
        (sum, task) => sum + (task.duration_days || 0),
        0
      );

    let wbsCreated = 0;
    let tasksCreated = 0;

    // 4. Crear WBS y Tasks con peso real
    for (const task of tasks) {

      const level =
        task.wbs_code.split('.').length;

      const wbs =
        await this.wbsService.create({
          schedule_id: schedule.id,
          code: task.wbs_code,
          name: task.name,
          level: level,
          weight_master: 0,
          weight_project: 0,
          progress_calculated: 0,
        });

      wbsCreated++;

      // calcular peso real basado en duración
      const weight =
        totalDuration > 0
          ? (task.duration_days / totalDuration) * 100
          : 0;

      await this.tasksService.create({

        wbs_id: wbs.id,

        name: task.name,

        start_date: task.start_date,

        end_date: task.end_date,

        duration_days: task.duration_days,

        percent_complete: 0,

        weight: Number(weight.toFixed(2)),

        is_critical: false,

        status: 'PENDING',

      });

      tasksCreated++;
    }

    const createdTasks =
  await this.tasksService.findBySchedule(schedule.id);

createdTasks.sort(
  (a, b) =>
    new Date(a.start_date).getTime()
    -
    new Date(b.start_date).getTime()
);

for (let i = 0; i < createdTasks.length - 1; i++) {

  const current = createdTasks[i];
  const next = createdTasks[i + 1];

  await this.dataSource.query(
    `
    INSERT INTO pm.task_dependencies
    (task_id, depends_on_task_id, type, lag_days)
    VALUES ($1, $2, 'FS', 0)
    `,
    [next.id, current.id]
  );

}

    

    return {
      message: 'Cronograma importado y guardado correctamente',
      schedule_id: schedule.id,
      project_id: Number(project_id),
      total_duration_days: totalDuration,
      wbs_created: wbsCreated,
      tasks_created: tasksCreated,
    };

  }

}
