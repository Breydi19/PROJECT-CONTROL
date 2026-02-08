import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { SchedulesModule } from './schedules/schedules.module';
import { WbsModule } from './wbs/wbs.module';
import { TasksModule } from './tasks/tasks.module';






@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'Yostin94.',
      database: 'portfolio_pm',
      schema: 'pm',
      autoLoadEntities: true,
      synchronize: false,
    }),
    UsersModule,
    ProjectsModule,
    SchedulesModule,
    WbsModule,
    TasksModule,
  ],
})
export class AppModule {}

