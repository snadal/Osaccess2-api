import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/*
  In future can download the email template from the server and store it in the database.
  Calling PUT /email-templates/{version} will update the email template in the database.
  GET /email-templates/latest or GET /email-templates/{version} from OSAdmin.
*/

@Entity()
export class EmailTemplate {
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

  /* PROPERTIES */

  @Column({ nullable: false, unique: true })
  reference: string;

  @Column({ nullable: false, default: true })
  isDefault: boolean;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: true })
  desripction: string;

  @Column({ nullable: false })
  subject: string;

  @Column({ nullable: false })
  body: string;

  @Column({ nullable: false })
  version: string;
}
