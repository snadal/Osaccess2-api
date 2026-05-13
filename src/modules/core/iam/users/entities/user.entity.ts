import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { AccessScheduler } from 'src/modules/core/access/access-schedulers/entities/access-scheduler.entity';
import { LockSlotRecord } from 'src/modules/core/audit/lock-slot-records/entities/lock-slot-record.entity';
import { Role } from 'src/modules/core/iam/roles/entities/roles.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum USER_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  LAST_ACTIVITY_AT = 'lastActivityAt',
  IS_ACTIVE = 'isActive',
  ROLE = 'role',
  ROLE_ID = 'roleId',
  ACCESS_SCHEDULER = 'accessScheduler',
  ACCESS_SCHEDULER_ID = 'accessSchedulerId',
  ACCESS_PROFILE = 'accessProfile',
  ACCESS_PROFILE_ID = 'accessProfileId',
  CREATED_ACCESS_POLICIES = 'createdAccessPolicies',
  CREATED_ACCESS_POLICY_IDS = 'createdAccessPolicyIds',
  OWNED_ACCESS_POLICIES = 'ownedAccessPolicies',
  OWNED_ACCESS_POLICY_IDS = 'ownedAccessPolicyIds',
  CREATED_ACCESS_CREDENTIALS = 'createdAccessCredentials',
  CREATED_ACCESS_CREDENTIAL_IDS = 'createdAccessCredentialIds',
  LOCK_SLOT_RECORDS = 'lockSlotRecords',
  LOCK_SLOT_RECORD_IDS = 'lockSlotRecordIds',
  EXTENSION = 'extension',
  NAME = 'name',
  EMAIL = 'email',
  //PASSWORD = 'password', // select: false
  PHONE_NUMBER = 'phoneNumber',
  //API_KEY = 'apiKey', // select: false
  //OMNILOCK_USERNAME = 'omnilockUsername', // select: false
  //OMNILOCK_PASSWORD = 'omnilockPassword', // select: false
  HAS_OSACCESS_ACCOUNT = 'hasOSAccessAccount',
  HAS_UPACCESS_KEY_ACCOUNT = 'hasUpkeyAccount',
  HAS_RENTANDPASS_ACCOUNT = 'hasRentandpassAccount',
}

export enum USER_ENTITY_INCLUDE_ENUM {
  ACCESS_PROFILE = 'accessProfile',
  ROLE = 'role',
  ACCESS_SCHEDULER = 'accessScheduler',
  CREATED_ACCESS_POLICIES = 'createdAccessPolicies',
  OWNED_ACCESS_POLICIES = 'ownedAccessPolicies',
  CREATED_ACCESS_CREDENTIALS = 'createdAccessCredentials',
}

@Entity()
export class User {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  lastActivityAt: Date;

  @Column({ type: 'boolean', nullable: false, default: true })
  isActive: boolean;

  /* RELATIONS */

  @ManyToOne(() => Role, role => role.users, {
    nullable: true,
  })
  role: Role;

  @RelationId((user: User) => user.role)
  roleId: number;

  @ManyToOne(() => AccessScheduler, accessScheduler => accessScheduler.users, {
    nullable: true,
  })
  accessScheduler: AccessScheduler;

  @RelationId((user: User) => user.accessScheduler)
  accessSchedulerId: number;

  @ManyToOne(() => AccessProfile, accessProfile => accessProfile.users, {
    nullable: true,
  })
  accessProfile: AccessProfile;

  @RelationId((user: User) => user.accessProfile)
  accessProfileId: number;

  @OneToMany(() => AccessPolicy, accessPolicy => accessPolicy.createdBy)
  createdAccessPolicies: AccessPolicy[];

  @RelationId((user: User) => user.createdAccessPolicies)
  createdAccessPolicyIds: number[];

  @OneToMany(() => AccessPolicy, accessPolicy => accessPolicy.owner)
  ownedAccessPolicies: AccessPolicy[];

  @RelationId((user: User) => user.ownedAccessPolicies)
  ownedAccessPolicyIds: number[];

  @OneToMany(
    () => AccessCredential,
    accessCredential => accessCredential.createdBy,
  )
  createdAccessCredentials: AccessCredential[];

  @RelationId((user: User) => user.createdAccessCredentials)
  createdAccessCredentialIds: number[];

  @OneToMany(() => LockSlotRecord, lockSlotRecord => lockSlotRecord.user)
  lockSlotRecords: LockSlotRecord[];

  @RelationId((user: User) => user.lockSlotRecords)
  lockSlotRecordIds: number[];

  /* PROPERTIES */

  @Column({ type: 'varchar', length: 32, nullable: true })
  extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;

  // The name is auto-generated for guests.
  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string;

  // Email is not required for guests using card accessCredentials.
  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  // Select false to hide the data field.
  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  password: string;

  // Phone number is not required for guests using card accessCredentials.
  @Column({ type: 'varchar', length: 64, nullable: true })
  phoneNumber: string;

  // API key (x-api-key); not related to access credentials.
  @Column({ type: 'varchar', length: 2048, nullable: true, select: false })
  apiKey: string;

  // Omnilock AccessCredentials
  @Column({ type: 'varchar', length: 128, nullable: true, select: false })
  omnilockUsername: string; // The username is the same userId like: user-2 (user with id 2)

  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  omnilockPassword: string;

  // Has OSAccess account.
  @Column({ type: 'boolean', nullable: false, default: false })
  hasOSAccessAccount: boolean;

  // Has UpaccessKey account.
  @Column({ type: 'boolean', nullable: false, default: false })
  hasUpkeyAccount: boolean;

  // Has Rentandpass account.
  @Column({ type: 'boolean', nullable: false, default: false })
  hasRentandpassAccount: boolean;
}
