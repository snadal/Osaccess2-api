import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { Floor } from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import { SpaceGroup } from 'src/modules/core/facilities/infrastructure/space-groups/entities/space-group.entity';
import { SpaceTag } from 'src/modules/core/facilities/infrastructure/space-tags/entities/space-tag.entity';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

// FUTURE: Add type: OFFICE, etc.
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
  SPACE_GROUPS = 'spaceGroups',
  SPACE_GROUP_IDS = 'spaceGroupIds',
  ACCESS_POLICIES = 'accessPolicies',
  ACCESS_POLICY_IDS = 'accessPolicyIds',
  ACCESS_CREDENTIALS = 'accessCredentials',
  ACCESS_CREDENTIAL_IDS = 'accessCredentialIds',
  ACCESS_PROFILES = 'accessProfiles',
  ACCESS_PROFILE_IDS = 'accessProfileIds',
  SUB_SPACES = 'subSpaces',
  SUB_SPACE_IDS = 'subSpaceIds',
  TYPE = 'type',
  CODE = 'code',
  NAME = 'name',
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
  SPACE_GROUPS = 'spaceGroups',
  ACCESS_POLICIES = 'accessPolicies',
  ACCESS_CREDENTIALS = 'accessCredentials',
}

@Entity()
export class Space {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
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

  @ManyToMany(() => SpaceGroup, spaceGroup => spaceGroup.spaces)
  @JoinTable({
    name: 'join_space_group_space',
    joinColumn: { name: 'space_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'space_group_id', referencedColumnName: 'id' },
  })
  spaceGroups: SpaceGroup[];

  @RelationId((space: Space) => space.spaceGroups)
  spaceGroupIds: number[];

  @ManyToMany(() => AccessPolicy, accessPolicy => accessPolicy.spaces)
  accessPolicies: AccessPolicy[];

  @RelationId((space: Space) => space.accessPolicies)
  accessPolicyIds: number[];

  @ManyToMany(
    () => AccessCredential,
    accessCredential => accessCredential.spaces,
  )
  accessCredentials: AccessCredential[];

  @RelationId((space: Space) => space.accessCredentials)
  accessCredentialIds: number[];

  @ManyToMany(() => AccessProfile, accessProfile => accessProfile.spaces)
  accessProfiles: AccessProfile[];

  @RelationId((space: Space) => space.accessProfiles)
  accessProfileIds: number[];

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
  name: string;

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
