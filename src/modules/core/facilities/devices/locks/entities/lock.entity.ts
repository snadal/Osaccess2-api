import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum LOCK_ENTITY_TYPE_ENUM {
  SLIM = 'SLIM',
  LOCKER = 'LOCKER',
}

export enum LOCK_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  LOCK_SLOT_ID = 'lockSlotId',
  HAS_SUCCESS_INITIALIZATION = 'hasSuccessInitialization',
  //DATA = 'data', // select: false
  EXTERNAL_ID = 'externalId',
  TYPE = 'type',
  NAME = 'name',
  ALIAS = 'alias',
  BUILD_NO = 'buildNo',
  FLOOR_NO = 'floorNo',
  MAC_ADDRESS = 'macAddress',
  FEATURE_VALUE = 'featureValue',
  SPECIAL_VALUE = 'specialValue',
  AUTO_LOCK_TIME = 'autoLockTime',
  FIRMWARE_REVISION = 'firmwareRevision',
  HAS_CLOCKWISE_OPENING = 'hasClockwiseOpening',
  HAS_CARD_READER = 'hasCardReader',
  HAS_ACCESS_KEYBOARD = 'hasAccessKeyboard',
  HAS_SOUND = 'hasSound',
  TIMEZONE_OFFSET = 'timezoneOffset',
  BATTERY = 'battery',
  BATTERY_UPDATED_AT = 'batteryUpdatedAt',
  RAW_GATEWAY_COVERAGE = 'rawGatewayCoverage',
  RAW_GATEWAY_COVERAGE_UPDATED_AT = 'rawGatewayCoverageUpdatedAt',
  LAST_ONLINE_AT = 'lastOnlineAt',
}

export enum LOCK_ENTITY_INCLUDE_ENUM {
  LOCK_SLOT = 'lockSlot',
}

@Entity()
export class Lock {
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

  @OneToOne(() => LockSlot, lockSlot => lockSlot.lock, {
    nullable: true,
  })
  lockSlot: LockSlot;

  @RelationId((lock: Lock) => lock.lockSlot)
  lockSlotId: number;

  /* PROPERTIES */

  @Column({ default: false })
  hasSuccessInitialization: boolean;

  // Select false to hide the data field.
  // This is the first raw lockData from TTLock ScanModel after setup the reset button.
  @Column({ nullable: true, select: false })
  data: string;

  @Column({ nullable: true })
  externalId: string;

  @Column({ nullable: true })
  type: string;

  @Column({ nullable: true })
  name: string;

  // [Space.type] [Space.name] - [SubSpace.name] - [LockSlot.name] - [optional counter]
  @Column({ nullable: true })
  alias: string;

  // Block index type zone.
  @Column({ nullable: true })
  buildNo: number;

  // Block index type floor.
  @Column({ nullable: true })
  floorNo: number;

  @Column({ nullable: true })
  macAddress: string;

  @Column({ nullable: true })
  featureValue: string;

  @Column({ nullable: true })
  specialValue: string;

  @Column({ nullable: true })
  autoLockTime: number;

  @Column({ nullable: true })
  firmwareRevision: string;

  // If the lock has a clockwise opening. true = Clockwise, false = Counterclockwise.
  @Column({ default: false })
  hasClockwiseOpening: boolean;

  @Column({ default: false })
  hasCardReader: boolean;

  @Column({ default: false })
  hasAccessKeyboard: boolean;

  @Column({ default: false })
  hasSound: boolean;

  @Column({ nullable: true })
  timezoneOffset: number;

  @Column({ nullable: true })
  battery: number;

  @Column({ type: 'timestamptz', nullable: true })
  batteryUpdatedAt: Date;

  /** Cached Omnilock `gateway/listByLock` list (JSON array). */
  @Column({ type: 'jsonb', nullable: true })
  rawGatewayCoverage: unknown;

  @Column({ type: 'timestamptz', nullable: true })
  rawGatewayCoverageUpdatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  lastOnlineAt: Date | null;

  /** Derived on read for API/UI — not persisted. */
  connectivity?: Array<{
    gatewayId: number;
    rssi: number;
  }>;
}
