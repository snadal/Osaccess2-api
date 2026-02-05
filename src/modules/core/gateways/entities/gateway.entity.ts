import { GatewaySlot } from 'src/modules/core/gateway-slots/entities/gateway-slot.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum GATEWAY_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  GATEWAY_SLOT = 'gatewaySlot',
  EXTERNAL_ID = 'externalId',
  NAME = 'name',
  ALIAS = 'alias',
  MAC_ADDRESS = 'macAddress',
  VERSION = 'version',
}

export enum GATEWAY_ENTITY_INCLUDE_ENUM {
  GATATEWAY_SLOT = 'gatewaySlot',
}

@Entity()
export class Gateway {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ nullable: true })
  deletedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  @OneToOne(() => GatewaySlot, gatewaySlot => gatewaySlot.gateway, {
    nullable: true,
  })
  gatewaySlot: GatewaySlot;

  /* PROPERTIES */

  // OmnilockId.
  @Column({ type: 'bigint', nullable: true })
  externalId: number;

  // Lock factory name.
  @Column({ nullable: true })
  name: string;

  // Associated GatewaySlot name.
  @Column({ nullable: true })
  alias: string;

  @Column({ nullable: true })
  macAddress: string;

  @Column({ nullable: true })
  version: string;
}
