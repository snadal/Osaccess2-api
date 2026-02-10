import { type Tenant } from 'src/modules/core/tenant/entities/tenant.entity';
import { type User as AppUser } from 'src/modules/core/users/entities/user.entity';

declare global {
  namespace Express {
    interface Request {
      tenant?: Tenant;
      user?: AppUser;
      traceId?: string;
    }
  }
}
