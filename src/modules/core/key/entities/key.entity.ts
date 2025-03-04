import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
} from 'typeorm';
import { IsEnum } from 'class-validator';
import { LockSlot } from '../../lock-slot/entities/lock-slot.entity';
import { Method } from '../../method/entities/method.entity';

@Entity()
export class Key {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  /* RELATIONS */

  @ManyToOne(() => Method, method => method.keys)
  method: Method;

  @ManyToOne(() => LockSlot, lockSlot => lockSlot.keys)
  lockSlot: LockSlot;

  /* PROPERTIES */

  @Column({ nullable: false, default: 'pending' })
  @IsEnum(['pending', 'completed', 'failed', 'cancelled'])
  status: string;

  @Column({ nullable: false })
  @IsEnum(['data-card', 'uid-card', 'passcode', 'e-key'])
  type: string;

  @Column({ nullable: false })
  @IsEnum(['add', 'update', 'delete'])
  command: string;

  @Column({ type: 'json', nullable: true })
  payload: string;

  @Column({ nullable: false })
  startAt: Date;

  @Column({ nullable: false })
  endAt: Date;

  @Column({ type: 'json', nullable: true })
  result: string;
}
