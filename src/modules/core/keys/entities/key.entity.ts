import { Job } from 'src/modules/core/jobs/entities/job.entity';
import { LockSlotRecord } from 'src/modules/core/lock-slot-records/entities/lock-slot-record.entity';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import {
  Method,
  METHOD_ENTITY_TYPE_ENUM,
} from 'src/modules/core/methods/entities/method.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../extension-settings/entities/extension-settings.entity';

export enum KEY_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  EXTENSION = 'extension',
  METHOD_ID = 'methodId',
  LOCK_SLOT_ID = 'lockSlotId',
  LOCK_SLOT_RECORDS = 'lockSlotRecords',
  LOCK_SLOT_RECORD_IDS = 'lockSlotRecordIds',
  JOBS = 'jobs',
  JOB_IDS = 'jobIds',
  TYPE = 'type',
  VALID_FROM = 'validFrom',
  VALID_TO = 'validTo',
  EXTERNAL_ID = 'externalId',
  VALUE = 'value',
  ATTEMPTS = 'attempts',
  ERROR = 'error',
  IS_FAILED = 'isFailed',
  FAILED_AT = 'failedAt',
  //RAW = 'raw', // select: false
  IS_RECORDED = 'isRecorded',
  RECORDED_AT = 'recordedAt',
  RECORDED_TIME = 'recordingTime',
  IS_INVALIDATED = 'isInvalidated',
  INVALIDATED_AT = 'invalidatedAt',
  INVALIDATED_TIME = 'invalidationTime',
}

export enum KEY_ENTITY_INCLUDE_ENUM {
  METHOD = 'method',
  LOCK_SLOT_RECORDS = 'lockSlotRecords',
  LOCK_SLOT = 'lockSlot',
  JOBS = 'jobs',
}

@Entity()
export class Key {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ nullable: true })
  deletedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  @ManyToOne(() => Method, method => method.keys)
  method: Method;

  @RelationId((key: Key) => key.method)
  methodId: number;

  @ManyToOne(() => LockSlot, lockSlot => lockSlot.keys)
  lockSlot: LockSlot;

  @RelationId((key: Key) => key.lockSlot)
  lockSlotId: number;

  @OneToMany(() => LockSlotRecord, lockSlotRecord => lockSlotRecord.key)
  lockSlotRecords: LockSlotRecord[];

  @RelationId((key: Key) => key.lockSlotRecords)
  lockSlotRecordIds: number[];

  @OneToMany(() => Job, job => job.key)
  jobs: Job[];

  @RelationId((key: Key) => key.jobs)
  jobIds: number[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  // Type of key. E_KEY, KEYCARD_DATA_ON_CARD, KEYCARD_DATA_ON_LOCK, PIN_CODE.
  @Column()
  type: METHOD_ENTITY_TYPE_ENUM;

  // Key expiration date from.
  @Column()
  validFrom: Date;

  // Key expiration date to.
  @Column()
  validTo: Date;

  // External ID. Omnilock ID for Passcode, IC Card UID for Card, etc.
  @Column({ nullable: true })
  externalId: string;

  // if success: Uid from IC Card, Passcode PIN, eKey value, etc.
  @Column({ nullable: true })
  value: string;

  // Number of attempts to record the key.
  @Column({ default: 0 })
  attempts: number;

  // If it fails, catch the last error.
  @Column({ nullable: true })
  error: string;

  // If the key recording failed. By default is false.
  @Column({ default: false })
  isFailed: boolean;

  // When the key recording failed.
  @Column({ nullable: true })
  failedAt: Date;

  // Raw response. If it fails, catch the last raw response.
  @Column({ type: 'json', nullable: true, select: false })
  raw: object;

  // if the key is successfully recorded. By default is false.
  @Column({ default: false })
  isRecorded: boolean;

  // When the key is successfully recorded.
  @Column({ nullable: true })
  recordedAt: Date;

  // Time to take to record the key. In milliseconds.
  @Column({ nullable: true })
  recordingTime: number;

  // If the key is invalidated. By default is false.
  @Column({ default: false })
  isInvalidated: boolean;

  //  When the key is invalidated after a successful operation.
  @Column({ nullable: true })
  invalidatedAt: Date;

  // Time to take to invalidate the key. In milliseconds.
  @Column({ nullable: true })
  invalidationTime: number;

  // TODO
  // Add "invalidationReason" or "invalidationType" column to the key entity. Enum: OVERWRITTEN, EXPIRED, STANDALONE_BLACKLISTED, ONLINE_BLACKLISTED.
}
