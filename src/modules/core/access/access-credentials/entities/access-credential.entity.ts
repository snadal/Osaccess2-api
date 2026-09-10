import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { Building } from 'src/modules/core/facilities/infrastructure/buildings/entities/building.entity';
import { Floor } from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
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

import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from '../../../organization/settings/entities/settings.entity';

export enum ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM {
  KEYCARD_OFFLINE = 'KEYCARD_OFFLINE',
  KEYCARD_ONLINE = 'KEYCARD_ONLINE',
  MOBILE_KEY = 'MOBILE_KEY',
  PIN_CODE_ONLINE = 'PIN_CODE_ONLINE',
  PIN_CODE_OFFLINE = 'PIN_CODE_OFFLINE',
}

export const PIN_CODE_ACCESS_CREDENTIAL_TYPES = [
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
] as const;

export function isPinCodeAccessCredentialType(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
): boolean {
  return PIN_CODE_ACCESS_CREDENTIAL_TYPES.includes(
    type as (typeof PIN_CODE_ACCESS_CREDENTIAL_TYPES)[number],
  );
}

export enum ACCESS_CREDENTIAL_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  EXTENSION = 'extension',
  ACCESS_POLICY_ID = 'accessPolicyId',
  CREATED_BY_ID = 'createdById',
  BUILDINGS = 'buildings',
  BUILDING_IDS = 'buildingIds',
  FLOORS = 'floors',
  FLOOR_IDS = 'floorIds',
  SPACES = 'spaces',
  SPACE_IDS = 'spaceIds',
  SUB_SPACES = 'subSpaces',
  SUB_SPACE_IDS = 'subSpaceIds',
  ACCESS_KEYS = 'accessKeys',
  ACCESS_KEY_IDS = 'accessKeyIds',
  TYPE = 'type',
  VALID_FROM = 'startAt',
  VALID_TO = 'endAt',
  CONFIRMATION_TIME_MS = 'confirmationTimeMs',
}

export enum ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM {
  CREATED_BY = 'createdBy',
  ACCESS_POLICY = 'accessPolicy',
  BUILDINGS = 'buildings',
  FLOORS = 'floors',
  SPACES = 'spaces',
  SUB_SPACES = 'subSpaces',
  /** Query alias; maps to relation property `keys` on the entity. */
  ACCESS_KEYS = 'keys',
}

@Entity()
export class AccessCredential {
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

  @ManyToOne(
    () => AccessPolicy,
    accessPolicy => accessPolicy.accessCredentials,
    {
      nullable: false,
    },
  )
  accessPolicy: AccessPolicy;

  @RelationId(
    (accessCredential: AccessCredential) => accessCredential.accessPolicy,
  )
  accessPolicyId: number;

  @ManyToOne(() => User, user => user.createdAccessCredentials, {
    nullable: false,
  })
  createdBy: User;

  @RelationId(
    (accessCredential: AccessCredential) => accessCredential.createdBy,
  )
  createdById: number;

  @ManyToMany(() => Building, building => building.accessCredentials)
  @JoinTable({
    name: 'join_access_access_credential_zone',
    joinColumn: {
      name: 'access_credential_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: { name: 'zone_id', referencedColumnName: 'id' },
  })
  buildings: Building[];

  @RelationId(
    (accessCredential: AccessCredential) => accessCredential.buildings,
  )
  buildingIds: number[];

  @ManyToMany(() => Floor, floor => floor.accessCredentials)
  @JoinTable({
    name: 'join_access_access_credential_floor',
    joinColumn: {
      name: 'access_credential_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: { name: 'floor_id', referencedColumnName: 'id' },
  })
  floors: Floor[];

  @RelationId((accessCredential: AccessCredential) => accessCredential.floors)
  floorIds: number[];

  @ManyToMany(() => Space, space => space.accessCredentials)
  @JoinTable({
    name: 'join_access_access_credential_space',
    joinColumn: {
      name: 'access_credential_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: { name: 'space_id', referencedColumnName: 'id' },
  })
  spaces: Space[];

  @RelationId((accessCredential: AccessCredential) => accessCredential.spaces)
  spaceIds: number[];

  @ManyToMany(() => SubSpace, subSpace => subSpace.accessCredentials)
  @JoinTable({
    name: 'join_access_access_credential_sub_space',
    joinColumn: {
      name: 'access_credential_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: { name: 'sub_space_id', referencedColumnName: 'id' },
  })
  subSpaces: SubSpace[];

  @RelationId(
    (accessCredential: AccessCredential) => accessCredential.subSpaces,
  )
  subSpaceIds: number[];

  @OneToMany(() => AccessKey, key => key.accessCredential)
  keys: AccessKey[];

  @RelationId((accessCredential: AccessCredential) => accessCredential.keys)
  keyIds: number[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;

  @Column()
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM;

  // AccessCredential expiration date from.
  @Column({ type: 'timestamptz', nullable: true })
  validFrom: Date | null;

  // AccessCredential expiration date to.
  @Column({ type: 'timestamptz', nullable: true })
  validTo: Date | null;

  // If true, the previous accessCredential will be invalidated.
  @Column({ nullable: false, default: false })
  invalidatePreviousAccessCredentials?: boolean;

  // In type Card, this is CardOSAccess JSON.
  @Column({ nullable: true })
  keyResult?: string;

  /**
   * Operator wait from Accept until this credential is persisted (ms).
   * Client sends `acceptStartedAt`; the API stores Date.now() - acceptStartedAt.
   * Not access_key.recordingTime (server provisioning of one key).
   */
  @Column({ type: 'integer', nullable: true })
  confirmationTimeMs?: number | null;

  // It has sent all the accessKeys to the external system successfully.
  // In type Card, this is true when the card has been recorded successfully.
  @Column({ nullable: false, default: false })
  isSuccess: boolean;
}
