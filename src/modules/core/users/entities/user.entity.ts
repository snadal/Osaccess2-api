import {
  USER_ENTITY_EXTENSION_ENUM,
  USER_ENTITY_ROLE_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { Method } from 'src/modules/core/method/entities/method.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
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

  @Column({ nullable: false, default: true })
  isActive: boolean;

  /* RELATIONS */

  @OneToMany(() => Permission, permission => permission.userCreator)
  createdPermissions: Permission[];

  @OneToMany(() => Permission, permission => permission.userOwner)
  ownPermissions: Permission[];

  @OneToMany(() => Method, method => method.userCreator)
  createdMethods: Method[];

  /* PROPERTIES */

  @Column({ default: USER_ENTITY_EXTENSION_ENUM.STAFF_MANAGEMENT })
  extension: USER_ENTITY_EXTENSION_ENUM;

  @Column({ default: USER_ENTITY_ROLE_ENUM.GUEST })
  role: USER_ENTITY_ROLE_ENUM;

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

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date;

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
