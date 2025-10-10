import { type Tenant } from 'src/modules/core/tenant/entities/tenant.entity';

declare global {
  namespace Express {
    interface Request {
      tenant?: Tenant;
      requestId?: string;
      user?: {
        id: number;
      };
    }
  }
}
