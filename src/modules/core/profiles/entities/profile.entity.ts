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

@Entity({ name: 'profile' })
export class Profile {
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

  @OneToMany(() => User, user => user.profile)
  users: User[];

  @RelationId((profile: Profile) => profile.users)
  userIds: number[];

  @ManyToMany(() => Zone, zone => zone.profiles)
  @JoinTable({
    name: 'join_profile_zone',
    joinColumn: { name: 'profile_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'zone_id', referencedColumnName: 'id' },
  })
  zones: Zone[];

  @RelationId((profile: Profile) => profile.zones)
  zoneIds: number[];

  @ManyToMany(() => Floor, floor => floor.profiles)
  @JoinTable({
    name: 'join_profile_floor',
    joinColumn: { name: 'profile_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'floor_id', referencedColumnName: 'id' },
  })
  floors: Floor[];

  @RelationId((profile: Profile) => profile.floors)
  floorIds: number[];

  @ManyToMany(() => Space, space => space.profiles)
  @JoinTable({
    name: 'join_profile_space',
    joinColumn: { name: 'profile_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'space_id', referencedColumnName: 'id' },
  })
  spaces: Space[];

  @RelationId((profile: Profile) => profile.spaces)
  spaceIds: number[];

  @ManyToMany(() => SubSpace, subSpace => subSpace.profiles)
  @JoinTable({
    name: 'join_profile_sub_space',
    joinColumn: { name: 'profile_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'sub_space_id', referencedColumnName: 'id' },
  })
  subSpaces: SubSpace[];

  @RelationId((profile: Profile) => profile.subSpaces)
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
