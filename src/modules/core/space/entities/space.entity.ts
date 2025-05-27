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
import { Block } from '../../block/entities/block.entity';
import { SubSpace } from '../../sub-space/entities/sub-space.entity';
import { SpaceTag } from '../../space-tag/entities/space-tag.entity';
import { Method } from '../../method/entities/method.entity';
import { Permission } from '../../permission/entities/permission.entity';
import { SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

@Entity()
export class Space {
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

  @ManyToOne(() => Block, block => block.zoneSpaces, { nullable: false })
  zone: Block;

  @RelationId((space: Space) => space.zone)
  zoneId: number;

  @ManyToOne(() => Block, block => block.floorSpaces, { nullable: false })
  floor: Block;

  @RelationId((space: Space) => space.floor)
  floorId: number;

  @ManyToMany(() => SpaceTag, spaceTag => spaceTag.spaces)
  spaceTags: SpaceTag[];

  @ManyToMany(() => Permission, permission => permission.spaces)
  permissions: Permission[];

  @ManyToMany(() => Method, method => method.spaces)
  methods: Method[];

  @OneToMany(() => SubSpace, subSpace => subSpace.space)
  subSpaces: SubSpace[];

  /* PROPERTIES */

  @Column()
  type: SPACE_ENTITY_TYPE_ENUM;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ default: false })
  isFavorite: boolean;
}
