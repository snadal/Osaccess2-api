import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { AccessProvisioningTask } from 'src/modules/core/access/access-provisioning-tasks/entities/access-provisioning-task.entity';
import { LockSlotRecord } from 'src/modules/core/audit/lock-slot-records/entities/lock-slot-record.entity';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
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

import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../../organization/extension-settings/entities/extension-settings.entity';

export enum ACCESS_KEY_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  EXTENSION = 'extension',
  ACCESS_CREDENTIAL_ID = 'accessCredentialId',
  LOCK_SLOT_ID = 'lockSlotId',
  LOCK_SLOT_RECORDS = 'lockSlotRecords',
  LOCK_SLOT_RECORD_IDS = 'lockSlotRecordIds',
  ACCESS_PROVISIONING_TASKS = 'accessProvisioningTasks',
  ACCESS_PROVISIONING_TASK_IDS = 'accessProvisioningTaskIds',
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

export enum ACCESS_KEY_ENTITY_INCLUDE_ENUM {
  ACCESS_CREDENTIAL = 'accessCredential',
  LOCK_SLOT_RECORDS = 'lockSlotRecords',
  LOCK_SLOT = 'lockSlot',
  ACCESS_PROVISIONING_TASKS = 'accessProvisioningTasks',
}

@Entity()
export class AccessKey {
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

  /* RELATIONS */

  @ManyToOne(() => AccessCredential, accessCredential => accessCredential.keys)
  accessCredential: AccessCredential;

  @RelationId((key: AccessKey) => key.accessCredential)
  accessCredentialId: number;

  @ManyToOne(() => LockSlot, lockSlot => lockSlot.keys)
  lockSlot: LockSlot;

  @RelationId((key: AccessKey) => key.lockSlot)
  lockSlotId: number;

  @OneToMany(() => LockSlotRecord, lockSlotRecord => lockSlotRecord.key)
  lockSlotRecords: LockSlotRecord[];

  @RelationId((key: AccessKey) => key.lockSlotRecords)
  lockSlotRecordIds: number[];

  @OneToMany(
    () => AccessProvisioningTask,
    accessProvisioningTask => accessProvisioningTask.key,
  )
  accessProvisioningTasks: AccessProvisioningTask[];

  @RelationId((key: AccessKey) => key.accessProvisioningTasks)
  accessProvisioningTaskIds: number[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  // Type of accessKey. E_ACCESS_KEY, ACCESS_KEYCARD_DATA_ON_CARD, ACCESS_KEYCARD_DATA_ON_LOCK, PIN_CODE.
  @Column()
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM;

  // AccessKey expiration date from.
  @Column({ type: 'timestamptz', nullable: true })
  validFrom: Date | null;

  // AccessKey expiration date to.
  @Column({ type: 'timestamptz', nullable: true })
  validTo: Date | null;

  // External ID. Omnilock ID for Passcode, IC Card UID for Card, etc.
  @Column({ nullable: true })
  externalId: string;

  // if success: Uid from IC Card, Passcode PIN, eAccessKey value, etc.
  @Column({ nullable: true })
  value: string;

  // Number of attempts to record the accessKey.
  @Column({ default: 0 })
  attempts: number;

  // If it fails, catch the last error.
  @Column({ nullable: true })
  error: string;

  // If the accessKey recording failed. By default is false.
  @Column({ default: false })
  isFailed: boolean;

  // When the accessKey recording failed.
  @Column({ type: 'timestamptz', nullable: true })
  failedAt: Date;

  // Raw response. If it fails, catch the last raw response.
  @Column({ type: 'json', nullable: true, select: false })
  raw: object;

  // if the accessKey is successfully recorded. By default is false.
  @Column({ default: false })
  isRecorded: boolean;

  // When the accessKey is successfully recorded.
  @Column({ type: 'timestamptz', nullable: true })
  recordedAt: Date;

  // Time to take to record the accessKey. In milliseconds.
  @Column({ nullable: true })
  recordingTime: number;

  // If the accessKey is invalidated. By default is false.
  @Column({ default: false })
  isInvalidated: boolean;

  //  When the accessKey is invalidated after a successful operation.
  @Column({ type: 'timestamptz', nullable: true })
  invalidatedAt: Date;

  // Time to take to invalidate the accessKey. In milliseconds.
  @Column({ nullable: true })
  invalidationTime: number;

  // TODO
  // Add "invalidationReason" or "invalidationType" column to the accessKey entity. Enum: OVERWRITTEN, EXPIRED, STANDALONE_BLACKLISTED, ONLINE_BLACKLISTED.
}
