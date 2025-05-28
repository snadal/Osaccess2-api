import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  ManyToMany,
  RelationId,
} from 'typeorm';
import { Space } from '../../space/entities/space.entity';
import { Permission } from '../../permission/entities/permission.entity';
import { Method } from '../../method/entities/method.entity';
import { LockSlot } from '../../lock-slot/entities/lock-slot.entity';
import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

@Entity()
export class SubSpace {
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

  @ManyToOne(() => Space, space => space.subSpaces, { nullable: false })
  space: Space;

  @RelationId((subSpace: SubSpace) => subSpace.space)
  spaceId: number;

  @ManyToMany(() => Permission, permission => permission.subSpaces)
  permissions: Permission[];

  @ManyToMany(() => Method, method => method.subSpaces)
  methods: Method[];

  @OneToMany(() => LockSlot, lockSlot => lockSlot.subSpace)
  lockSlots: LockSlot[];

  /* PROPERTIES */

  @Column()
  type: SUB_SPACE_ENTITY_TYPE_ENUM;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;
}
