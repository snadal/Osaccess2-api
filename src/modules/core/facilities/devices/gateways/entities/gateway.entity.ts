import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum GATEWAY_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  EXTERNAL_ID = 'externalId',
  NAME = 'name',
  ALIAS = 'alias',
  LOCATION = 'location',
  MAC_ADDRESS = 'macAddress',
  VERSION = 'version',
  IS_ONLINE = 'isOnline',
  LAST_ONLINE_AT = 'lastOnlineAt',
  RAW_LOCK_COVERAGE = 'rawLockCoverage',
  RAW_LOCK_COVERAGE_UPDATED_AT = 'rawLockCoverageUpdatedAt',
}

@Entity()
export class Gateway {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  /* PROPERTIES */

  // OmnilockId.
  @Column({ type: 'bigint', nullable: true })
  externalId: number;

  // Lock factory name.
  @Column({ nullable: true })
  name: string;

  // Display alias (e.g. slot label / friendly name).
  @Column({ nullable: true })
  alias: string;

  @Column({ nullable: true })
  location: string;

  @Column({ nullable: true })
  macAddress: string;

  @Column({ nullable: true })
  version: string;

  @Column({ type: 'boolean', nullable: true })
  isOnline: boolean | null;

  @Column({ type: 'timestamptz', nullable: true })
  lastOnlineAt: Date | null;

  /** Cached Omnilock `gateway/locks` list (JSON array). */
  @Column({ type: 'jsonb', nullable: true })
  rawLockCoverage: unknown;

  @Column({ type: 'timestamptz', nullable: true })
  rawLockCoverageUpdatedAt: Date | null;

  /** Derived on read for API/UI — not persisted. */
  connectivity?: Array<{
    lockId: number;
    omnilockLockId?: number;
    rssi: number;
    lockName?: string | null;
    lockAlias?: string | null;
    lockMac?: string | null;
  }>;
}
