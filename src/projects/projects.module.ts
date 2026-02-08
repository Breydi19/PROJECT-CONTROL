import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';

import { Project } from './project.entity';
import { Schedule } from '../schedules/schedule.entity';
import { WbsNode } from '../wbs/wbs-node.entity';
import { Task } from '../tasks/task.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Project,
      Schedule,
      WbsNode,
      Task, // ← ESTA ES LA CLAVE
    ]),
  ],
  providers: [ProjectsService],
  controllers: [ProjectsController],
  exports: [ProjectsService],
})
export class ProjectsModule {}


