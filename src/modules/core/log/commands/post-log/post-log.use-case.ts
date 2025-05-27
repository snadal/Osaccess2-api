import { Injectable, Scope } from '@nestjs/common';
import { PostLogDto } from './post-log.dto';
import { Repository } from 'typeorm';
import { Log } from '../../entities/log.entity';

import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class PostLogUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(postLogDto: PostLogDto): Promise<any> {
    try {
      // REPOSITORY

      const logRepository: Repository<Log> =
        await this.tenantRepositoryService.getRepository(Log);

      // CREATE MODEL

      const log = logRepository.create(postLogDto);

      // SAVE MODEL TO DATABASE

      const savedLog = await logRepository.save(log);

      // RESPONSE

      return savedLog;
    } catch (error) {
      throw error;
    }
  }
}
