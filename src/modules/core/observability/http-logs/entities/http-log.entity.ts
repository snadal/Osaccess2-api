import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
} from 'typeorm';

import { User } from '../../../iam/users/entities/user.entity';

export enum HTTP_LOG_DIRECTION_ENUM {
  INBOUND = 'INBOUND',
  OUTBOUND = 'OUTBOUND',
}

export enum HTTP_LOG_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  TRACE_ID = 'traceId',
  USER_ID = 'userId',
  USER = 'user',
  USER_ID_RELATION = 'userIdRelation',
  API_KEY_ID = 'apiKeyId',
  DIRECTION = 'direction',
  ACCESS_CREDENTIAL = 'accessCredential',
  URL = 'url',
  STATUS_CODE = 'statusCode',
  ERROR_MESSAGE = 'errorMessage',
  QUERY_PARAMS = 'queryParams',
  REQUEST_BODY = 'requestBody',
  RESPONSE_BODY = 'responseBody',
  IP_ADDRESS = 'ipAddress',
  USER_AGENT = 'userAgent',
  RESPONSE_TIME = 'responseTime',
}

export enum HTTP_LOG_ENTITY_INCLUDE_ENUM {
  USER = 'user',
}

@Entity()
export class HttpLog {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  /* PROPERTIES */

  @Column({ nullable: true })
  traceId?: string;

  @Column({ nullable: true })
  userId?: number;

  @Column({ nullable: true })
  apiKeyId?: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @RelationId((httpLog: HttpLog) => httpLog.user)
  userIdRelation?: number;

  @Column({ nullable: true })
  direction: HTTP_LOG_DIRECTION_ENUM;

  @Column({ nullable: true })
  method: string;

  @Column({ nullable: true })
  url: string;

  @Column({ nullable: true })
  statusCode: number;

  @Column({ type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ type: 'text', nullable: true })
  queryParams?: string;

  @Column({ type: 'text', nullable: true })
  requestBody?: string;

  @Column({ type: 'text', nullable: true })
  responseBody?: string;

  @Column({ nullable: true })
  ipAddress?: string;

  @Column({ nullable: true })
  userAgent?: string;

  @Column({ nullable: true })
  responseTime: number;
}
