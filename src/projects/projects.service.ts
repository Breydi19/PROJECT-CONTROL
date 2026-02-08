import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';

import { Project } from './project.entity';
import { Schedule } from '../schedules/schedule.entity';
import { WbsNode } from '../wbs/wbs-node.entity';
import { Task } from '../tasks/task.entity';
type CPMTask = Task & {
  ES: number;
  EF: number;
  LS: number;
  LF: number;
  float: number;
};


@Injectable()
export class ProjectsService {

  constructor(
    @InjectRepository(Project)
    private readonly repo: Repository<Project>,

    @InjectRepository(Schedule)
    private readonly scheduleRepo: Repository<Schedule>,

    @InjectRepository(WbsNode)
    private readonly wbsRepo: Repository<WbsNode>,

    @InjectRepository(Task)
    private readonly taskRepo: Repository<Task>,
  ) {}

  // =========================================
  // BASIC
  // =========================================

  findAll() {
    return this.repo.find();
  }

  findOne(id: number) {
    return this.repo.find({
      where: { id },
    });
  }

  create(data: Partial<Project>) {
    const project = this.repo.create(data);
    return this.repo.save(project);
  }

  // =========================================
  // CALCULATE PROGRESS
  // =========================================

  async calculateProgress(project_id: number) {

    const schedule =
      await this.scheduleRepo.findOne({
        where: {
          project_id,
          is_active: true,
        },
      });

    if (!schedule) return 0;

    const wbsNodes =
      await this.wbsRepo.find({
        where: {
          schedule_id: schedule.id,
        },
      });

    if (wbsNodes.length === 0) return 0;

    const wbsIds =
      wbsNodes.map(w => w.id);

    const tasks =
      await this.taskRepo.find({
        where: {
          wbs_id: In(wbsIds),
        },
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

    if (totalWeight === 0) return 0;

    const result =
      weightedProgress / totalWeight;

    return Number(result.toFixed(2));

  }

  // =========================================
  // FORECAST
  // =========================================

  async calculateForecast(project_id: number) {

    const schedule =
      await this.scheduleRepo.findOne({
        where: {
          project_id,
          is_active: true,
        },
      });

    if (!schedule) {

      return {
        status: 'NO_SCHEDULE',
        expectedProgress: 0,
        actualProgress: 0,
        delay: 0,
      };

    }

    if (!schedule.baseline_start || !schedule.baseline_end) {

      return {
        status: 'NO_BASELINE',
        expectedProgress: 0,
        actualProgress:
          await this.calculateProgress(project_id),
        delay: 0,
      };

    }

    const today = new Date();

    const start =
      new Date(schedule.baseline_start);

    const end =
      new Date(schedule.baseline_end);

    const totalDuration =
      (end.getTime() - start.getTime())
      / (1000 * 60 * 60 * 24);

    const elapsed =
      (today.getTime() - start.getTime())
      / (1000 * 60 * 60 * 24);

    const expectedProgress =
      totalDuration <= 0
        ? 0
        : Math.min(
            100,
            (elapsed / totalDuration) * 100
          );

    const actualProgress =
      await this.calculateProgress(project_id);

    const delay =
      expectedProgress - actualProgress;

    let status = 'ON_TIME';

    if (delay > 20)
      status = 'DELAYED';
    else if (delay > 10)
      status = 'AT_RISK';

    return {

      status,

      expectedProgress:
        Number(expectedProgress.toFixed(2)),

      actualProgress:
        Number(actualProgress.toFixed(2)),

      delay:
        Number(delay.toFixed(2)),

    };

  }

  // =========================================
  // DASHBOARD
  // =========================================

async getDashboard() {

  const projects =
    await this.repo.find();

  const result: any[] = [];

  for (const project of projects) {

    const progress =
      await this.calculateProgress(project.id);

    const forecast =
      await this.calculateForecast(project.id);

    result.push({

      project_id: project.id,

      code: project.code,

      name: project.name,

      client: project.client,

      progress: progress,

      expectedProgress:
        forecast.expectedProgress,

      actualProgress:
        forecast.actualProgress,

      delay:
        forecast.delay,

      status:
        forecast.status,

    });

  }

  return result;

}


  // =========================================
  // FULL PROJECT
  // =========================================

  async getFullProject(project_id: number) {

    const project =
      await this.repo.findOne({
        where: { id: project_id },
      });

    if (!project)
      throw new Error('Project not found');

    const schedule =
      await this.scheduleRepo.findOne({
        where: {
          project_id,
          is_active: true,
        },
      });

    if (!schedule)
      throw new Error('No active schedule');

    const wbs =
      await this.wbsRepo.find({
        where: {
          schedule_id: schedule.id,
        },
        order: {
          code: 'ASC',
        },
      });

    const wbsIds =
      wbs.map(w => w.id);

    const tasks =
      await this.taskRepo.find({
        where: {
          wbs_id: In(wbsIds),
        },
        order: {
          start_date: 'ASC',
        },
      });

    const progress =
      await this.calculateProgress(project_id);

    const forecast =
      await this.calculateForecast(project_id);

    const today = new Date();

    let currentTask: Task | null = null;

    for (const task of tasks) {

      if (!task.start_date || !task.end_date)
        continue;

      const start =
        new Date(task.start_date);

      const end =
        new Date(task.end_date);

      if (today >= start && today <= end) {

        currentTask = task;

        break;

      }

    }

    const totalDuration =
      schedule.baseline_start && schedule.baseline_end
        ?
        (
          new Date(schedule.baseline_end).getTime()
          -
          new Date(schedule.baseline_start).getTime()
        )
        /
        (1000 * 60 * 60 * 24)
        :
        0;

    const delayDays =
      forecast.delay / 100 * totalDuration;

    const spi =
      forecast.expectedProgress === 0
        ? 1
        : progress / forecast.expectedProgress;

    return {

      project,

      schedule,

      progress,

      forecast,

      executive: {

        SPI:
          Number(spi.toFixed(2)),

        delayPercent:
          forecast.delay,

        delayDays:
          Number(delayDays.toFixed(1)),

        status:
          forecast.status,

        currentTask:
          currentTask
            ? currentTask.name
            : null,

      },

      wbs,

      tasks,

    };

  }

  async getTimeline(project_id: number) {

  const schedule =
    await this.scheduleRepo.findOne({
      where: {
        project_id,
        is_active: true,
      },
    });

  if (!schedule) return [];

  const tasks =
    await this.taskRepo
      .createQueryBuilder('task')
      .innerJoin(
        WbsNode,
        'wbs',
        'task.wbs_id = wbs.id'
      )
      .where(
        'wbs.schedule_id = :schedule_id',
        { schedule_id: schedule.id }
      )
      .select([
        'task.id as task_id',
        'task.name as name',
        'task.start_date as start_date',
        'task.end_date as end_date',
        'task.duration_days as duration_days',
        'task.percent_complete as progress',
        'task.weight as weight',
        'task.status as status',
        'wbs.code as wbs_code',
        'wbs.level as wbs_level'
      ])
      .orderBy('wbs.code', 'ASC')
      .getRawMany();

  return tasks;
}


async getTimelineAnalysis(project_id: number) {

  const schedule =
    await this.scheduleRepo.findOne({
      where: {
        project_id,
        is_active: true,
      },
    });

  if (!schedule) return null;

  const tasks =
    await this.taskRepo
      .createQueryBuilder('task')
      .innerJoin(
        WbsNode,
        'wbs',
        'task.wbs_id = wbs.id'
      )
      .where(
        'wbs.schedule_id = :schedule_id',
        { schedule_id: schedule.id }
      )
      .getMany();

  const progress =
    await this.calculateProgress(project_id);

  const forecast =
    await this.calculateForecast(project_id);

  const today = new Date();

  let currentTask: Task | null = null;

  for (const task of tasks) {

    if (!task.start_date || !task.end_date)
      continue;

    const start = new Date(task.start_date);
    const end = new Date(task.end_date);

    if (today >= start && today <= end) {
      currentTask = task;
      break;
    }
  }

  const totalDuration =
    (
      new Date(schedule.baseline_end).getTime()
      -
      new Date(schedule.baseline_start).getTime()
    )
    / (1000 * 60 * 60 * 24);

  const delayDays =
    forecast.delay / 100 * totalDuration;

  const spi =
    forecast.expectedProgress === 0
      ? 1
      : progress / forecast.expectedProgress;

  return {

    progress,

    expectedProgress:
      Number(forecast.expectedProgress.toFixed(2)),

    delayPercent:
      Number(forecast.delay.toFixed(2)),

    delayDays:
      Number(delayDays.toFixed(1)),

    SPI:
      Number(spi.toFixed(2)),

    status:
      forecast.status,

    currentTask:
      currentTask
        ? currentTask.name
        : null,
  };
}

async getGantt(project_id: number) {

  const schedule =
    await this.scheduleRepo.findOne({
      where: {
        project_id,
        is_active: true,
      },
    });

  if (!schedule) return [];

  const tasks =
    await this.taskRepo
      .createQueryBuilder('task')
      .innerJoin(
        WbsNode,
        'wbs',
        'task.wbs_id = wbs.id'
      )
      .where(
        'wbs.schedule_id = :schedule_id',
        { schedule_id: schedule.id }
      )
      .select([
        'task.id as id',
        'task.name as name',
        'task.start_date as start',
        'task.end_date as end',
        'task.percent_complete as progress',
        'task.weight as weight',
        'task.is_critical as critical',
        'task.status as status',
        'wbs.code as wbs_code',
        'wbs.level as level'
      ])
      .orderBy('wbs.code', 'ASC')
      .getRawMany();

return tasks.map(t => ({

  id: t.id,

  name: t.name,

  start: t.start
    ? new Date(t.start).toISOString().split('T')[0]
    : null,

  end: t.end
    ? new Date(t.end).toISOString().split('T')[0]
    : null,

  progress: Number(t.progress),

  weight: Number(t.weight),

  critical: t.critical,

  status: t.status,

  wbs_code: t.wbs_code,

  level: t.level,

}));





}
async getProjectKPIs(project_id: number) {

  const schedule = await this.scheduleRepo.findOne({
    where: {
      project_id,
      is_active: true,
    },
  });

  if (!schedule) {
    return null;
  }

 const tasks =
  await this.taskRepo
    .createQueryBuilder('task')
    .innerJoin(
      WbsNode,
      'wbs',
      'task.wbs_id = wbs.id'
    )
    .where('wbs.schedule_id = :schedule_id', {
      schedule_id: schedule.id,
    })
    .andWhere('wbs.level > 1') // ← IMPORTANTE
    .orderBy('task.start_date', 'ASC')
    .getMany();


  const progress =
    await this.calculateProgress(project_id);

  const forecast =
    await this.calculateForecast(project_id);

  let totalDuration = 0;

  if (schedule.baseline_start && schedule.baseline_end) {
    totalDuration =
      (
        new Date(schedule.baseline_end).getTime()
        -
        new Date(schedule.baseline_start).getTime()
      )
      /
      (1000 * 60 * 60 * 24);
  }

  const delayDays =
    forecast.delay / 100 * totalDuration;

  const spi =
    forecast.expectedProgress === 0
      ? 1
      : progress / forecast.expectedProgress;

  const today = new Date();

  let currentTask: string | null = null;

  for (const task of tasks) {

    if (!task.start_date || !task.end_date)
      continue;

    const start = new Date(task.start_date);
    const end = new Date(task.end_date);

    if (today >= start && today <= end) {
      currentTask = task.name;
      break;
    }
  }

  return {
    progress: Number(progress.toFixed(2)),
    SPI: Number(spi.toFixed(2)),
    delayPercent: Number(forecast.delay.toFixed(2)),
    delayDays: Number(delayDays.toFixed(1)),
    status: forecast.status,
    currentTask,
  };
}



async getCriticalPath(project_id: number) {

  const schedule = await this.scheduleRepo.findOne({
    where: { project_id, is_active: true },
  });

  if (!schedule) {
    throw new Error('No active schedule');
  }

 const tasks = await this.taskRepo
  .createQueryBuilder('task')
  .innerJoin(WbsNode, 'wbs', 'task.wbs_id = wbs.id')
  .where('wbs.schedule_id = :schedule_id', {
    schedule_id: schedule.id,
  })
  .andWhere(`
    task.id IN (
      SELECT task_id FROM pm.task_dependencies
      UNION
      SELECT depends_on_task_id FROM pm.task_dependencies
    )
  `)
  .getMany();



  const deps: {
    task_id: number;
    depends_on_task_id: number;
    lag_days: number;
  }[] = await this.repo.manager.query(`
    SELECT task_id, depends_on_task_id, lag_days
    FROM pm.task_dependencies
  `);

  const taskMap = new Map<number, any>();

  for (const task of tasks) {
    taskMap.set(task.id, {
      ...task,
      ES: 0,
      EF: task.duration_days || 0,
      LS: Infinity,
      LF: Infinity,
      float: 0,
    });
  }

  // ---------- GRAPH ----------
const successors = new Map<number, number[]>();
const inDegree = new Map<number, number>();

taskMap.forEach((_, id) => {
  successors.set(id, []);
  inDegree.set(id, 0);
});

for (const d of deps) {
  if (!taskMap.has(d.task_id) || !taskMap.has(d.depends_on_task_id)) continue;

  successors.get(d.depends_on_task_id)!.push(d.task_id);
  inDegree.set(d.task_id, (inDegree.get(d.task_id) || 0) + 1);
}

// ---------- TOPOLOGICAL SORT ----------
const topo: number[] = [];
const queue: number[] = [];

inDegree.forEach((deg, id) => {
  if (deg === 0) queue.push(id);
});

while (queue.length) {
  const id = queue.shift()!;
  topo.push(id);

  for (const succ of successors.get(id)!) {
    inDegree.set(succ, inDegree.get(succ)! - 1);
    if (inDegree.get(succ) === 0) {
      queue.push(succ);
    }
  }
}

// ---------- PREDECESSORS ----------
const predecessors = new Map<number, { id: number; lag: number }[]>();

taskMap.forEach((_, id) => predecessors.set(id, []));

for (const d of deps) {
  if (!taskMap.has(d.task_id) || !taskMap.has(d.depends_on_task_id)) continue;

  predecessors.get(d.task_id)!.push({
    id: d.depends_on_task_id,
    lag: d.lag_days || 0,
  });
}



  // ---------- FORWARD PASS ----------
 // ---------- FORWARD PASS (CORRECTO) ----------
for (const id of topo) {
  const task = taskMap.get(id)!;

  if (predecessors.get(id)!.length === 0) {
    task.ES = 0;
  } else {
    task.ES = Math.max(
      ...predecessors.get(id)!.map(p => {
        const pred = taskMap.get(p.id)!;
        return pred.EF + p.lag;
      }),
    );
  }

  task.EF = task.ES + (task.duration_days || 0);
}


  const projectDuration = Math.max(
    ...Array.from(taskMap.values()).map(t => t.EF),
  );

  // ---------- BACKWARD PASS ----------
// ---------- BACKWARD PASS (CORRECTO) ----------
for (const id of [...topo].reverse()) {
  const task = taskMap.get(id)!;

  const succs = successors.get(id)!;

  if (succs.length === 0) {
    task.LF = projectDuration;
  } else {
    task.LF = Math.min(
      ...succs.map(sid => {
        const succ = taskMap.get(sid)!;
        const d = deps.find(
          x => x.task_id === sid && x.depends_on_task_id === id,
        );
        return succ.LS - (d?.lag_days || 0);
      }),
    );
  }

  task.LS = task.LF - (task.duration_days || 0);
}


// ---------- FLOAT + CRITICAL ----------
const criticalPath: CPMTask[] = [];

for (const t of taskMap.values()) {
  t.float = t.LS - t.ES;

  await this.taskRepo.update(t.id, {
    is_critical: t.float === 0,
  });

  if (t.float === 0) {
    criticalPath.push(t);
  }
}

// 🔥 ORDENAR RUTA CRÍTICA POR CPM
criticalPath.sort((a, b) => a.ES - b.ES);

return {
  projectDuration,
  criticalPath: criticalPath.map(t => ({
    id: t.id,
    name: t.name,
    ES: t.ES,
    EF: t.EF,
    LS: t.LS,
    LF: t.LF,
    float: t.float,
  })),
};


}



}