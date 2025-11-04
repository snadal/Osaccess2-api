import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Key } from 'src/modules/core/key/entities/key.entity';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class LockSlotActivity {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  /* RELATIONS */

  @ManyToOne(() => LockSlot, lockSlot => lockSlot.lockSlotActivity, {
    nullable: true,
  })
  lockSlot: LockSlot;

  @RelationId((lockSlotActivity: LockSlotActivity) => lockSlotActivity.lockSlot)
  lockSlotId: number;

  @ManyToOne(() => Key, key => key.lockSlotActivity, {
    nullable: true,
  })
  key: Key;

  @RelationId((lockSlotActivity: LockSlotActivity) => lockSlotActivity.key)
  keyId: number;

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
