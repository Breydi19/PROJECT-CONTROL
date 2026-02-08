import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ProjectsService } from './projects.service';

@Controller('projects')
export class ProjectsController {

  constructor(private readonly service: ProjectsService) {}

  // ESTE DEBE IR PRIMERO
  @Get('dashboard')
  dashboard() {
    return this.service.getDashboard();
  }

  @Get()
  getProjects() {
    return this.service.findAll();
  }

  @Get(':id/calculate-progress')
  calculateProgress(@Param('id') id: string) {
    return this.service.calculateProgress(Number(id));
  }

  @Get(':id/forecast')
  forecast(@Param('id') id: string) {
    return this.service.calculateForecast(Number(id));
  }

  // NUEVO ENDPOINT FULL PROJECT
  @Get(':id/full')
  getFullProject(@Param('id') id: string) {
    return this.service.getFullProject(Number(id));
  }

  @Get(':id/timeline')
getTimeline(@Param('id') id: string) {
  return this.service.getTimeline(Number(id));
}

@Get(':id/timeline-analysis')
getTimelineAnalysis(
  @Param('id') id: string
) {
  return this.service.getTimelineAnalysis(
    Number(id)
  );
}

@Get(':id/gantt')
getGantt(@Param('id') id: string) {
  return this.service.getGantt(Number(id));
}

@Get(':id/kpis')
getProjectKPIs(@Param('id') id: string) {
  return this.service.getProjectKPIs(Number(id));
}

@Get(':id/critical-path')
getCriticalPath(@Param('id') id: string) {
  return this.service.getCriticalPath(Number(id));
}







  // ESTE SIEMPRE VA DESPUÉS DE LOS OTROS :id/*
  @Get(':id')
  getProject(@Param('id') id: string) {
    return this.service.findOne(Number(id));
  }

  @Post()
  createProject(@Body() body: any) {
    return this.service.create(body);
  }

}
