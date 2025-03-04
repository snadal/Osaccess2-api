import { IsEnum } from 'class-validator';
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
import { Block } from '../../block/entities/block.entity';
import { SubSpace } from '../../sub-space/entities/sub-space.entity';
import { SpaceTag } from '../../space-tag/entities/space-tag.entity';
import { Method } from '../../method/entities/method.entity';
import { Permission } from '../../permission/entities/permission.entity';
import {
  COMMON_ENTITY_STATUS_ENUM,
  SPACE_ENTITY_TYPE_ENUM,
} from 'src/lib/constants/enum.constant';

@Entity()
export class Space {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  /* RELATIONS */

  @ManyToOne(() => Block, block => block.zoneSpaces, { nullable: false })
  zone: Block;

  @ManyToOne(() => Block, block => block.floorSpaces, { nullable: false })
  floor: Block;

  @OneToMany(() => SubSpace, subSpace => subSpace.space)
  subSpaces: SubSpace[];

  @ManyToMany(() => SpaceTag, spaceTag => spaceTag.spaces)
  spaceTags: SpaceTag[];

  @ManyToMany(() => Permission, permission => permission.spaces)
  permissions: Permission[];

  @ManyToMany(() => Method, method => method.spaces)
  methods: Method[];

  /* PROPERTIES */

  @Column({ nullable: false, default: COMMON_ENTITY_STATUS_ENUM.ACTIVE })
  @IsEnum(COMMON_ENTITY_STATUS_ENUM)
  status: COMMON_ENTITY_STATUS_ENUM;

  @Column({ nullable: false })
  @IsEnum(SPACE_ENTITY_TYPE_ENUM)
  type: SPACE_ENTITY_TYPE_ENUM;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: true })
  description: string;
}
