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

  @Column({ nullable: false, default: 'slim' })
  @IsEnum(['slim', 'smartpass', 'locker'])
  type: string;

  @Column({ nullable: false, default: '0' })
  name: string;

  @Column({ nullable: false })
  alias: string; // Space - Subspace name.

  @Column({ nullable: false })
  buildNo: number; // Block index type zone.

  @Column({ nullable: false })
  floorNo: number; // Block index type floor.

  @Column({ nullable: true, default: '0' })
  macAddress: string;

  @Column({ nullable: true, default: '0' })
  featureValue: string;

  @Column({ nullable: true, default: '0' })
  specialValue: string;

  @Column({ nullable: false, default: '5' })
  autoLockTime: string;

  @Column({ nullable: true, default: '0' })
  firmwareRevision: string;

  @Column({ nullable: true, default: '0' })
  data: string;

  @Column({ nullable: false, default: false })
  bHasCardReader: boolean;

  @Column({ nullable: false, default: false })
  bHasKeyboard: boolean;

  @Column({ nullable: false, default: false })
  bHasSound: boolean;

  @Column({ nullable: false, default: '0' })
  timezoneOffset: string;
}
