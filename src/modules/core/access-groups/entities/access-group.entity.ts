import { USER_ENTITY_EXTENSION_ENUM } from 'src/lib/constants/entity-enum.constant';
import { User } from 'src/modules/core/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

import { Floor } from '../../floors/entities/floor.entity';
import { Space } from '../../spaces/entities/space.entity';
import { SubSpace } from '../../sub-spaces/entities/sub-space.entity';
import { Zone } from '../../zones/entities/zone.entity';

@Entity()
export class AccessGroup {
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

  @OneToMany(() => User, user => user.accessGroup)
  users: User[];

  @RelationId((accessGroup: AccessGroup) => accessGroup.users)
  userIds: number[];

  @ManyToMany(() => Zone, zone => zone.accessGroups)
  @JoinTable({
    name: 'join_access_group_zone',
    joinColumn: { name: 'access_group_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'zone_id', referencedColumnName: 'id' },
  })
  zones: Zone[];

  @RelationId((accessGroup: AccessGroup) => accessGroup.zones)
  zoneIds: number[];

  @ManyToMany(() => Floor, floor => floor.accessGroups)
  @JoinTable({
    name: 'join_access_group_floor',
    joinColumn: { name: 'access_group_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'floor_id', referencedColumnName: 'id' },
  })
  floors: Floor[];

  @RelationId((accessGroup: AccessGroup) => accessGroup.floors)
  floorIds: number[];

  @ManyToMany(() => Space, space => space.accessGroups)
  @JoinTable({
    name: 'join_access_group_space',
    joinColumn: { name: 'access_group_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'space_id', referencedColumnName: 'id' },
  })
  spaces: Space[];

  @RelationId((accessGroup: AccessGroup) => accessGroup.spaces)
  spaceIds: number[];

  @ManyToMany(() => SubSpace, subSpace => subSpace.accessGroups)
  @JoinTable({
    name: 'join_access_group_sub_space',
    joinColumn: { name: 'access_group_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'sub_space_id', referencedColumnName: 'id' },
  })
  subSpaces: SubSpace[];

  @RelationId((accessGroup: AccessGroup) => accessGroup.subSpaces)
  subSpaceIds: number[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: USER_ENTITY_EXTENSION_ENUM;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  validFrom: Date;

  @Column({ nullable: true })
  validTo: Date;
}
