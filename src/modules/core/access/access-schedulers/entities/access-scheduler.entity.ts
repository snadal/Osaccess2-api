import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum ACCESS_SCHEDULER_RESTRICTION_TYPE_ENUM {
  NONE = 'none',
  WEEK = 'week',
  MONTH = 'month',
}

export interface ACCESS_SCHEDULER_TIME_RANGE_INTERFACE {
  startTime: string;
  endTime: string;
}

export interface ACCESS_SCHEDULER_RESTRICTION_INTERFACE {
  type: ACCESS_SCHEDULER_RESTRICTION_TYPE_ENUM;
  weekDays: string[];
  month: string | null;
  monthDays: number[];
}

@Entity()
export class AccessScheduler {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt: Date;

  @Column({ type: 'boolean', nullable: false, default: true })
  isActive: boolean;

  @Column({ type: 'boolean', nullable: false, default: true })
  isEnabled: boolean;

  /* RELATIONS */

  @OneToMany(() => User, user => user.accessScheduler)
  users: User[];

  @RelationId((accessScheduler: AccessScheduler) => accessScheduler.users)
  userIds: number[];

  /* PROPERTIES */

  @Column({ type: 'varchar', length: 32, nullable: true })
  extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string;

  @Column({
    type: 'jsonb',
    default: () => "'[]'::jsonb",
  })
  timeRanges: ACCESS_SCHEDULER_TIME_RANGE_INTERFACE[];

  @Column({
    type: 'jsonb',
    default: () =>
      '\'{"type":"none","weekDays":[],"month":null,"monthDays":[]}\'::jsonb',
  })
  restriction: ACCESS_SCHEDULER_RESTRICTION_INTERFACE;
}
