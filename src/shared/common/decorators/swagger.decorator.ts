import { applyDecorators } from '@nestjs/common';
import { ApiSecurity, ApiTags } from '@nestjs/swagger';

export function SwaggerDecorator(
  tag: string,
  ...extraDecorators: MethodDecorator[] | ClassDecorator[]
): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiTags(tag),
    ApiSecurity('bearer'),
    ApiSecurity('x-tenant-id'),
    ...extraDecorators,
  );
}
