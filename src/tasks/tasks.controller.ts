import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { TasksService } from './tasks.service';

@Controller('tasks')
export class TasksController {

  constructor(private readonly service: TasksService) {}

  @Post()
  create(@Body() body: any) {
    return this.service.create(body);
  }

  @Get('wbs/:wbs_id')
  findByWbs(@Param('wbs_id') wbs_id: string) {
    return this.service.findByWbs(Number(wbs_id));
  }

}
