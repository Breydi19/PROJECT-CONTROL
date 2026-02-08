import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { WbsNode } from './wbs-node.entity';
import { WbsService } from './wbs.service';
import { WbsController } from './wbs.controller';

// IMPORTAR Task entity
import { Task } from '../tasks/task.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WbsNode,
      Task, // ESTA LÍNEA SOLUCIONA EL ERROR
    ]),
  ],

  providers: [WbsService],

  controllers: [WbsController],

  exports: [WbsService],
})
export class WbsModule {}
