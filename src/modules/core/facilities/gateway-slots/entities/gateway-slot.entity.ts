import { Gateway } from 'src/modules/core/facilities/gateways/entities/gateway.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum GATEWAY_SLOT_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  GATEWAY = 'gateway',
  GATEWAY_ID = 'gatewayId',
  NAME = 'name',
  DESCRIPTION = 'description',
}

export enum GATEWAY_SLOT_ENTITY_INCLUDE_ENUM {
  GATATEWAY = 'gateway',
}

@Entity()
export class GatewaySlot {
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

  @OneToOne(() => Gateway, gateway => gateway.gatewaySlot, {
    nullable: true,
  })
  @JoinColumn()
  gateway: Gateway;

  @RelationId((gatewaySlot: GatewaySlot) => gatewaySlot.gateway)
  gatewayId: number;

  /* PROPERTIES */

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;
}
