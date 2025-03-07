import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';
import { IsEnum } from 'class-validator';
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

  /* RELATIONS */

  @OneToOne(() => LockSlot, lockSlot => lockSlot.lock, {
    nullable: false,
  })
  lockSlot: LockSlot;

  /* PROPERTIES */

  @Column({ nullable: false, default: 'active' })
  @IsEnum(['active', 'inactive'])
  status: string;

  @Column({ nullable: false, default: 0 })
  externalId: number;

  @Column({ nullable: true, default: 'slim' })
  @IsEnum(['slim', 'smartpass', 'locker'])
  type: string;

  @Column({ nullable: true, default: '0' })
  name: string;

  @Column({ nullable: true })
  alias: string; // Space - Subspace name.

  @Column({ nullable: true })
  buildNo: number; // Block index type zone.

  @Column({ nullable: true })
  floorNo: number; // Block index type floor.

  @Column({ nullable: true, default: '0' })
  macAddress: string;

  @Column({ nullable: true, default: '0' })
  featureValue: string;

  @Column({ nullable: true, default: '0' })
  specialValue: string;

  @Column({ nullable: true, default: '5' })
  autoLockTime: string;

  @Column({ nullable: true, default: '0' })
  firmwareRevision: string;

  @Column({ type: 'json', nullable: true, default: '0', select: false }) // Select false to hide the data field
  data: any;

  @Column({ nullable: true, default: false })
  bHasCardReader: boolean;

  @Column({ nullable: true, default: false })
  bHasKeyboard: boolean;

  @Column({ nullable: true, default: false })
  bHasSound: boolean;

  @Column({ nullable: true, default: '0' })
  timezoneOffset: string;
}
