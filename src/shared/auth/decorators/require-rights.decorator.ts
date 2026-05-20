import { type CustomDecorator, SetMetadata } from '@nestjs/common';
import type { RightKey } from 'src/modules/core/iam/rights/rights-catalog';

export const REQUIRE_RIGHTS_KEY = 'requireRights';

export const RequireRights = (...rights: RightKey[]): CustomDecorator<string> =>
  SetMetadata(REQUIRE_RIGHTS_KEY, rights);
