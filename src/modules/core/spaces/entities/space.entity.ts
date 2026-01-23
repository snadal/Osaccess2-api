import { SPACE_ENTITY_TYPE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Floor } from 'src/modules/core/floors/entities/floor.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
import { SpaceTag } from 'src/modules/core/space-tags/entities/space-tag.entity';
import { SubSpace } from 'src/modules/core/sub-spaces/entities/sub-space.entity';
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
export class Space {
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

  @ManyToMany(() => Profile, profile => profile.spaces)
  profiles: Profile[];

  @OneToMany(() => SubSpace, subSpace => subSpace.space)
  subSpaces: SubSpace[];

  /* PROPERTIES */

  @Column()
  type: SPACE_ENTITY_TYPE_ENUM;

  @Column({ nullable: true })
  code: number;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  externalId: string;

  @Column({ default: false })
  isFavorite: boolean;

  // For type room, true by default. For type common area, false by default.
  // If type room and canBeReserved is false, the space will not be available for Hotel Check-in.
  // If type common area and canBeReserved is true, the space will be available for Office Check-in.
  @Column({ default: false })
  canBeReserved: boolean;

  // If true, the space is private.
  // The space will not be available for Hotel Check-in.
  @Column({ default: false })
  isPrivate: boolean;
}
