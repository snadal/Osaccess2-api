import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'system_permissions' })
export class SystemPermission {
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

  // Add relations here if needed (e.g., to User, Role, etc.)

  /* PROPERTIES */

  @Column({ unique: true })
  role: string;

  // Permissions matrix - each permission is a column
  @Column({ name: 'users.list', type: 'boolean', default: false })
  usersList: boolean;

  @Column({ name: 'users.create', type: 'boolean', default: false })
  usersCreate: boolean;

  @Column({ name: 'users.update', type: 'boolean', default: false })
  usersUpdate: boolean;

  @Column({ name: 'users.delete', type: 'boolean', default: false })
  usersDelete: boolean;

  @Column({ name: 'floor.list', type: 'boolean', default: false })
  floorList: boolean;

  @Column({ name: 'floor.create', type: 'boolean', default: false })
  floorCreate: boolean;

  @Column({ name: 'floor.update', type: 'boolean', default: false })
  floorUpdate: boolean;

  @Column({ name: 'floor.delete', type: 'boolean', default: false })
  floorDelete: boolean;

  @Column({ name: 'system-permissions.list', type: 'boolean', default: false })
  systemPermissionsList: boolean;

  @Column({
    name: 'system-permissions.create',
    type: 'boolean',
    default: false,
  })
  systemPermissionsCreate: boolean;

  @Column({
    name: 'system-permissions.update',
    type: 'boolean',
    default: false,
  })
  systemPermissionsUpdate: boolean;

  @Column({
    name: 'system-permissions.delete',
    type: 'boolean',
    default: false,
  })
  systemPermissionsDelete: boolean;

  // Add more permissions as needed
}
