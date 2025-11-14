import { Injectable } from '@nestjs/common';
import { API_VERSION } from 'src/config';

@Injectable()
export class GetHealthUseCase {
  constructor() {}
  execute(): any {
    return {
      resource: 'health',
      status: 'ok',
      timestamp: new Date().toISOString(),
      releaseVersion: API_VERSION,
    };
  }
}
