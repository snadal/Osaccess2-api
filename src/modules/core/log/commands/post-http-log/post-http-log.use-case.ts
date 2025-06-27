import { Injectable, Scope } from '@nestjs/common';
import { PostHttpLogDto } from './post-http-log.dto';
import { Repository } from 'typeorm';
import { HTTPLog } from '../../entities/http-log.entity';

import { RepositoryService } from 'src/modules/core/repository/repository.service';

@Injectable({ scope: Scope.REQUEST })
export class PostHttpLogUseCase {
  constructor(private readonly repositoryService: RepositoryService) {}

  async execute(postHttpLogDto: PostHttpLogDto): Promise<any> {
    try {
      // REPOSITORY

      const httpLogRepository: Repository<HTTPLog> =
        await this.repositoryService.getRepository(HTTPLog);

      // CREATE MODEL

      const httpLog = httpLogRepository.create(postHttpLogDto);

      // SAVE MODEL TO DATABASE

      const savedHttpLog = await httpLogRepository.save(httpLog);

      // RESPONSE

      return savedHttpLog;
    } catch (error) {
      throw error;
    }
  }
}
