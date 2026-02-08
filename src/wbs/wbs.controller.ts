import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { WbsService } from './wbs.service';

@Controller('wbs')
export class WbsController {

  constructor(
    private readonly service: WbsService
  ) {}

  @Post()
  create(@Body() body: any) {
    return this.service.create(body);
  }

  // obtener WBS por schedule
  @Get('schedule/:schedule_id')
  findBySchedule(
    @Param('schedule_id') schedule_id: string
  ) {
    return this.service.findBySchedule(
      Number(schedule_id)
    );
  }

  // recalcular progreso de un WBS específico
  @Get(':id/calculate-progress')
  calculateProgress(
    @Param('id') id: string
  ) {
    return this.service.calculateProgress(
      Number(id)
    );
  }

  // recalcular progreso de TODO el schedule
  @Get('schedule/:schedule_id/recalculate')
  recalculateSchedule(
    @Param('schedule_id') schedule_id: string
  ) {
    return this.service.calculateProgressBySchedule(
      Number(schedule_id)
    );
  }

}
