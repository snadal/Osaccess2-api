import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity()
export class HTTPLog {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  /* PROPERTIES */

  @Column({ type: 'varchar', nullable: true })
  requestId?: string;

  @Column({ type: 'varchar', nullable: true })
  direction?: 'incoming' | 'outgoing';

  @Column({ type: 'varchar', nullable: true })
  source?: string; // Sample: 'web-client', 'mobile-app', 'external-service'

  @Column({ type: 'varchar', nullable: true })
  userId?: string;

  @Column({ type: 'varchar', nullable: true })
  userRole?: string;

  @Column({ type: 'varchar', nullable: true })
  userName?: string;

  @Column({ type: 'varchar', nullable: true })
  userEmail?: string;

  @Column({ type: 'varchar', nullable: true })
  method: string;

  @Column({ type: 'varchar', nullable: true })
  url: string;

  @Column({ type: 'varchar', nullable: true })
  statusCode: number;

  @Column({ type: 'varchar', nullable: true })
  message?: string;

  @Column({ type: 'varchar', nullable: true })
  exception?: string;

  @Column({ type: 'json', nullable: true })
  response?: any;

  @Column({ type: 'json', nullable: true })
  headers?: any;

  @Column({ type: 'json', nullable: true })
  params?: any;

  @Column({ type: 'json', nullable: true })
  query?: any;

  @Column({ type: 'json', nullable: true })
  body?: any;

  @Column({ type: 'varchar', nullable: true })
  ip?: string;

  @Column({ type: 'varchar', nullable: true })
  responseTime?: string;
}
