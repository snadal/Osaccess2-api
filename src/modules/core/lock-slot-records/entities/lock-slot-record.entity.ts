import { Key } from 'src/modules/core/keys/entities/key.entity';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/modules/core/methods/entities/method.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum LOCK_SLOT_RECORD_ENTITY_TYPE_ENUM {}

export enum LOCK_SLOT_RECORD_ENTITY_RECORD_TYPE_ENUM {}

export enum LOCK_SLOT_RECORD_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  LOCK_SLOT = 'lockSlot',
  LOCK_SLOT_ID = 'lockSlotId',
  KEY = 'key',
  KEY_ID = 'keyId',
  USER = 'user',
  USER_ID = 'userId',
}

export enum LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM {
  LOCK_SLOT = 'lockSlot',
  KEY = 'key',
  USER = 'user',
}

@Entity()
export class LockSlotRecord {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ nullable: true })
  deletedAt: Date;

  /* RELATIONS */

  @ManyToOne(() => LockSlot, lockSlot => lockSlot.lockSlotRecords, {
    nullable: true,
  })
  lockSlot: LockSlot;

  @RelationId((lockSlotRecord: LockSlotRecord) => lockSlotRecord.lockSlot)
  lockSlotId: number;

  @ManyToOne(() => Key, key => key.lockSlotRecords, {
    nullable: true,
  })
  key: Key;

  @RelationId((lockSlotRecord: LockSlotRecord) => lockSlotRecord.key)
  keyId: number;

  @ManyToOne(() => User, user => user.lockSlotRecords, {
    nullable: true,
  })
  user: User;

  @RelationId((lockSlotRecord: LockSlotRecord) => lockSlotRecord.user)
  userId: number;

  /* PROPERTIES */

  @Column()
  externalId: string;

  @Column({ type: 'timestamp' })
  serverDate: Date;

  @Column({ type: 'timestamp' })
  lockDate: Date;

  @Column({ default: 0 })
  lockExternalId: number;

  @Column({ default: 'Unknown' })
  type: string;

  @Column({ default: false })
  isSuccess: boolean;

  // Uid, Passcode or eKey.
  @Column({ nullable: true })
  keyType: METHOD_ENTITY_TYPE_ENUM;

  // Uid, Passcode or eKey value.
  @Column({ nullable: true })
  keyValue: string;

  // Omnilock username. Only after underline. Example: omnioparj_danielbarreto -- save only danielbarreto.
  @Column({ nullable: true })
  username: string;

  @Column({ type: 'json', select: false })
  raw: object;
}

/*
externalId: [
  scnReg.lockId,
  scnReg.lockDate,
  scnReg.recordType
  ].join(":")
*/
