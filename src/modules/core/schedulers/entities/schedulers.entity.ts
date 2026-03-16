import { User } from 'src/modules/core/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../extension-settings/entities/extension-settings.entity';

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

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ nullable: true })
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
