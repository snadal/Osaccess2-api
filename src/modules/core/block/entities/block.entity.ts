import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToMany,
} from 'typeorm';
import { Space } from '../../space/entities/space.entity';
import { IsEnum } from 'class-validator';
import {
  BLOCK_ENTITY_TYPE_ENUM,
  COMMON_ENTITY_STATUS_ENUM,
} from 'src/lib/constants/enum.constant';
import { Permission } from '../../permission/entities/permission.entity';
import { Method } from '../../method/entities/method.entity';

@Entity()
export class Block {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  /* RELATIONS */

  @OneToMany(() => Space, space => space.zone)
  zoneSpaces: Space[];

  @OneToMany(() => Space, space => space.floor)
  floorSpaces: Space[];

  @ManyToMany(() => Permission, permission => permission.blocks)
  permissions: Permission[];

  @ManyToMany(() => Method, method => method.blocks)
  methods: Method[];

  // Key

  // Access

  /* PROPERTIES */

  @Column({ nullable: false, default: COMMON_ENTITY_STATUS_ENUM.ACTIVE })
  @IsEnum(COMMON_ENTITY_STATUS_ENUM)
  status: COMMON_ENTITY_STATUS_ENUM;

  @Column({ nullable: false })
  @IsEnum(BLOCK_ENTITY_TYPE_ENUM)
  type: BLOCK_ENTITY_TYPE_ENUM;

  @Column({ nullable: false })
  index: number; // Abbreviation for a human-readable id number filter. GET /blocks/{type}/{index}. For example, GET /blocks/floor/1. Starts from 1 for each type.

  @Column({ nullable: false })
  name: string; // Custom name for the block. For example, 'First floor'; "Pool area".  If is keyworkd the Frontend will translate it to the correct language.

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  blockNo: number; // Used for BuildNo and FloorNo on Lock Entity internally. Range from 1 to 255. May start at 100 (for 0 index) to handle negative numbers.
}
