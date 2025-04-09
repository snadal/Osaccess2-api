import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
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

  /* PROPERTIES */

  @Column({ nullable: false, default: 0 })
  externalId: number;

  @Column({ nullable: true })
  type: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  alias: string; // Space - Subspace name.

  @Column({ nullable: true })
  buildNo: number; // Block index type zone.

  @Column({ nullable: true })
  floorNo: number; // Block index type floor.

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

  @Column({ nullable: true, select: false }) // Select false to hide the data field.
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
