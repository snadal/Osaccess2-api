import { Key } from 'src/modules/core/key/entities/key.entity';
import { Lock } from 'src/modules/core/lock/entities/lock.entity';
import { LockSlotActivity } from 'src/modules/core/lock-slot-activity/entities/lock-slot-activity.entity';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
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

  @OneToMany(
    () => LockSlotActivity,
    lockSlotActivity => lockSlotActivity.lockSlot,
  )
  lockSlotActivity: LockSlotActivity[];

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
