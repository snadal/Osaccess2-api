import { Building } from 'src/modules/core/buildings/entities/building.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum FLOOR_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  BUILDING_ID = 'buildingId',
  SPACES = 'spaces',
  SPACE_IDS = 'spaceIds',
  PERMISSIONS = 'permissions',
  PERMISSION_IDS = 'permissionIds',
  METHODS = 'methods',
  METHOD_IDS = 'methodIds',
  PROFILES = 'profiles',
  PROFILE_IDS = 'profileIds',
  NAME = 'name',
  DESCRIPTION = 'description',
  FLOOR_NO = 'floorNo',
}

export enum FLOOR_ENTITY_INCLUDE_ENUM {
  BUILDING = 'building',
  SPACES = 'spaces',
  PERMISSIONS = 'permissions',
  METHODS = 'methods',
  PROFILES = 'profiles',
}

@Entity()
export class Floor {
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

  @ManyToOne(() => Building, building => building.floors, { nullable: false })
  building: Building;

  @RelationId((floor: Floor) => floor.building)
  buildingId: number;

  @OneToMany(() => Space, space => space.floor)
  spaces: Space[];

  @RelationId((floor: Floor) => floor.spaces)
  spaceIds: number[];

  @ManyToMany(() => Permission, permission => permission.floors)
  permissions: Permission[];

  @RelationId((floor: Floor) => floor.permissions)
  permissionIds: number[];

  @ManyToMany(() => Method, method => method.floors)
  methods: Method[];

  @RelationId((floor: Floor) => floor.methods)
  methodIds: number[];

  @ManyToMany(() => Profile, profile => profile.floors)
  profiles: Profile[];

  @RelationId((floor: Floor) => floor.profiles)
  profileIds: number[];

  // Permisions, Methods.

  /* PROPERTIES */

  @Column()
  name: string; // Custom name for the block. For example, 'First floor'; "Pool area".  If is keyworkd the Frontend will translate it to the correct language.

  @Column({ nullable: true })
  description: string;

  @Column({ generated: 'increment' })
  floorNo: number; // Used for BuildNo and FloorNo on Lock Entity internally. Range from 1 to 255. May start at 100 (for 0 index) to handle negative numbers.
}
