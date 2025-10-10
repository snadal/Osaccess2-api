import { SetMetadata } from '@nestjs/common';

export const IS_API_KEY_PROTECTED = 'isApiKeyProtected';
export const ApiKey = (): PropertyDecorator =>
  SetMetadata(IS_API_KEY_PROTECTED, true);
