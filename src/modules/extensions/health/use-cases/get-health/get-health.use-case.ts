import { Injectable, Scope } from '@nestjs/common';
import { API_VERSION } from 'src/config';

@Injectable({ scope: Scope.REQUEST })
export class GetHealthUseCase {
  constructor() {}
  execute(): {
    resource: string;
    status: string;
    timestamp: string;
    releaseVersion: string;
  } {
    return {
      resource: 'health',
      status: 'ok',
      timestamp: new Date().toISOString(),
      releaseVersion: API_VERSION,
    };
  }
}
