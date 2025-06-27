import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  RelationId,
} from 'typeorm';
import { Method } from '../../method/entities/method.entity';
import { LockSlot } from '../../lock-slot/entities/lock-slot.entity';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { LockSlotActivity } from '../../lock-slot-activity/entities/lock-slot-activity.entity';

@Entity()
export class Key {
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

  @ManyToOne(() => Method, method => method.keys)
  method: Method;

  @RelationId((key: Key) => key.method)
  methodId: number;

  @ManyToOne(() => LockSlot, lockSlot => lockSlot.keys)
  lockSlot: LockSlot;

  @RelationId((key: Key) => key.lockSlot)
  lockSlotId: number;

  @OneToMany(() => LockSlotActivity, lockSlotActivity => lockSlotActivity.key)
  lockSlotActivity: LockSlotActivity[];

  /* PROPERTIES */

  // It has been recorded successfully.
  @Column({ default: false })
  isOperative: boolean;

  @Column()
  type: METHOD_ENTITY_TYPE_ENUM;

  // Key expiration date from.
  @Column()
  validFrom: Date;

  // Key expiration date to.
  @Column()
  validTo: Date;

  // if success: Uid, Passcode or eKey value.
  @Column({ nullable: true })
  value: string;

  // If it fails, catch the last error.
  @Column({ nullable: true })
  error: string;

  // Raw response.
  @Column({ type: 'json', nullable: true, select: false })
  raw: object;

  // External ID.
  @Column({ nullable: true })
  externalId: string;

  // Number of retries.
  @Column({ default: 0 })
  attempts: number;
}
