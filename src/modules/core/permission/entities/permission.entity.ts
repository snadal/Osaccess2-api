import { Floor } from 'src/modules/core/floor/entities/floor.entity';
import { Method } from 'src/modules/core/method/entities/method.entity';
import { Space } from 'src/modules/core/space/entities/space.entity';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { User } from 'src/modules/core/user/entities/user.entity';
import { Zone } from 'src/modules/core/zone/entities/zone.entity';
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

@Entity()
export class Permission {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  @OneToMany(() => Method, method => method.permission)
  methods: Method[];

  @ManyToOne(() => User, user => user.createdPermissions, { nullable: false })
  userCreator: User; // Change to CreatedBy

  @RelationId((permission: Permission) => permission.userCreator)
  userCreatorId: number;

  @ManyToOne(() => User, user => user.ownPermissions, { nullable: false })
  userOwner: User; // Change to Owner

  @RelationId((permission: Permission) => permission.userOwner)
  userOwnerId: number;

  @ManyToMany(() => Zone, zone => zone.permissions)
  @JoinTable({
    name: 'join_permission_zone',
    joinColumn: { name: 'permission_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'zone_id', referencedColumnName: 'id' },
  })
  zones: Zone[];

  @ManyToMany(() => Floor, floor => floor.permissions)
  @JoinTable({
    name: 'join_permission_floor',
    joinColumn: { name: 'permission_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'floor_id', referencedColumnName: 'id' },
  })
  floors: Floor[];

  @ManyToMany(() => Space, space => space.permissions)
  @JoinTable({
    name: 'join_permission_space',
    joinColumn: { name: 'permission_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'space_id', referencedColumnName: 'id' },
  })
  spaces: Space[];

  @ManyToMany(() => SubSpace, subSpace => subSpace.permissions)
  @JoinTable({
    name: 'join_permission_sub_space',
    joinColumn: { name: 'permission_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'sub_space_id', referencedColumnName: 'id' },
  })
  subSpaces: SubSpace[];

  /* PROPERTIES */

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

  // Guest check-in.
  @Column({ nullable: true })
  checkIn: Date;

  // Guest check-out.
  @Column({ nullable: true })
  checkOut: Date;

  // If true, the previous permission will be invalidated.
  @Column({ default: false })
  invalidateConflictingReservations?: boolean;
}
