import { Controller, Get, Req } from '@nestjs/common';
import type { Request } from 'express';
import { OSAdminListOsaccessDefaultEmailTemplatesUseCase } from 'src/modules/integrations/osadmin/osaccess-default-email-templates/use-cases/osadmin-list-osaccess-default-email-templates/osadmin-list-osaccess-default-email-templates.use-case';

import { debugDump, debugStart } from './debug.utils';

@Controller()
export class OSAdminListOsaccessDefaultEmailTemplatesController {
  constructor(
    private readonly osadminListOsaccessDefaultEmailTemplatesUseCase: OSAdminListOsaccessDefaultEmailTemplatesUseCase,
  ) {}

  @Get('debug')
  debug(@Req() req: Request): any {
    return debugDump({
      instance: this,
      req,
      label: 'Controller debug full',
      extra: {
        injected: {
          hasUseCase: !!this.osadminListOsaccessDefaultEmailTemplatesUseCase,
          useCaseClass:
            this.osadminListOsaccessDefaultEmailTemplatesUseCase?.constructor
              ?.name ?? null,
        },
      },
      options: {
        includeHeaders: true,
        includeProcess: true,
        includeMemory: true,
      },
    });
  }

  @Get('osaccess-default-email-templates')
  async listDefaultEmailTemplates(@Req() req: Request): Promise<any> {
    const t = debugStart('listDefaultEmailTemplates');

    try {
      const result =
        await this.osadminListOsaccessDefaultEmailTemplatesUseCase.execute();

      return debugDump({
        instance: this,
        req,
        timing: t,
        extra: { step: 'useCase.execute ok' },
        result,
        options: { maxDepth: 5 },
      });
    } catch (error: any) {
      return debugDump({
        instance: this,
        req,
        timing: t,
        extra: { step: 'useCase.execute error' },
        error,
        options: { includeStack: true },
      });
    }
  }
}
