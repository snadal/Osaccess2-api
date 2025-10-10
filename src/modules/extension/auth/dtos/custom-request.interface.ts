// src/types/custom-request.d.ts or custom-request.interface.ts

import { type Request } from 'express';
import { type USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

export interface CustomRequest extends Request {
  [key: string]: any;
  user?: {
    id: number;
    email: string;
    role: USER_ENTITY_ROLE_ENUM;
  };
  skipRolesGuard?: boolean;
  authType?: 'jwt' | 'apikey';
}
