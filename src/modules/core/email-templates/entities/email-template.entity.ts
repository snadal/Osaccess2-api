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

/** enum extensiones
 * SYSTEM - NO TIENE POR AHORA
 * STAFF - Empleado
 * HOTEL - Huesped
 */

/** enum de actipn
 * SEND PIN CODES = passcodes
 * SEND MOBILE KEYS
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

  @Column({ default: true })
  tebody: string;

  /* RELATIONS */

  /* PROPERTIES */

  @Column({ default: true })
  isDefault: boolean; // true if it comes from osadmin

  //======================================================

  @Column({ nullable: true })
  reference: string; // ID unico

  @Column({ nullable: true })
  extension: string; // Extension : Staff - Hotel Guess

  @Column({ nullable: true })
  action: string; // Proposito: Ekey - Passcode

  @Column({ nullable: true })
  language: string;

  @Column({ nullable: true })
  version: string;

  @Column({ nullable: true })
  subject: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  body: string;
}
