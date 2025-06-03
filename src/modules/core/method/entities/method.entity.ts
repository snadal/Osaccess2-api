import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  JoinTable,
  OneToMany,
  RelationId,
} from 'typeorm';
import { Permission } from '../../permission/entities/permission.entity';
import { User } from '../../user/entities/user.entity';
import { SubSpace } from '../../sub-space/entities/sub-space.entity';
import { Space } from '../../space/entities/space.entity';
import { Key } from '../../key/entities/key.entity';
import { Block } from '../../block/entities/block.entity';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';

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

  @ManyToMany(() => Block, block => block.methods)
  @JoinTable({
    name: 'join_method_block',
    joinColumn: { name: 'method_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'block_id', referencedColumnName: 'id' },
  })
  blocks: Block[];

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
}
