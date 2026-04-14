import { AccessCredential } from 'src/modules/core/access-credentials/entities/access-credential.entity';
import { AccessPolicy } from 'src/modules/core/access-policies/entities/access-policy.entity';
import { AccessProfile } from 'src/modules/core/access-profiles/entities/access-profile.entity';
import { LockSlotRecord } from 'src/modules/core/lock-slot-records/entities/lock-slot-record.entity';
import { Role } from 'src/modules/core/roles/entities/roles.entity';
import { Scheduler } from 'src/modules/core/schedulers/entities/schedulers.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../extension-settings/entities/extension-settings.entity';

export enum USER_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  LAST_ACTIVITY_AT = 'lastActivityAt',
  IS_ACTIVE = 'isActive',
  ROLE = 'role',
  ROLE_ID = 'roleId',
  SCHEDULER = 'scheduler',
  SCHEDULER_ID = 'schedulerId',
  ACCESS_PROFILE = 'access-profile',
  ACCESS_PROFILE_ID = 'access-profileId',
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
  //API_ACCESS_KEY = 'apiAccessKey', // select: false
  //OMNILOCK_USERNAME = 'omnilockUsername', // select: false
  //OMNILOCK_PASSWORD = 'omnilockPassword', // select: false
  HAS_OSACCESS_ACCOUNT = 'hasOSAccessAccount',
  HAS_UPACCESS_KEY_ACCOUNT = 'hasUpaccess-keyAccount',
  HAS_RENTANDPASS_ACCOUNT = 'hasRentandpassAccount',
}

export enum USER_ENTITY_INCLUDE_ENUM {
  ACCESS_PROFILE = 'access-profile',
  ROLE = 'role',
  SCHEDULER = 'scheduler',
  CREATED_ACCESS_POLICIES = 'createdAccessPolicies',
  OWNED_ACCESS_POLICIES = 'ownedAccessPolicies',
  CREATED_ACCESS_CREDENTIALS = 'createdAccessCredentials',
}

@Entity()
export class User {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ nullable: true })
  deletedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastActivityAt: Date;

  @Column({ nullable: false, default: true })
  isActive: boolean;

  /* RELATIONS */

  @ManyToOne(() => Role, role => role.users, {
    nullable: true,
  })
  role: Role;

  @RelationId((user: User) => user.role)
  roleId: number;

  @ManyToOne(() => Scheduler, scheduler => scheduler.users, {
    nullable: true,
  })
  @JoinColumn({ name: 'shedulerId' })
  scheduler: Scheduler;

  @RelationId((user: User) => user.scheduler)
  schedulerId: number;

  @ManyToOne(() => AccessProfile, accessProfile => accessProfile.users, {
    nullable: true,
  })
  @JoinColumn({ name: 'access-profileId' })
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

  @Column({ nullable: true })
  extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  // The name is auto-generated for guests.
  @Column({ nullable: true })
  name: string;

  // Email is not required for guests using card accessCredentials.
  @Column({ nullable: true })
  email: string;

  // Select false to hide the data field.
  @Column({ nullable: true, select: false })
  password: string;

  // Phone number is not required for guests using card accessCredentials.
  @Column({ nullable: true })
  phoneNumber: string;

  // API AccessKey
  @Column({ nullable: true, select: false })
  apiAccessKey: string;

  // Omnilock AccessCredentials
  @Column({ nullable: true, select: false })
  omnilockUsername: string; // The username is the same userId like: user-2 (user with id 2)

  @Column({ nullable: true, select: false })
  omnilockPassword: string;

  // Has OSAccess account.
  @Column({ nullable: false, default: false })
  hasOSAccessAccount: boolean;

  // Has UpaccessKey account.
  @Column({ nullable: false, default: false })
  hasUpkeyAccount: boolean;

  // Has Rentandpass account.
  @Column({ nullable: false, default: false })
  hasRentandpassAccount: boolean;
}
