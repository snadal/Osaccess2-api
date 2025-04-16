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
import { LockActivity } from '../../lock-activity/entities/lock-activity.entity';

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
    // OneToMany donde solo hay uno activo.
    nullable: true,
  })
  // @JoinColumn()
  lock: Lock; // lino : si no lo activas no funciona

  @OneToMany(() => Key, key => key.lockSlot)
  keys: Key[];

  @OneToMany(() => LockActivity, lockActivity => lockActivity.lockSlot)
  lockActivity: LockActivity[];

  /* PROPERTIES */

  @Column()
  name: string;

  // Counts Lock initializations in this lockSlot.
  @Column({ default: 0 })
  initializationCounter: number;
}
