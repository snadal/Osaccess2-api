import { type AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { type User } from 'src/modules/core/iam/users/entities/user.entity';

export interface UpkeyUserWithAccess {
  user: User;
  keys: AccessKey[];
}
