import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Floor } from 'src/modules/core/floor/entities/floor.entity';
import { Key } from 'src/modules/core/key/entities/key.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { Space } from 'src/modules/core/space/entities/space.entity';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { User } from 'src/modules/core/users/entities/user.entity';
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
export class Method {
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

  @ManyToOne(() => Permission, permission => permission.methods, {
    nullable: false,
  })
  permission: Permission;

  @ManyToOne(() => User, user => user.createdMethods, { nullable: false })
  userCreator: User; // Change to CreatedBy

  @RelationId((method: Method) => method.userCreator)
  userCreatorId: number;

  @ManyToMany(() => Zone, zone => zone.methods)
  @JoinTable({
    name: 'join_method_zone',
    joinColumn: { name: 'method_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'zone_id', referencedColumnName: 'id' },
  })
  zones: Zone[];

  @ManyToMany(() => Floor, floor => floor.methods)
  @JoinTable({
    name: 'join_method_floor',
    joinColumn: { name: 'method_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'floor_id', referencedColumnName: 'id' },
  })
  floors: Floor[];

  @ManyToMany(() => Space, space => space.methods)
  @JoinTable({
    name: 'join_method_space',
    joinColumn: { name: 'method_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'space_id', referencedColumnName: 'id' },
  })
  spaces: Space[];

  @ManyToMany(() => SubSpace, subSpace => subSpace.methods)
  @JoinTable({
    name: 'join_method_sub_space',
    joinColumn: { name: 'method_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'sub_space_id', referencedColumnName: 'id' },
  })
  subSpaces: SubSpace[];

  @OneToMany(() => Key, key => key.method)
  keys: Key[];

  /* PROPERTIES */

  @Column()
  type: METHOD_ENTITY_TYPE_ENUM;

  // Method expiration date from.
  @Column()
  validFrom: Date;

  // Method expiration date to.
  @Column()
  validTo: Date;

  // If true, the previous method will be invalidated.
  @Column({ nullable: true })
  invalidatePreviousMethods?: boolean;

  // Method value. If type Card, this is the card UID. If type Passcode, this is the passcode. Etc.
  @Column({ nullable: true })
  value?: number;

  // In type Card, this is CardOSAccess JSON.
  @Column({ nullable: true })
  keyResult?: string;

  // It has sent all the keys to the external system successfully.
  // In type Card, this is true when the card has been recorded successfully.
  @Column({ default: false })
  isSuccess: boolean;
}
