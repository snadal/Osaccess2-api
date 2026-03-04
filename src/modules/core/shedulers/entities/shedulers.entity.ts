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

export enum SHEDULER_RESTRICTION_TYPE_ENUM {
  NONE = 'none',
  WEEK = 'week',
  MONTH = 'month',
}

export interface ShedulerTimeRange {
  startTime: string;
  endTime: string;
}

export interface ShedulerRestriction {
  type: SHEDULER_RESTRICTION_TYPE_ENUM;
  weekDays: string[];
  month: string | null;
  monthDays: number[];
}

@Entity()
export class Sheduler {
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

  @OneToMany(() => User, user => user.sheduler)
  users: User[];

  @RelationId((sheduler: Sheduler) => sheduler.users)
  userIds: number[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  @Column({ unique: true })
  name: string;

  @Column({
    type: 'jsonb',
    default: () => "'[]'::jsonb",
  })
  timeRanges: ShedulerTimeRange[];

  @Column({
    type: 'jsonb',
    default: () =>
      '\'{"type":"none","weekDays":[],"month":null,"monthDays":[]}\'::jsonb',
  })
  restriction: ShedulerRestriction;
}
