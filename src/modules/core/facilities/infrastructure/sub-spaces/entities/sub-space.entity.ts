import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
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

export enum SUB_SPACE_ENTITY_TYPE_ENUM {
  DEFAULT = 'DEFAULT',
  COMPLEMENTARY = 'COMPLEMENTARY',
}

export enum SUB_SPACE_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  SPACE_ID = 'spaceId',
  ACCESS_POLICIES = 'accessPolicies',
  ACCESS_POLICY_IDS = 'accessPolicyIds',
  ACCESS_CREDENTIALS = 'accessCredentials',
  ACCESS_CREDENTIAL_IDS = 'accessCredentialIds',
  ACCESS_PROFILES = 'accessProfiles',
  ACCESS_PROFILE_IDS = 'accessProfileIds',
  LOCK_SLOTS = 'lockSlots',
  LOCK_SLOT_IDS = 'lockSlotIds',
  TYPE = 'type',
  NAME = 'name',
  DESCRIPTION = 'description',
}

export enum SUB_SPACE_ENTITY_INCLUDE_ENUM {
  SPACE = 'space',
  LOCK_SLOTS = 'lockSlots',
  ACCESS_POLICIES = 'accessPolicies',
  ACCESS_CREDENTIALS = 'accessCredentials',
}

@Entity()
export class SubSpace {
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

  @ManyToOne(() => Space, space => space.subSpaces, { nullable: false })
  space: Space;

  @RelationId((subSpace: SubSpace) => subSpace.space)
  spaceId: number;

  @ManyToMany(() => AccessPolicy, accessPolicy => accessPolicy.subSpaces)
  accessPolicies: AccessPolicy[];

  @RelationId((subSpace: SubSpace) => subSpace.accessPolicies)
  accessPolicyIds: number[];

  @ManyToMany(
    () => AccessCredential,
    accessCredential => accessCredential.subSpaces,
  )
  accessCredentials: AccessCredential[];

  @RelationId((subSpace: SubSpace) => subSpace.accessCredentials)
  accessCredentialIds: number[];

  @ManyToMany(() => AccessProfile, accessProfile => accessProfile.subSpaces)
  accessProfiles: AccessProfile[];

  @RelationId((subSpace: SubSpace) => subSpace.accessProfiles)
  accessProfileIds: number[];

  @OneToMany(() => LockSlot, lockSlot => lockSlot.subSpace)
  lockSlots: LockSlot[];

  @RelationId((subSpace: SubSpace) => subSpace.lockSlots)
  lockSlotIds: number[];

  /* PROPERTIES */

  @Column()
  type: SUB_SPACE_ENTITY_TYPE_ENUM;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;
}
