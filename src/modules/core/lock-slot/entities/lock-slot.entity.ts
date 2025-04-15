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
import { IsEnum } from 'class-validator';
import { Lock } from '../../lock/entities/lock.entity';
import { Key } from '../../key/entities/key.entity';

@Entity()
export class LockSlot {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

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
  // lock: Lock;

  @OneToMany(() => Key, key => key.lockSlot)
  keys: Key[];

  /* PROPERTIES */

  @Column({ nullable: false, default: 'active' })
  @IsEnum(['active', 'inactive'])
  status: string;

  @Column({ nullable: false })
  name: string;

  @ManyToOne(() => Lock, lock => lock.lockSlot)
  lock: Lock;

}
