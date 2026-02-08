import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'wbs_nodes', schema: 'pm' })
export class WbsNode {

  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  schedule_id: number;

  @Column({ nullable: true })
  parent_id: number;

  @Column({ nullable: true })
  code: string;

  @Column()
  name: string;

  @Column()
  level: number;

  @Column({ type: 'numeric', nullable: true })
  weight_master: number;

  @Column({ type: 'numeric', nullable: true })
  weight_project: number;

  @Column({ type: 'numeric', nullable: true })
  progress_calculated: number;
}
