import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity({ name: 'projects', schema: 'pm' })
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  code: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  client: string;

  @Column({ type: 'date', nullable: true })
  start_date_contract: Date;

  @Column({ type: 'date', nullable: true })
  end_date_contract: Date;

  @Column()
  status: string;

  @Column({ nullable: true })
  forecast_status: string;

  @Column({ default: 0 })
  forecast_delay_days: number;

  @CreateDateColumn()
  created_at: Date;
}
