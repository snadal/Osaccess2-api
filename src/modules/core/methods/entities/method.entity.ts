import { Building } from 'src/modules/core/buildings/entities/building.entity';
import { Floor } from 'src/modules/core/floors/entities/floor.entity';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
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

export enum METHOD_ENTITY_TYPE_ENUM {
  KEYCARD_DATA_ON_CARD = 'KEYCARD_DATA_ON_CARD',
  KEYCARD_DATA_ON_LOCK = 'KEYCARD_DATA_ON_LOCK',
  MOBILE_KEY = 'MOBILE_KEY',
  PIN_CODE = 'PIN_CODE',
}

export enum METHOD_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  IS_ACTIVE = 'isActive',
  EXTENSION = 'extension',
  PERMISSION_ID = 'permissionId',
  CREATED_BY_ID = 'createdById',
  BUILDINGS = 'buildings',
  BUILDING_IDS = 'buildingIds',
  FLOORS = 'floors',
  FLOOR_IDS = 'floorIds',
  SPACES = 'spaces',
  SPACE_IDS = 'spaceIds',
  SUB_SPACES = 'subSpaces',
  SUB_SPACE_IDS = 'subSpaceIds',
  KEYS = 'keys',
  KEY_IDS = 'keyIds',
  TYPE = 'type',
  VALID_FROM = 'startAt',
  VALID_TO = 'endAt',
}

export enum METHOD_ENTITY_INCLUDE_ENUM {
  CREATED_BY = 'createdBy',
  PERMISSION = 'permission',
  BUILDINGS = 'buildings',
  FLOORS = 'floors',
  SPACES = 'spaces',
  SUB_SPACES = 'subSpaces',
  KEYS = 'keys',
}

@Entity()
export class Method {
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

  @ManyToOne(() => Permission, permission => permission.methods, {
    nullable: false,
  })
  permission: Permission;

  @RelationId((method: Method) => method.permission)
  permissionId: number;

  @ManyToOne(() => User, user => user.createdMethods, { nullable: false })
  createdBy: User;

  @RelationId((method: Method) => method.createdBy)
  createdById: number;

  @ManyToMany(() => Building, building => building.methods)
  @JoinTable({
    name: 'join_method_zone',
    joinColumn: { name: 'method_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'zone_id', referencedColumnName: 'id' },
  })
  buildings: Building[];

  @RelationId((method: Method) => method.buildings)
  buildingIds: number[];

  @ManyToMany(() => Floor, floor => floor.methods)
  @JoinTable({
    name: 'join_method_floor',
    joinColumn: { name: 'method_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'floor_id', referencedColumnName: 'id' },
  })
  floors: Floor[];

  @RelationId((method: Method) => method.floors)
  floorIds: number[];

  @ManyToMany(() => Space, space => space.methods)
  @JoinTable({
    name: 'join_method_space',
    joinColumn: { name: 'method_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'space_id', referencedColumnName: 'id' },
  })
  spaces: Space[];

  @RelationId((method: Method) => method.spaces)
  spaceIds: number[];

  @ManyToMany(() => SubSpace, subSpace => subSpace.methods)
  @JoinTable({
    name: 'join_method_sub_space',
    joinColumn: { name: 'method_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'sub_space_id', referencedColumnName: 'id' },
  })
  subSpaces: SubSpace[];

  @RelationId((method: Method) => method.subSpaces)
  subSpaceIds: number[];

  @OneToMany(() => Key, key => key.method)
  keys: Key[];

  @RelationId((method: Method) => method.keys)
  keyIds: number[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  @Column()
  type: METHOD_ENTITY_TYPE_ENUM;

  // Method expiration date from.
  @Column()
  validFrom: Date;

  // Method expiration date to.
  @Column()
  validTo: Date;

  // If true, the previous method will be invalidated.
  @Column({ nullable: false, default: false })
  invalidatePreviousMethods?: boolean;

  // In type Card, this is CardOSAccess JSON.
  @Column({ nullable: true })
  keyResult?: string;

  // It has sent all the keys to the external system successfully.
  // In type Card, this is true when the card has been recorded successfully.
  @Column({ nullable: false, default: false })
  isSuccess: boolean;
}
