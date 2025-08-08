import { Tenant } from '../modules/core/tenant/entities/tenant.entity';

declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
      tenant?: Tenant;
      requestId?: string;
    }
  }
}
