import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { Floor } from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum BUILDING_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  FLOORS = 'floors',
  FLOOR_IDS = 'floorIds',
  ACCESS_POLICIES = 'accessPolicies',
  ACCESS_POLICY_IDS = 'accessPolicyIds',
  ACCESS_CREDENTIALS = 'accessCredentials',
  ACCESS_CREDENTIAL_IDS = 'accessCredentialIds',
  ACCESS_PROFILES = 'accessProfiles',
  ACCESS_PROFILE_IDS = 'accessProfileIds',
  NAME = 'name',
  DESCRIPTION = 'description',
  BUILD_NO = 'buildNo',
}

export enum BUILDING_ENTITY_INCLUDE_ENUM {
  FLOORS = 'floors',
  ACCESS_POLICIES = 'accessPolicies',
  ACCESS_CREDENTIALS = 'accessCredentials',
  ACCESS_PROFILES = 'accessProfiles',
}

@Entity()
export class Building {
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

  @OneToMany(() => Floor, floor => floor.building)
  floors: Floor[];

  @RelationId((building: Building) => building.floors)
  floorIds: number[];

  @ManyToMany(() => AccessPolicy, accessPolicy => accessPolicy.buildings)
  accessPolicies: AccessPolicy[];

  @RelationId((building: Building) => building.accessPolicies)
  accessPolicyIds: number[];

  @ManyToMany(
    () => AccessCredential,
    accessCredential => accessCredential.buildings,
  )
  accessCredentials: AccessCredential[];

  @RelationId((building: Building) => building.accessCredentials)
  accessCredentialIds: number[];

  @ManyToMany(() => AccessProfile, accessProfile => accessProfile.buildings)
  accessProfiles: AccessProfile[];

  @RelationId((building: Building) => building.accessProfiles)
  accessProfileIds: number[];

  // Permisions, AccessCredentials.

  /* PROPERTIES */

  @Column()
  name: string; // Custom name for the block. For example, 'First floor'; "Pool area".  If is accessKeyworkd the Frontend will translate it to the correct language.

  @Column({ nullable: true })
  description: string;

  @Column({ generated: 'increment' })
  buildNo: number; // Used for BuildNo and FloorNo on Lock Entity internally. Range from 1 to 255. May start at 100 (for 0 index) to handle negative numbers.
}
