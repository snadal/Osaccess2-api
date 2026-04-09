import { Building } from 'src/modules/core/buildings/entities/building.entity';
import { Floor } from 'src/modules/core/floors/entities/floor.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { SubSpace } from 'src/modules/core/sub-spaces/entities/sub-space.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../extension-settings/entities/extension-settings.entity';

export enum PERMISSION_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  CODE = 'code',
  IS_RESERVED = 'isReserved',
  VALID_FROM = 'validFrom',
  VALID_TO = 'validTo',
  CONFIRMED_AT = 'confirmedAt',
  CHECK_IN_AT = 'checkInAt',
  CHECK_OUT_AT = 'checkOutAt',
  INVALIDATE_CONFLICTING_RESERVATIONS = 'invalidateConflictingReservations',
  METHODS = 'methods',
  METHOD_IDS = 'methodIds',
  CREATED_BY_ID = 'createdById',
  OWNER_ID = 'ownerId',
  BUILDINGS = 'buildings',
  BUILDING_IDS = 'buildingIds',
  FLOORS = 'floors',
  FLOOR_IDS = 'floorIds',
  SPACES = 'spaces',
  SPACE_IDS = 'spaceIds',
  SUB_SPACES = 'subSpaces',
  SUB_SPACE_IDS = 'subSpaceIds',
  TYPE = 'type',
}

export enum PERMISSION_ENTITY_TYPE_ENUM {
  INDIVIDUAL = 'INDIVIDUAL',
  PROFILE_BASED = 'PROFILE_BASED',
}

export enum PERMISSION_ENTITY_INCLUDE_ENUM {
  CREATED_BY = 'createdBy',
  OWNER = 'owner',
  METHODS = 'methods',
  BUILDINGS = 'buildings',
  FLOORS = 'floors',
  SPACES = 'spaces',
  SUB_SPACES = 'subSpaces',
}

@Entity()
export class Permission {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ nullable: true })
  deletedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  @OneToMany(() => Method, method => method.permission)
  methods: Method[];

  @RelationId((permission: Permission) => permission.methods)
  methodIds: number[];

  @ManyToOne(() => User, user => user.createdPermissions, { nullable: false })
  createdBy: User;

  @RelationId((permission: Permission) => permission.createdBy)
  createdById: number;

  @ManyToOne(() => User, user => user.ownedPermissions, { nullable: false })
  owner: User;

  @RelationId((permission: Permission) => permission.owner)
  ownerId: number;

  @ManyToMany(() => Building, building => building.permissions)
  @JoinTable({
    name: 'join_permission_zone',
    joinColumn: { name: 'permission_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'zone_id', referencedColumnName: 'id' },
  })
  buildings: Building[];

  @RelationId((permission: Permission) => permission.buildings)
  buildingIds: number[];

  @ManyToMany(() => Floor, floor => floor.permissions)
  @JoinTable({
    name: 'join_permission_floor',
    joinColumn: { name: 'permission_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'floor_id', referencedColumnName: 'id' },
  })
  floors: Floor[];

  @RelationId((permission: Permission) => permission.floors)
  floorIds: number[];

  @ManyToMany(() => Space, space => space.permissions)
  @JoinTable({
    name: 'join_permission_space',
    joinColumn: { name: 'permission_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'space_id', referencedColumnName: 'id' },
  })
  spaces: Space[];

  @RelationId((permission: Permission) => permission.spaces)
  spaceIds: number[];

  @ManyToMany(() => SubSpace, subSpace => subSpace.permissions)
  @JoinTable({
    name: 'join_permission_sub_space',
    joinColumn: { name: 'permission_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'sub_space_id', referencedColumnName: 'id' },
  })
  subSpaces: SubSpace[];

  @RelationId((permission: Permission) => permission.subSpaces)
  subSpaceIds: number[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  // Permission type: INDIVIDUAL or PROFILE_BASED
  @Column({
    type: 'enum',
    enum: PERMISSION_ENTITY_TYPE_ENUM,
    default: PERMISSION_ENTITY_TYPE_ENUM.INDIVIDUAL,
  })
  type: PERMISSION_ENTITY_TYPE_ENUM;

  // Guest reservation code like Tenant Code + Random Code: DBTA-8D4AC (Tenant Code: DBTA, Random Code: 8D4AC) 4 digits (36^4) long make 1.679.616 combinations.
  @Column({ nullable: true })
  code: string;

  // If true, the permission will be used as a reservation.
  // USE CASE: Guest Reservation, Staff Reservation.
  @Column({ default: false })
  isReserved?: boolean;

  // Key expiration date from.
  @Column({ nullable: true })
  validFrom: Date;

  // Key expiration date to.
  @Column({ nullable: true })
  validTo: Date;

  // Guest confirmation timestamp.
  @Column({ nullable: true })
  confirmedAt: Date;

  // Guest check-in timestamp.
  @Column({ nullable: true })
  checkInAt: Date;

  // Guest check-out timestamp.
  @Column({ nullable: true })
  checkOutAt: Date;

  // If true, the previous permission will be invalidated.
  @Column({ default: false })
  invalidateConflictingReservations?: boolean;
}
