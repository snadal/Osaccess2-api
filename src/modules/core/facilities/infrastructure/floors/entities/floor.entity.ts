import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { Building } from 'src/modules/core/facilities/infrastructure/buildings/entities/building.entity';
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

export enum FLOOR_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  BUILDING_ID = 'buildingId',
  SPACES = 'spaces',
  SPACE_IDS = 'spaceIds',
  ACCESS_POLICIES = 'accessPolicies',
  ACCESS_POLICY_IDS = 'accessPolicyIds',
  ACCESS_CREDENTIALS = 'accessCredentials',
  ACCESS_CREDENTIAL_IDS = 'accessCredentialIds',
  ACCESS_PROFILES = 'accessProfiles',
  ACCESS_PROFILE_IDS = 'accessProfileIds',
  NAME = 'name',
  DESCRIPTION = 'description',
  FLOOR_NO = 'floorNo',
}

export enum FLOOR_ENTITY_INCLUDE_ENUM {
  BUILDING = 'building',
  SPACES = 'spaces',
  ACCESS_POLICIES = 'accessPolicies',
  ACCESS_CREDENTIALS = 'accessCredentials',
  ACCESS_PROFILES = 'accessProfiles',
}

@Entity()
export class Floor {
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

  @ManyToOne(() => Building, building => building.floors, { nullable: false })
  building: Building;

  @RelationId((floor: Floor) => floor.building)
  buildingId: number;

  @OneToMany(() => Space, space => space.floor)
  spaces: Space[];

  @RelationId((floor: Floor) => floor.spaces)
  spaceIds: number[];

  @ManyToMany(() => AccessPolicy, accessPolicy => accessPolicy.floors)
  accessPolicies: AccessPolicy[];

  @RelationId((floor: Floor) => floor.accessPolicies)
  accessPolicyIds: number[];

  @ManyToMany(
    () => AccessCredential,
    accessCredential => accessCredential.floors,
  )
  accessCredentials: AccessCredential[];

  @RelationId((floor: Floor) => floor.accessCredentials)
  accessCredentialIds: number[];

  @ManyToMany(() => AccessProfile, accessProfile => accessProfile.floors)
  accessProfiles: AccessProfile[];

  @RelationId((floor: Floor) => floor.accessProfiles)
  accessProfileIds: number[];

  // Permisions, AccessCredentials.

  /* PROPERTIES */

  @Column()
  name: string; // Custom name for the block. For example, 'First floor'; "Pool area".  If is accessKeyworkd the Frontend will translate it to the correct language.

  @Column({ nullable: true })
  description: string;

  @Column({ generated: 'increment' })
  floorNo: number; // Used for BuildNo and FloorNo on Lock Entity internally. Range from 1 to 255. May start at 100 (for 0 index) to handle negative numbers.
}
