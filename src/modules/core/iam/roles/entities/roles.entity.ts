import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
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

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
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

  @Column({ type: 'boolean', default: false })
  staffMemberEdit: boolean;

  @Column({ type: 'boolean', default: false })
  staffMemberCreate: boolean;

  @Column({ type: 'boolean', default: false })
  staffMemberDelete: boolean;

  @Column({ type: 'boolean', default: false })
  staffMemberList: boolean;

  // ACCESS_PROFILE

  @Column({ type: 'boolean', default: false })
  accessProfileEdit: boolean;

  @Column({ type: 'boolean', default: false })
  accessProfileCreate: boolean;

  @Column({ type: 'boolean', default: false })
  accessProfileDelete: boolean;

  @Column({ type: 'boolean', default: false })
  accessProfileList: boolean;

  // HOTEL MANAGEMENT

  @Column({ type: 'boolean', default: false })
  hotelManagementEdit: boolean;

  @Column({ type: 'boolean', default: false })
  hotelManagementCreate: boolean;

  @Column({ type: 'boolean', default: false })
  hotelManagementDelete: boolean;

  @Column({ type: 'boolean', default: false })
  hotelManagementList: boolean;

  // OPENING LIST

  @Column({ type: 'boolean', default: false })
  openingList: boolean;
}
