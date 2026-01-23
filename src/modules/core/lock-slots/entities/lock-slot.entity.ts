import { Key } from 'src/modules/core/keys/entities/key.entity';
import { LockSlotRecord } from 'src/modules/core/lock-slot-records/entities/lock-slot-record.entity';
import { Lock } from 'src/modules/core/locks/entities/lock.entity';
import { SubSpace } from 'src/modules/core/sub-spaces/entities/sub-space.entity';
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

@Entity()
export class LockSlot {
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

  @OneToMany(() => Key, key => key.lockSlot)
  keys: Key[];

  @OneToMany(() => LockSlotRecord, lockSlotRecord => lockSlotRecord.lockSlot)
  lockSlotRecords: LockSlotRecord[];

  /* PROPERTIES */

  @Column()
  name: string;

  @Column({ nullable: true, default: 5 })
  autoLockTime: number;

  // If true, the lock has a sound.
  @Column({ default: false })
  hasSound: boolean;

  // If the lock has a clockwise opening. 1 = Clockwise, 0 = Counterclockwise.
  @Column({ default: false })
  hasClockwiseOpening: boolean;

  // If true, the guest can skip the privacy lock.
  @Column({ default: true })
  canGuestSkipPrivacyLock: boolean;

  // Counts Lock initializations in this lockSlot.
  @Column({ default: 0 })
  initializationCounter: number;
}
