import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { WbsNode } from './wbs-node.entity';
import { Task } from '../tasks/task.entity';

@Injectable()
export class WbsService {

  constructor(
    @InjectRepository(WbsNode)
    private readonly wbsRepo: Repository<WbsNode>,

    @InjectRepository(Task)
    private readonly taskRepo: Repository<Task>,
  ) {}

  create(data: Partial<WbsNode>) {
    const node = this.wbsRepo.create(data);
    return this.wbsRepo.save(node);
  }

  findBySchedule(schedule_id: number) {
    return this.wbsRepo.find({
      where: { schedule_id },
      order: { id: 'ASC' },
    });
  }

  async calculateProgress(wbs_id: number) {

    const tasks =
      await this.taskRepo.find({
        where: { wbs_id },
      });

    if (tasks.length === 0) return 0;

    let totalWeight = 0;
    let weightedProgress = 0;

    for (const task of tasks) {

      const weight =
        Number(task.weight || 0);

      const progress =
        Number(task.percent_complete || 0);

      totalWeight += weight;

      weightedProgress +=
        weight * progress;

    }

    const result =
      totalWeight === 0
        ? 0
        : weightedProgress / totalWeight;

    await this.wbsRepo.update(
      wbs_id,
      {
        progress_calculated:
          Number(result.toFixed(2)),
      }
    );

    return result;
  }

  async calculateProgressBySchedule(schedule_id: number) {

    const wbsNodes =
      await this.wbsRepo.find({
        where: { schedule_id },
      });

    for (const wbs of wbsNodes) {

      await this.calculateProgress(wbs.id);

    }

    return true;
  }

}
