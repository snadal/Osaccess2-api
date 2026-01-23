import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';

@Entity()
export class HttpLog {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ nullable: true })
  deletedAt?: Date;

  @Column({ nullable: true })
  traceId?: string;

  @Column({ nullable: true })
  userId?: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @RelationId((httpLog: HttpLog) => httpLog.user)
  userIdRelation?: number;

  @Column({ nullable: true })
  apiKeyId?: number;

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
