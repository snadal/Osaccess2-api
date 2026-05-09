import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum SPACE_TAG_ENTITY_TYPE_ENUM {}

export enum SPACE_TAG_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  SPACES = 'spaces',
  SPACE_IDS = 'spaceIds',
  NAME = 'name',
}

export enum SPACE_TAG_ENTITY_INCLUDE_ENUM {
  SPACES = 'spaces',
}

@Entity()
export class SpaceTag {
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

  @ManyToMany(() => Space, space => space.spaceTags)
  @JoinTable({
    name: 'join_space_tag_space',
    joinColumn: { name: 'space_tag_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'space_id', referencedColumnName: 'id' },
  })
  spaces: Space[];

  @RelationId((spaceTag: SpaceTag) => spaceTag.spaces)
  spaceIds: number[];

  /* PROPERTIES */

  @Column({ nullable: false })
  name: string;
}
