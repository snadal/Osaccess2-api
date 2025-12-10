import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';
import { User } from 'src/modules/core/users/entities/user.entity';

@Entity()
export class Role {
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

  @OneToMany(() => User, user => user.role)
  users: User[];

  @RelationId((role: Role) => role.users)
  userIds: number[];

  /* PROPERTIES */

  @Column({ unique: true })
  name: string;

  /* PERMISSIONS */

  // STAFF MEMBERS

  @Column({ name: 'staffMemberEdit', type: 'boolean', default: false })
  staffMemberEdit: boolean;

  @Column({ name: 'staffMemberCreate', type: 'boolean', default: false })
  staffMemberCreate: boolean;

  @Column({ name: 'staffMemberDelete', type: 'boolean', default: false })
  staffMemberDelete: boolean;

  @Column({ name: 'staffMemberList', type: 'boolean', default: false })
  staffMemberList: boolean;

  // ACCESS GROUP

  @Column({ name: 'accessGroupEdit', type: 'boolean', default: false })
  accessGroupEdit: boolean;

  @Column({ name: 'accessGroupCreate', type: 'boolean', default: false })
  accessGroupCreate: boolean;

  @Column({ name: 'accessGroupDelete', type: 'boolean', default: false })
  accessGroupDelete: boolean;

  @Column({ name: 'accessGroupList', type: 'boolean', default: false })
  accessGroupList: boolean;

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
