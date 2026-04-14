import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Role {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ nullable: true })
  deletedAt: Date;

  @Column({ nullable: false, default: true })
  isActive: boolean;

  /* RELATIONS */

  @OneToMany(() => User, user => user.role)
  users: User[];

  @RelationId((role: Role) => role.users)
  userIds: number[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  @Column({ nullable: true })
  name: string;

  /* ACCESS_POLICIES */

  // STAFF MEMBERS

  @Column({ name: 'staffMemberEdit', type: 'boolean', default: false })
  staffMemberEdit: boolean;

  @Column({ name: 'staffMemberCreate', type: 'boolean', default: false })
  staffMemberCreate: boolean;

  @Column({ name: 'staffMemberDelete', type: 'boolean', default: false })
  staffMemberDelete: boolean;

  @Column({ name: 'staffMemberList', type: 'boolean', default: false })
  staffMemberList: boolean;

  // ACCESS_PROFILE

  @Column({ name: 'access-profileEdit', type: 'boolean', default: false })
  accessProfileEdit: boolean;

  @Column({ name: 'access-profileCreate', type: 'boolean', default: false })
  accessProfileCreate: boolean;

  @Column({ name: 'access-profileDelete', type: 'boolean', default: false })
  accessProfileDelete: boolean;

  @Column({ name: 'access-profileList', type: 'boolean', default: false })
  accessProfileList: boolean;

  // HOTEL MANAGEMENT

  @Column({ name: 'hotelManagementEdit', type: 'boolean', default: false })
  hotelManagementEdit: boolean;

  @Column({ name: 'hotelManagementCreate', type: 'boolean', default: false })
  hotelManagementCreate: boolean;

  @Column({ name: 'hotelManagementDelete', type: 'boolean', default: false })
  hotelManagementDelete: boolean;

  @Column({ name: 'hotelManagementList', type: 'boolean', default: false })
  hotelManagementList: boolean;

  // OPENING LIST

  @Column({ name: 'openingList', type: 'boolean', default: false })
  openingList: boolean;
}
