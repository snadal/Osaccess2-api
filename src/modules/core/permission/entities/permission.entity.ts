import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  JoinTable,
  OneToMany,
  RelationId,
} from 'typeorm';
import { Method } from '../../method/entities/method.entity';
import { User } from '../../user/entities/user.entity';
import { SubSpace } from '../../sub-space/entities/sub-space.entity';
import { Space } from '../../space/entities/space.entity';
import { Block } from '../../block/entities/block.entity';
import { PERMISSION_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

@Entity()
export class Permission {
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

  @OneToMany(() => Method, method => method.permission)
  methods: Method[];

  @ManyToOne(() => User, user => user.createdPermissions, { nullable: false })
  userCreator: User; // Change to CreatedBy

  @RelationId((permission: Permission) => permission.userCreator)
  userCreatorId: number;

  @ManyToOne(() => User, user => user.ownPermissions, { nullable: false })
  userOwner: User; // Change to Owner

  @RelationId((permission: Permission) => permission.userOwner)
  userOwnerId: number;

  @ManyToMany(() => Block, block => block.permissions)
  @JoinTable({
    name: 'join_permission_block',
    joinColumn: { name: 'permission_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'block_id', referencedColumnName: 'id' },
  })
  blocks: Block[];

  @ManyToMany(() => Space, space => space.permissions)
  @JoinTable({
    name: 'join_permission_space',
    joinColumn: { name: 'permission_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'space_id', referencedColumnName: 'id' },
  })
  spaces: Space[];

  @ManyToMany(() => SubSpace, subSpace => subSpace.permissions)
  @JoinTable({
    name: 'join_permission_sub_space',
    joinColumn: { name: 'permission_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'sub_space_id', referencedColumnName: 'id' },
  })
  subSpaces: SubSpace[];

  /* PROPERTIES */

  @Column()
  type: PERMISSION_ENTITY_TYPE_ENUM;

  // Key expiration date from.
  @Column()
  validFrom: Date;

  // Key expiration date to.
  @Column()
  validTo: Date;

  // If true, the previous permission will be invalidated.
  @Column({ nullable: true })
  invalidatePreviousPermissions?: boolean;
}
