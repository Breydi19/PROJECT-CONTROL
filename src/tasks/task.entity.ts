import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'tasks', schema: 'pm' })
export class Task {

  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  wbs_id: number;

  @Column()
  name: string;

  @Column({ type: 'date', nullable: true })
  start_date: Date;

  @Column({ type: 'date', nullable: true })
  end_date: Date;

  @Column({ nullable: true })
  duration_days: number;

  @Column({ type: 'numeric', nullable: true })
  percent_complete: number;

  @Column({ type: 'numeric', nullable: true })
  weight: number;

  @Column({ default: false })
  is_critical: boolean;

  @Column({ type: 'numeric', nullable: true })
  progress_calculated: number;

  @Column({ nullable: true })
  status: string;

}
