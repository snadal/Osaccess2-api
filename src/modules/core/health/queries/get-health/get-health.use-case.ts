import { Injectable } from '@nestjs/common';

// Add GetTenantUseCase to get the status of the database. Add database: 'ok' to the return object.

@Injectable()
export class GetHealthUseCase {
  constructor() {}

  execute() {
    return {
      status: 'ok',
      database: 'status unkwown',
      timestamp: new Date().toISOString(),
      releaseVersion: "" // Vesion del release.
    };
  }
}
