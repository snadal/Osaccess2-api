import { LockSlotRecord } from 'src/modules/core/lock-slot-records/entities/lock-slot-record.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
import { Role } from 'src/modules/core/roles/entities/roles.entity';
import { Sheduler } from 'src/modules/core/shedulers/entities/shedulers.entity';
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

// Pasar esto a Extension Settings Entity?
export enum USER_ENTITY_EXTENSION_ENUM {
  STAFF_MANAGEMENT = 'STAFF_MANAGEMENT',
  HOTEL_MANAGEMENT = 'HOTEL_MANAGEMENT',
  OFFICE_MANAGEMENT = 'OFFICE_MANAGEMENT',
}

export enum USER_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  LAST_ACTIVITY_AT = 'lastActivityAt',
  IS_ACTIVE = 'isActive',
  ROLE = 'role',
  ROLE_ID = 'roleId',
  SHEDULER = 'sheduler',
  SHEDULER_ID = 'shedulerId',
  PROFILE_ID = 'profileId',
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
  SHEDULER = 'sheduler',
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

  @ManyToOne(() => Sheduler, sheduler => sheduler.users, {
    nullable: true,
  })
  sheduler: Sheduler;

  @RelationId((user: User) => user.sheduler)
  shedulerId: number;

  @ManyToOne(() => Profile, profile => profile.users, {
    nullable: true,
  })
  @JoinColumn({ name: 'profileId' })
  profile: Profile;

  @RelationId((user: User) => user.profile)
  profileId: number;

  @OneToMany(() => Permission, permission => permission.createdBy)
  createdPermissions: Permission[];

  @OneToMany(() => Permission, permission => permission.owner)
  ownedPermissions: Permission[];

  @OneToMany(() => Method, method => method.createdBy)
  createdMethods: Method[];

  @OneToMany(() => LockSlotRecord, lockSlotRecord => lockSlotRecord.user)
  lockSlotRecords: LockSlotRecord[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: USER_ENTITY_EXTENSION_ENUM;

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
