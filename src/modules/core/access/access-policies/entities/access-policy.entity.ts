import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { Building } from 'src/modules/core/facilities/infrastructure/buildings/entities/building.entity';
import { Floor } from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum ACCESS_POLICY_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  CODE = 'code',
  IS_RESERVED = 'isReserved',
  VALID_FROM = 'validFrom',
  VALID_TO = 'validTo',
  CONFIRMED_AT = 'confirmedAt',
  CHECK_IN_AT = 'checkInAt',
  CHECK_OUT_AT = 'checkOutAt',
  INVALIDATE_CONFLICTING_RESERVATIONS = 'invalidateConflictingReservations',
  ACCESS_CREDENTIALS = 'accessCredentials',
  ACCESS_CREDENTIAL_IDS = 'accessCredentialIds',
  CREATED_BY_ID = 'createdById',
  OWNER_ID = 'ownerId',
  BUILDINGS = 'buildings',
  BUILDING_IDS = 'buildingIds',
  FLOORS = 'floors',
  FLOOR_IDS = 'floorIds',
  SPACES = 'spaces',
  SPACE_IDS = 'spaceIds',
  SUB_SPACES = 'subSpaces',
  SUB_SPACE_IDS = 'subSpaceIds',
  TYPE = 'type',
}

export enum ACCESS_POLICY_ENTITY_TYPE_ENUM {
  INDIVIDUAL = 'INDIVIDUAL',
  ACCESS_PROFILE_BASED = 'ACCESS_PROFILE_BASED',
}

export enum ACCESS_POLICY_ENTITY_INCLUDE_ENUM {
  CREATED_BY = 'createdBy',
  OWNER = 'owner',
  ACCESS_CREDENTIALS = 'accessCredentials',
  BUILDINGS = 'buildings',
  FLOORS = 'floors',
  SPACES = 'spaces',
  SUB_SPACES = 'subSpaces',
}

/** Live edge reconciliation keys. Other reservation codes stay nullable and non-unique. */
export const EDGE_ACCESS_POLICY_CODE_UNIQUE_INDEX =
  'UQ_access_policies_edge_code';

@Index(EDGE_ACCESS_POLICY_CODE_UNIQUE_INDEX, ['code'], {
  unique: true,
  where: `"code" LIKE 'edge:%'`,
})
@Entity()
export class AccessPolicy {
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

  @OneToMany(
    () => AccessCredential,
    accessCredential => accessCredential.accessPolicy,
  )
  accessCredentials: AccessCredential[];

  @RelationId((accessPolicy: AccessPolicy) => accessPolicy.accessCredentials)
  accessCredentialIds: number[];

  @ManyToOne(() => User, user => user.createdAccessPolicies, {
    nullable: false,
  })
  createdBy: User;

  @RelationId((accessPolicy: AccessPolicy) => accessPolicy.createdBy)
  createdById: number;

  @ManyToOne(() => User, user => user.ownedAccessPolicies, { nullable: false })
  owner: User;

  @RelationId((accessPolicy: AccessPolicy) => accessPolicy.owner)
  ownerId: number;

  @ManyToMany(() => Building, building => building.accessPolicies)
  @JoinTable({
    name: 'join_access_policy_zone',
    joinColumn: { name: 'access_policy_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'zone_id', referencedColumnName: 'id' },
  })
  buildings: Building[];

  @RelationId((accessPolicy: AccessPolicy) => accessPolicy.buildings)
  buildingIds: number[];

  @ManyToMany(() => Floor, floor => floor.accessPolicies)
  @JoinTable({
    name: 'join_access_policy_floor',
    joinColumn: { name: 'access_policy_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'floor_id', referencedColumnName: 'id' },
  })
  floors: Floor[];

  @RelationId((accessPolicy: AccessPolicy) => accessPolicy.floors)
  floorIds: number[];

  @ManyToMany(() => Space, space => space.accessPolicies)
  @JoinTable({
    name: 'join_access_policy_space',
    joinColumn: { name: 'access_policy_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'space_id', referencedColumnName: 'id' },
  })
  spaces: Space[];

  @RelationId((accessPolicy: AccessPolicy) => accessPolicy.spaces)
  spaceIds: number[];

  @ManyToMany(() => SubSpace, subSpace => subSpace.accessPolicies)
  @JoinTable({
    name: 'join_access_policy_sub_space',
    joinColumn: { name: 'access_policy_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'sub_space_id', referencedColumnName: 'id' },
  })
  subSpaces: SubSpace[];

  @RelationId((accessPolicy: AccessPolicy) => accessPolicy.subSpaces)
  subSpaceIds: number[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;

  // AccessPolicy type: INDIVIDUAL or ACCESS_PROFILE_BASED
  @Column({
    type: 'enum',
    enum: ACCESS_POLICY_ENTITY_TYPE_ENUM,
    default: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
  })
  type: ACCESS_POLICY_ENTITY_TYPE_ENUM;

  // Guest reservation code like Tenant Code + Random Code: DBTA-8D4AC (Tenant Code: DBTA, Random Code: 8D4AC) 4 digits (36^4) long make 1.679.616 combinations.
  @Column({ nullable: true })
  code: string;

  // If true, the accessPolicy will be used as a reservation.
  // USE CASE: Guest Reservation, Staff Reservation.
  @Column({ default: false })
  isReserved?: boolean;

  // AccessKey expiration date from.
  @Column({ type: 'timestamptz', nullable: true })
  validFrom: Date;

  // AccessKey expiration date to.
  @Column({ type: 'timestamptz', nullable: true })
  validTo: Date;

  // Guest confirmation timestamp.
  @Column({ type: 'timestamptz', nullable: true })
  confirmedAt: Date;

  // Guest check-in timestamp.
  @Column({ type: 'timestamptz', nullable: true })
  checkInAt: Date;

  // Guest check-out timestamp.
  @Column({ type: 'timestamptz', nullable: true })
  checkOutAt: Date;

  // If true, the previous accessPolicy will be invalidated.
  @Column({ default: false })
  invalidateConflictingReservations?: boolean;
}
