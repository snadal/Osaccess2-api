import { SUB_SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { LockSlot } from 'src/modules/core/lock-slots/entities/lock-slot.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class SubSpace {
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

  @ManyToOne(() => Space, space => space.subSpaces, { nullable: false })
  space: Space;

  @RelationId((subSpace: SubSpace) => subSpace.space)
  spaceId: number;

  @ManyToMany(() => Permission, permission => permission.subSpaces)
  permissions: Permission[];

  @ManyToMany(() => Method, method => method.subSpaces)
  methods: Method[];

  @ManyToMany(() => Profile, profile => profile.subSpaces)
  profiles: Profile[];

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
