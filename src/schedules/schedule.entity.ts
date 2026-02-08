import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity({ name: 'schedules', schema: 'pm' })
export class Schedule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  project_id: number;

  @Column({ nullable: true })
  version: string;

  @Column({ nullable: true })
  source: string;

  @Column({ type: 'date', nullable: true })
  baseline_start: Date;

  @Column({ type: 'date', nullable: true })
  baseline_end: Date;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn()
  imported_at: Date;
}
