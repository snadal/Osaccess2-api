import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  RelationId,
} from 'typeorm';
import { LockSlot } from '../../lock-slot/entities/lock-slot.entity';

@Entity()
export class Lock {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  @OneToOne(() => LockSlot, lockSlot => lockSlot.lock, {
    nullable: false,
  })
  lockSlot: LockSlot;

  @RelationId((lock: Lock) => lock.lockSlot)
  lockSlotId: number;

  /* PROPERTIES */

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
  autoLockTime: string;

  @Column({ nullable: true })
  firmwareRevision: string;

  // Select false to hide the data field.
  @Column({ nullable: true, select: false })
  data: string;

  @Column({ nullable: true, default: false })
  bHasCardReader: boolean;

  @Column({ nullable: true, default: false })
  bHasKeyboard: boolean;

  @Column({ nullable: true, default: false })
  bHasSound: boolean;

  @Column({ nullable: true })
  timezoneOffset: string;
}
