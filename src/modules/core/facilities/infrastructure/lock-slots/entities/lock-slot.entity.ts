import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { LockSlotRecord } from 'src/modules/core/audit/lock-slot-records/entities/lock-slot-record.entity';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum LOCK_SLOT_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  SUB_SPACE_ID = 'subSpaceId',
  LOCK_ID = 'lockId',
  ACCESS_KEYS = 'accessKeys',
  ACCESS_KEY_IDS = 'accessKeyIds',
  LOCK_SLOT_RECORDS = 'lockSlotRecords',
  LOCK_SLOT_RECORD_IDS = 'lockSlotRecordIds',
  NAME = 'name',
  AUTO_LOCK_TIME = 'autoLockTime',
  HAS_SOUND = 'hasSound',
  IS_SECURITY_DEVICE = 'isSecurityDevice',
  HAS_CLOCKWISE_OPENING = 'hasClockwiseOpening',
  CAN_GUEST_SKIP_PRIVACY_LOCK = 'canGuestSkipPrivacyLock',
  INITIALIZATION_COUNTER = 'initializationCounter',
}

export enum LOCK_SLOT_ENTITY_INCLUDE_ENUM {
  SUB_SPACE = 'subSpace',
  LOCK = 'lock',
  ACCESS_KEYS = 'accessKeys',
  LOCK_SLOT_RECORDS = 'lockSlotRecords',
}

@Entity()
export class LockSlot {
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

  @ManyToOne(() => SubSpace, subSpace => subSpace.lockSlots, {
    nullable: false,
  })
  subSpace: SubSpace;

  @RelationId((lockSlot: LockSlot) => lockSlot.subSpace)
  subSpaceId: number;

  @OneToOne(() => Lock, lock => lock.lockSlot, {
    nullable: true,
  })
  @JoinColumn()
  lock: Lock;

  @RelationId((lockSlot: LockSlot) => lockSlot.lock)
  lockId: number;

  @OneToMany(() => AccessKey, key => key.lockSlot)
  keys: AccessKey[];

  @RelationId((lockSlot: LockSlot) => lockSlot.keys)
  keyIds: number[];

  @OneToMany(() => LockSlotRecord, lockSlotRecord => lockSlotRecord.lockSlot)
  lockSlotRecords: LockSlotRecord[];

  @RelationId((lockSlot: LockSlot) => lockSlot.lockSlotRecords)
  lockSlotRecordIds: number[];

  /* PROPERTIES */

  @Column()
  name: string;

  @Column({ nullable: true, default: 5 })
  autoLockTime: number;

  // If true, the lock has a sound.
  @Column({ default: false })
  hasSound: boolean;

  // If true, the lock slot is a security device (e.g. safe / strongbox).
  @Column({ default: false })
  isSecurityDevice: boolean;

  // If the lock has a clockwise opening. 1 = Clockwise, 0 = Counterclockwise.
  @Column({ default: false })
  hasClockwiseOpening: boolean;

  // Maybe we should move this to the Space entity.
  // If true, the guest can skip the privacy lock.
  @Column({ default: true })
  canGuestSkipPrivacyLock: boolean;

  // Counts Lock initializations in this lockSlot.
  @Column({ default: 0 })
  initializationCounter: number;
}
