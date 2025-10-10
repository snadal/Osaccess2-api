import { Injectable } from '@nestjs/common';
import { API_VERSION } from 'src/config';

// Add GetTenantUseCase to get the status of the database. Add database: 'ok' to the return object.

@Injectable()
export class GetHealthUseCase {
  constructor() {}
  execute(): any {
    return {
      resource: 'health',
      status: 'ok',
      database: 'status unkwown',
      timestamp: new Date().toISOString(),
      releaseVersion: API_VERSION,
    };
  }
}
