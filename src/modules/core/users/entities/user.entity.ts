import { LockSlotRecord } from 'src/modules/core/lock-slot-records/entities/lock-slot-record.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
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
  PROFILE = 'profile',
  PROFILE_ID = 'profileId',
  CREATED_PERMISSIONS = 'createdPermissions',
  CREATED_PERMISSION_IDS = 'createdPermissionIds',
  OWNED_PERMISSIONS = 'ownedPermissions',
  OWNED_PERMISSION_IDS = 'ownedPermissionIds',
  CREATED_METHODS = 'createdMethods',
  CREATED_METHOD_IDS = 'createdMethodIds',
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
  HAS_UPKEY_ACCOUNT = 'hasUpkeyAccount',
  HAS_RENTANDPASS_ACCOUNT = 'hasRentandpassAccount',
}

export enum USER_ENTITY_INCLUDE_ENUM {
  PROFILE = 'profile',
  ROLE = 'role',
  SCHEDULER = 'scheduler',
  CREATED_PERMISSIONS = 'createdPermissions',
  OWNED_PERMISSIONS = 'ownedPermissions',
  CREATED_METHODS = 'createdMethods',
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

  @ManyToOne(() => Profile, profile => profile.users, {
    nullable: true,
  })
  @JoinColumn({ name: 'profileId' })
  profile: Profile;

  @RelationId((user: User) => user.profile)
  profileId: number;

  @OneToMany(() => Permission, permission => permission.createdBy)
  createdPermissions: Permission[];

  @RelationId((user: User) => user.createdPermissions)
  createdPermissionIds: number[];

  @OneToMany(() => Permission, permission => permission.owner)
  ownedPermissions: Permission[];

  @RelationId((user: User) => user.ownedPermissions)
  ownedPermissionIds: number[];

  @OneToMany(() => Method, method => method.createdBy)
  createdMethods: Method[];

  @RelationId((user: User) => user.createdMethods)
  createdMethodIds: number[];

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

  // Email is not required for guests using card methods.
  @Column({ nullable: true })
  email: string;

  // Select false to hide the data field.
  @Column({ nullable: true, select: false })
  password: string;

  // Phone number is not required for guests using card methods.
  @Column({ nullable: true })
  phoneNumber: string;

  // API Key
  @Column({ nullable: true, select: false })
  apiKey: string;

  // Omnilock Credentials
  @Column({ nullable: true, select: false })
  omnilockUsername: string; // The username is the same userId like: user-2 (user with id 2)

  @Column({ nullable: true, select: false })
  omnilockPassword: string;

  // Has OSAccess account.
  @Column({ nullable: false, default: false })
  hasOSAccessAccount: boolean;

  // Has Upkey account.
  @Column({ nullable: false, default: false })
  hasUpkeyAccount: boolean;

  // Has Rentandpass account.
  @Column({ nullable: false, default: false })
  hasRentandpassAccount: boolean;
}
