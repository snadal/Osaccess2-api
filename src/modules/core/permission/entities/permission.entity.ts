import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { IsEnum } from 'class-validator';
import { User } from '../../user/entities/user.entity';
import { SubSpace } from '../../sub-space/entities/sub-space.entity';
import { Space } from '../../space/entities/space.entity';
import { Block } from '../../block/entities/block.entity';
import {
  COMMON_ENTITY_STATUS_ENUM,
  PERMISSION_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';

@Entity()
export class Permission {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  /* RELATIONS */

  @ManyToOne(() => User, user => user.createdPermissions, { nullable: false })
  userCreator: User;

  @ManyToOne(() => User, user => user.ownPermissions, { nullable: false })
  userOwner: User;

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

  @Column({ nullable: false, default: COMMON_ENTITY_STATUS_ENUM.ACTIVE })
  @IsEnum(COMMON_ENTITY_STATUS_ENUM)
  status: COMMON_ENTITY_STATUS_ENUM;

  @Column({ nullable: false })
  @IsEnum(PERMISSION_ENTITY_TYPE_ENUM)
  type: PERMISSION_ENTITY_TYPE_ENUM;

  @Column({ nullable: false })
  startAt: Date;

  @Column({ nullable: false })
  endAt: Date;
}
