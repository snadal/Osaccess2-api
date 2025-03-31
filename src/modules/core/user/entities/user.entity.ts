import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { Permission } from '../../permission/entities/permission.entity';
import { Method } from '../../method/entities/method.entity';
import {
  COMMON_ENTITY_STATUS_ENUM,
  USER_ENTITY_ROLE_ENUM,
} from 'src/lib/constants/enum.constant';

@Entity()
export class User {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  /* RELATIONS */

  @OneToMany(() => Permission, permission => permission.userCreator)
  createdPermissions: Permission[];

  @OneToMany(() => Permission, permission => permission.userOwner)
  ownPermissions: Permission[];

  @OneToMany(() => Method, method => method.userCreator)
  createdMethods: Method[];

  @OneToMany(() => Method, method => method.userOwner)
  ownMethods: Method[];

  /* PROPERTIES */

  @Column({ default: COMMON_ENTITY_STATUS_ENUM.ACTIVE })
  @IsEnum(COMMON_ENTITY_STATUS_ENUM)
  status: COMMON_ENTITY_STATUS_ENUM;    // Cambiar a isActive boolean

  @Column({ default: USER_ENTITY_ROLE_ENUM.ASSOCIATE })
  @IsEnum(USER_ENTITY_ROLE_ENUM)
  role: USER_ENTITY_ROLE_ENUM;

  @Column()
  name: string;

  @Column() // Deberia ser unico... En los activos.
  email: string;

  @Column({ select: false }) // Select false to hide the data field.
  password: string;
}
