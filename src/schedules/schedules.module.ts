import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Schedule } from './schedule.entity';
import { SchedulesService } from './schedules.service';
import { SchedulesController } from './schedules.controller';
import { ScheduleImportService } from './schedule-import.service';

import { WbsModule } from '../wbs/wbs.module';
import { TasksModule } from '../tasks/tasks.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Schedule]),
    WbsModule,
    TasksModule,
  ],
  providers: [
    SchedulesService,
    ScheduleImportService,
  ],
  controllers: [
    SchedulesController,
  ],
})
export class SchedulesModule {}
