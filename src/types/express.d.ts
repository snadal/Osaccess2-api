import { Tenant } from 'src/modules/core/tenant/entities/tenant.entity';
import { User } from 'src/modules/core/users/entities/user.entity';

declare global {
  namespace Express {
    interface Request {
      tenant?: Tenant;
      user?: User;
      traceId?: string;
    }
  }
}
