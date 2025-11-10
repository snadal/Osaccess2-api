import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { LockSlot } from 'src/modules/core/lock-slot/entities/lock-slot.entity';
import { LockSlotActivity } from 'src/modules/core/lock-slot-activity/entities/lock-slot-activity.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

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
