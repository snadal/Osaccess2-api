import { type User as AppUser } from 'src/modules/core/iam/users/entities/user.entity';
import { type Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';

declare global {
  namespace Express {
    interface Request {
      tenant?: Tenant;
      user?: AppUser;
      traceId?: string;
    }
  }
}
