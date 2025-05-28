// src/types/custom-request.d.ts or custom-request.interface.ts

import { Request } from 'express';
import { API_USER_ROLE_ENUM } from 'src/lib/constants/enum.constant';

export interface CustomRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: API_USER_ROLE_ENUM;
    [key: string]: any;
  };
  skipRolesGuard?: boolean;
  authType?: 'jwt' | 'apikey';
}
