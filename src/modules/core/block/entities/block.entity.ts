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

  // LockActivity

  /* PROPERTIES */

  @Column({ nullable: false, default: COMMON_ENTITY_STATUS_ENUM.ACTIVE })
  @IsEnum(COMMON_ENTITY_STATUS_ENUM)
  status: COMMON_ENTITY_STATUS_ENUM;  // Cambiar Status por isActive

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

/*
  EXAMPLES:
  Front:
  - Floor
    Index: P1           // UI domain index.
    Name: First floor   // UI domain name.
    blockNo: 101          // 100 + 1 = 101 // 100 is the origin.  // Always blockNo is corresponding to the index in floors.

  - Floor
    Index: P2
    Name: Second floor
    blockNo: 102          // 100 + 2 = 102 // 100 is the origin.

  - Floor
    Index: BP
    Name: Basement
    blockNo: 100          // 100 + 0 = 100 // 100 is the origin.

  - Floor
    Index: S3
    Name: Sotano 3
    blockNo: 97         // 100 - 3  = 97 // 100 is the origin.

    IDEA 2.
    Other option, is manage index as defined array of options in dropdown with unique values selected ["-1", "0", "1", "2"]
    And name auto fill based in language from UI, so in db do not needed. Or deleted.
    And description for custom block name. Eg. index: 1, name: first floor (autofill), description: Hall - Reception.
    blockNo is calculed from index. 

  - Zone
    Index: 1            // Incremental id for each zone.
    Name: Pool area
    blockNo: 1          // 1  // 0 is the origin. // If zone are deleted the blockNo will be reused to null. if active the blockNo will be reused to the next available number.
*/
