import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';

@Injectable()
export class TasksService {

  constructor(
    @InjectRepository(Task)
    private readonly repo: Repository<Task>,
  ) {}

  create(data: Partial<Task>) {
    const task = this.repo.create(data);
    return this.repo.save(task);
  }

  findByWbs(wbs_id: number) {
    return this.repo.find({
      where: { wbs_id },
      order: { start_date: 'ASC' },
    });
  }

  async findBySchedule(schedule_id: number): Promise<Task[]> {

    return await this.repo
      .createQueryBuilder('task')
      .innerJoin(
        'pm.wbs_nodes',
        'wbs',
        'task.wbs_id = wbs.id'
      )
      .where(
        'wbs.schedule_id = :schedule_id',
        { schedule_id }
      )
      .orderBy('task.start_date', 'ASC')
      .getMany();

  }

}
