import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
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
  ACCESS_KEY = 'accessKey',
  ACCESS_KEY_ID = 'accessKeyId',
  USER = 'user',
  USER_ID = 'userId',
}

export enum LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM {
  LOCK_SLOT = 'lockSlot',
  ACCESS_KEY = 'accessKey',
  USER = 'user',
}

@Entity()
export class LockSlotRecord {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt: Date;

  /* RELATIONS */

  @ManyToOne(() => LockSlot, lockSlot => lockSlot.lockSlotRecords, {
    nullable: true,
  })
  lockSlot: LockSlot;

  @RelationId((lockSlotRecord: LockSlotRecord) => lockSlotRecord.lockSlot)
  lockSlotId: number;

  @ManyToOne(() => AccessKey, key => key.lockSlotRecords, {
    nullable: true,
  })
  key: AccessKey;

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

  @Column({ type: 'timestamptz' })
  serverDate: Date;

  @Column({ type: 'timestamptz' })
  lockDate: Date;

  @Column({ default: 0 })
  lockExternalId: number;

  @Column({ default: 'Unknown' })
  type: string;

  @Column({ default: false })
  isSuccess: boolean;

  // Uid, Passcode or eAccessKey.
  @Column({ nullable: true })
  keyType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM;

  // Uid, Passcode or eAccessKey value.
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
