import { Injectable, Scope } from '@nestjs/common';
import { PostLogDto } from './post-log.dto';
import { Repository } from 'typeorm';
import { Log } from '../../entities/log.entity';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';

@Injectable({ scope: Scope.REQUEST })
export class PostLogUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(postLogDto: PostLogDto): Promise<any> {
    try {
      //console.log('PostLogUseCase with postLogDto: ', postLogDto);

      const logRepository: Repository<Log> =
        await this.tenantRepositoryService.getRepository(Log);

      const log = logRepository.create(postLogDto);

      const result = await logRepository.save(log);

      return result;
    } catch (error) {
      throw error;
    }
  }
}
