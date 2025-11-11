import { User } from 'src/modules/core/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class ApiKey {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  @ManyToOne(() => User, { nullable: true })
  user: User;

  @RelationId((apiKey: ApiKey) => apiKey.user)
  userId?: number;

  /* PROPERTIES */

  // The API key value (should be unique)
  @Column({ unique: true, nullable: false })
  key: string;

  // Name/description of the API key
  @Column({ nullable: true })
  name: string;

  // Description of the API key
  @Column({ nullable: true })
  description: string;

  // Permissions associated with the API key (stored as JSON)
  @Column({ type: 'json', nullable: true })
  permissions: string[];

  // Last used date
  @Column({ type: 'timestamp', nullable: true })
  lastUsedAt: Date;
}
