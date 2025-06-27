import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  RelationId,
  ManyToMany,
} from 'typeorm';
import { Zone } from '../../zone/entities/zone.entity';
import { Space } from '../../space/entities/space.entity';
import { Permission } from '../../permission/entities/permission.entity';
import { Method } from '../../method/entities/method.entity';

@Entity()
export class Floor {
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

  @ManyToOne(() => Zone, zone => zone.floors, { nullable: false })
  zone: Zone;

  @RelationId((floor: Floor) => floor.zone)
  zoneId: number;

  @OneToMany(() => Space, space => space.floor)
  spaces: Space[];

  @ManyToMany(() => Permission, permission => permission.floors)
  permissions: Permission[];

  @ManyToMany(() => Method, method => method.floors)
  methods: Method[];

  // Permisions, Methods.

  /* PROPERTIES */

  @Column()
  name: string; // Custom name for the block. For example, 'First floor'; "Pool area".  If is keyworkd the Frontend will translate it to the correct language.

  @Column({ nullable: true })
  description: string;

  @Column({ generated: 'increment' })
  floorNo: number; // Used for BuildNo and FloorNo on Lock Entity internally. Range from 1 to 255. May start at 100 (for 0 index) to handle negative numbers.
}
