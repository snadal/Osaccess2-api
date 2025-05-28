import { SetMetadata } from '@nestjs/common';
import { API_USER_ROLE_ENUM } from 'src/lib/constants/enum.constant';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: API_USER_ROLE_ENUM[]) => SetMetadata(ROLES_KEY, roles);