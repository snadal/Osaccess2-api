import {
  ADMIN_RIGHTS,
  GUEST_RIGHTS,
  OPERATOR_RIGHTS,
  ROOT_RIGHTS,
} from 'src/lib/constants/roles.constants';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

import type { CreateRoleDto } from '../use-cases/create-role/create-role.dto';

export const ROLE_NAMES = {
  ROOT: 'Root',
  ADMIN: 'Admin',
  OPERATOR: 'Operator',
  GUEST: 'Guest',
} as const;

const DEFAULT_ROLE_EXTENSION = SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF;

export const DEFAULT_ROLES_DEFINITIONS: CreateRoleDto[] = [
  {
    name: ROLE_NAMES.ROOT,
    extension: DEFAULT_ROLE_EXTENSION,
    rights: ROOT_RIGHTS,
  },
  {
    name: ROLE_NAMES.ADMIN,
    extension: DEFAULT_ROLE_EXTENSION,
    rights: ADMIN_RIGHTS,
  },
  {
    name: ROLE_NAMES.OPERATOR,
    extension: DEFAULT_ROLE_EXTENSION,
    rights: OPERATOR_RIGHTS,
  },
  {
    name: ROLE_NAMES.GUEST,
    extension: DEFAULT_ROLE_EXTENSION,
    rights: GUEST_RIGHTS,
  },
];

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

  @Column({ type: 'boolean', nullable: false, default: true })
  isActive: boolean;

  /* RELATIONS */

  @OneToMany(() => User, user => user.role)
  users: User[];

  @RelationId((role: Role) => role.users)
  userIds: number[];

  /* PROPERTIES */

  @Column({ type: 'varchar', length: 32, nullable: true })
  extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string;

  @Column({ type: 'jsonb', nullable: false, default: () => "'[]'" })
  rights: string[];
}
