import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum SCHEDULER_RESTRICTION_TYPE_ENUM {
  NONE = 'none',
  WEEK = 'week',
  MONTH = 'month',
}

export interface SchedulerTimeRange {
  startTime: string;
  endTime: string;
}

export interface SchedulerRestriction {
  type: SCHEDULER_RESTRICTION_TYPE_ENUM;
  weekDays: string[];
  month: string | null;
  monthDays: number[];
}

@Entity()
export class Scheduler {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt: Date;

  @Column({ nullable: false, default: true })
  isActive: boolean;

  @Column({ nullable: false, default: true })
  isEnabled: boolean;

  /* RELATIONS */

  @OneToMany(() => User, user => user.scheduler)
  users: User[];

  @RelationId((scheduler: Scheduler) => scheduler.users)
  userIds: number[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  @Column({ nullable: true })
  name: string;

  @Column({
    type: 'jsonb',
    default: () => "'[]'::jsonb",
  })
  timeRanges: SchedulerTimeRange[];

  @Column({
    type: 'jsonb',
    default: () =>
      '\'{"type":"none","weekDays":[],"month":null,"monthDays":[]}\'::jsonb',
  })
  restriction: SchedulerRestriction;
}
