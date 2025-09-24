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
import { SubSpace } from '../../sub-space/entities/sub-space.entity';
import { SpaceTag } from '../../space-tag/entities/space-tag.entity';
import { Method } from '../../method/entities/method.entity';
import { Permission } from '../../permission/entities/permission.entity';
import { SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { Floor } from '../../floor/entities/floor.entity';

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

  @ManyToOne(() => Floor, floor => floor.spaces, { nullable: false })
  floor: Floor;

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

  // For type room, true by default. For type common area, false by default.
  @Column({ default: false })
  canBeReserved: boolean;

  @Column({ nullable: true })
  code: number;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  externalId: string;

  @Column({ default: false })
  isFavorite: boolean;
}
