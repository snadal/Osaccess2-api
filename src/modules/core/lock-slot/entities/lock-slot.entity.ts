import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { SubSpace } from '../../sub-space/entities/sub-space.entity';
import { Lock } from '../../lock/entities/lock.entity';
import { Key } from '../../key/entities/key.entity';
import { LockSlotActivity } from '../../lock-slot-activity/entities/lock-slot-activity.entity';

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

  @OneToOne(() => Lock, lock => lock.lockSlot, {
    nullable: true,
  })
  @JoinColumn()
  lock: Lock;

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

  // Counts Lock initializations in this lockSlot.
  @Column({ default: 0 })
  initializationCounter: number;
}
