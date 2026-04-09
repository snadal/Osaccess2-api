import { Floor } from 'src/modules/core/floors/entities/floor.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum BUILDING_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  FLOORS = 'floors',
  FLOOR_IDS = 'floorIds',
  PERMISSIONS = 'permissions',
  PERMISSION_IDS = 'permissionIds',
  METHODS = 'methods',
  METHOD_IDS = 'methodIds',
  PROFILES = 'profiles',
  PROFILE_IDS = 'profileIds',
  NAME = 'name',
  DESCRIPTION = 'description',
  BUILD_NO = 'buildNo',
}

export enum BUILDING_ENTITY_INCLUDE_ENUM {
  FLOORS = 'floors',
  PERMISSIONS = 'permissions',
  METHODS = 'methods',
  PROFILES = 'profiles',
}

@Entity()
export class Building {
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

  @OneToMany(() => Floor, floor => floor.building)
  floors: Floor[];

  @RelationId((building: Building) => building.floors)
  floorIds: number[];

  @ManyToMany(() => Permission, permission => permission.buildings)
  permissions: Permission[];

  @RelationId((building: Building) => building.permissions)
  permissionIds: number[];

  @ManyToMany(() => Method, method => method.buildings)
  methods: Method[];

  @RelationId((building: Building) => building.methods)
  methodIds: number[];

  @ManyToMany(() => Profile, profile => profile.buildings)
  profiles: Profile[];

  @RelationId((building: Building) => building.profiles)
  profileIds: number[];

  // Permisions, Methods.

  /* PROPERTIES */

  @Column()
  name: string; // Custom name for the block. For example, 'First floor'; "Pool area".  If is keyworkd the Frontend will translate it to the correct language.

  @Column({ nullable: true })
  description: string;

  @Column({ generated: 'increment' })
  buildNo: number; // Used for BuildNo and FloorNo on Lock Entity internally. Range from 1 to 255. May start at 100 (for 0 index) to handle negative numbers.
}
