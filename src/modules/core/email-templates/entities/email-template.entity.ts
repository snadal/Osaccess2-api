import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/*
  In future can download the email template from the server and store it in the database.
  Calling PUT /email-templates/{id}/{version} will update the email template in the database.
  GET /email-templates/origin or GET /email-templates/{id}/origin from OSAdmin.

  En Front, el lenguaje se selecciona por dentro del template.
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

  @Column({ nullable: true })
  deletedAt: Date;

  @Column({ default: true })
  isActive: boolean;

  /* RELATIONS */

  /* PROPERTIES */

  @Column({ default: false })
  isCustom: boolean; // Es una plantilla personalizada

  @Column({ nullable: true })
  reference: string; // ID unico

  @Column({ nullable: true })
  category: string; // Proposito: Ekey - Passcode

  @Column({ nullable: true })
  userType: string; // Extension : Staff - Hotel Guess

  @Column({ nullable: true })
  language: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  subject: string;

  @Column({ nullable: true })
  body: string;

  @Column({ nullable: true })
  version: string;

  @Column({ default: true })
  isDefault: boolean; // Pasa a ser autoselecion por defecto.
}
