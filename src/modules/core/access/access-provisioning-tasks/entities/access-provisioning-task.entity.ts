import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum ACCESS_PROVISIONING_TASK_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  ACCESS_KEY_ID = 'accessKeyId',
  NAME = 'name',
  QUEUE_NAME = 'queueName',
  STATUS = 'status',
  PAYLOAD = 'payload',
}

export enum ACCESS_PROVISIONING_TASK_ENTITY_INCLUDE_ENUM {
  ACCESS_KEY = 'accessKey',
}

@Entity()
export class AccessProvisioningTask {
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

  @ManyToOne(() => AccessKey, key => key.accessProvisioningTasks)
  key: AccessKey;

  @RelationId(
    (accessProvisioningTask: AccessProvisioningTask) =>
      accessProvisioningTask.key,
  )
  keyId: number;

  /* PROPERTIES */

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  queueName: string;

  @Column({ nullable: true })
  status: string;

  @Column({ type: 'json', nullable: true })
  payload: object;
}
