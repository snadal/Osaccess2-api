import { SetMetadata } from '@nestjs/common';
import { type USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: USER_ENTITY_ROLE_ENUM[]): PropertyDecorator =>
  SetMetadata(ROLES_KEY, roles);
