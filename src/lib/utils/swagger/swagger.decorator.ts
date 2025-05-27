import { applyDecorators } from '@nestjs/common';
import { ApiTags, ApiSecurity } from '@nestjs/swagger';

export function SwaggerDecorator(
  tag: string,
  ...extraDecorators: MethodDecorator[] | ClassDecorator[]
) {
  return applyDecorators(
    ApiTags(tag),
    ApiSecurity('bearer'),
    ApiSecurity('x-tenant-id'),
    ...extraDecorators,
  );
}
