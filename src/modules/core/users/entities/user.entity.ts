import { USER_ENTITY_EXTENSION_ENUM } from 'src/lib/constants/entity-enum.constant';
import { LockSlotRecord } from 'src/modules/core/lock-slot-records/entities/lock-slot-record.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
import { Role } from 'src/modules/core/roles/entities/roles.entity';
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
  @Column({ nullable: true })
  apiKey: string;

  // Omnilock Credentials
  @Column({ nullable: true })
  omnilockUsername: string; // The username is the same userId like: user-2 (user with id 2)

  @Column({ nullable: true })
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
