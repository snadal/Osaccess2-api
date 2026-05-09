import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum SPACE_GROUP_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  NAME = 'name',
  SPACES = 'spaces',
  SPACE_IDS = 'spaceIds',
}

export enum SPACE_GROUP_ENTITY_INCLUDE_ENUM {
  SPACES = 'spaces',
}

@Entity()
export class SpaceGroup {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  @ManyToMany(() => Space, space => space.spaceGroups)
  spaces: Space[];

  @RelationId((spaceGroup: SpaceGroup) => spaceGroup.spaces)
  spaceIds: number[];

  /* PROPERTIES */

  @Column({ nullable: false })
  name: string;
}
