import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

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
  hasKeyboard: boolean;

  @Column({ default: false })
  hasSound: boolean;

  @Column({ nullable: true })
  timezoneOffset: number;

  @Column({ default: false })
  isFrozen: boolean;
}
