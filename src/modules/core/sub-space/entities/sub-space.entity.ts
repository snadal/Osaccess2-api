import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  ManyToMany,
} from 'typeorm';
import { Space } from '../../space/entities/space.entity';
import { LockSlot } from '../../lock-slot/entities/lock-slot.entity';
import { IsEnum } from 'class-validator';
import { Method } from '../../method/entities/method.entity';
import { Permission } from '../../permission/entities/permission.entity';

@Entity()
export class SubSpace {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  /* RELATIONS */

  @ManyToOne(() => Space, space => space.subSpaces, { nullable: false })
  space: Space;

  @OneToMany(() => LockSlot, lockSlot => lockSlot.subSpace)
  lockSlots: LockSlot[];

  @ManyToMany(() => Permission, permission => permission.subSpaces)
  permissions: Permission[];

  @ManyToMany(() => Method, method => method.subSpaces)
  methods: Method[];

  /* PROPERTIES */

  @Column({ nullable: false, default: 'active' })
  @IsEnum(['active', 'inactive'])
  status: string;

  @Column({ nullable: false })
  @IsEnum(['default', 'adjacent'])
  type: string;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: true })
  description: string;
}
