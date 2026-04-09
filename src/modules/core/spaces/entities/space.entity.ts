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

export enum SPACE_ENTITY_TYPE_ENUM {
  ROOM = 'ROOM',
  COMMON_AREA = 'COMMON_AREA',
}

export enum SPACE_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  FLOOR_ID = 'floorId',
  SPACE_TAGS = 'spaceTags',
  SPACE_TAG_IDS = 'spaceTagIds',
  PERMISSIONS = 'permissions',
  PERMISSION_IDS = 'permissionIds',
  METHODS = 'methods',
  METHOD_IDS = 'methodIds',
  PROFILES = 'profiles',
  PROFILE_IDS = 'profileIds',
  SUB_SPACES = 'subSpaces',
  SUB_SPACE_IDS = 'subSpaceIds',
  TYPE = 'type',
  CODE = 'code',
  DESCRIPTION = 'description',
  EXTERNAL_ID = 'externalId',
  IS_FAVORITE = 'isFavorite',
  CAN_BE_RESERVED = 'canBeReserved',
  IS_PRIVATE = 'isPrivate',
}

export enum SPACE_ENTITY_INCLUDE_ENUM {
  FLOOR = 'floor',
  SUB_SPACES = 'subSpaces',
  SPACE_TAGS = 'spaceTags',
  PERMISSIONS = 'permissions',
  METHODS = 'methods',
}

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

  @RelationId((space: Space) => space.spaceTags)
  spaceTagIds: number[];

  @ManyToMany(() => Permission, permission => permission.spaces)
  permissions: Permission[];

  @RelationId((space: Space) => space.permissions)
  permissionIds: number[];

  @ManyToMany(() => Method, method => method.spaces)
  methods: Method[];

  @RelationId((space: Space) => space.methods)
  methodIds: number[];

  @ManyToMany(() => Profile, profile => profile.spaces)
  profiles: Profile[];

  @RelationId((space: Space) => space.profiles)
  profileIds: number[];

  @OneToMany(() => SubSpace, subSpace => subSpace.space)
  subSpaces: SubSpace[];

  @RelationId((space: Space) => space.subSpaces)
  subSpaceIds: number[];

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
