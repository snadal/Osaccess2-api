import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { LockSlotRecord } from 'src/modules/core/lock-slot-records/entities/lock-slot-record.entity';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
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

  /* PROPERTIES */

  // Type of key. PIN_CODE, KEYCARD_DATA_ON_CARD, KEYCARD_DATA_ON_LOCK, E_KEY.
  @Column()
  type: METHOD_ENTITY_TYPE_ENUM;

  // Key expiration date from.
  @Column()
  validFrom: Date;

  // Key expiration date to.
  @Column()
  validTo: Date;

  // if the key is successfully recorded. By default is false.
  @Column({ default: false })
  isRecorded: boolean;

  // When the key is successfully recorded.
  @Column({ nullable: true })
  recordedAt: Date;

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

  // Raw response. If it fails, catch the last raw response.
  @Column({ type: 'json', nullable: true, select: false })
  raw: object;

  //  When the key is invalidated after a successful operation.
  @Column({ nullable: true })
  invalidatedAt: Date;

  // Time to record the key. In milliseconds.
  @Column({ nullable: true })
  recordedTime: number;

  // Time to invalidate the key. In milliseconds.
  @Column({ nullable: true })
  invalidatedTime: number;
}
