import { Key } from 'src/modules/core/keys/entities/key.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

export enum JOB_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  KEY_ID = 'keyId',
  NAME = 'name',
  QUEUE_NAME = 'queueName',
  STATUS = 'status',
  PAYLOAD = 'payload',
}

export enum JOB_ENTITY_INCLUDE_ENUM {
  KEY = 'key',
}

@Entity()
export class Job {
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

  @ManyToOne(() => Key, key => key.jobs)
  key: Key;

  @RelationId((job: Job) => job.key)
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
