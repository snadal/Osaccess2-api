import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum CARD_READER_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  TYPE = 'type',
  NAME = 'name',
  ALIAS = 'alias',
  LOCATION = 'location',
  DESCRIPTION = 'description',
  URL = 'url',
  MAC = 'mac',
  IS_ACR = 'isACR',
  IS_DEFAULT = 'isDefault',
}

export enum CARD_READER_ENTITY_INCLUDE_ENUM {}

@Entity()
export class CardReader {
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

  /* PROPERTIES */

  @Column({ nullable: true })
  type: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  alias: string;

  @Column({ nullable: true })
  location: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  url: string;

  @Column({ nullable: true })
  mac: string;

  @Column({ nullable: false, default: false })
  isACR: boolean;

  @Column({ nullable: false, default: false })
  isDefault: boolean;
}
