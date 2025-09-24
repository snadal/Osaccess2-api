import { Inject, Injectable, Scope } from '@nestjs/common';
import { PostHttpLogDto } from './post-http-log.dto';
import { Repository } from 'typeorm';
import { HTTPLog } from '../../entities/http-log.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import axios from 'axios';
import { ConsoleLoggerUseCase } from '../../console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { TENANT_HEADER } from 'src/config';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class PostHttpLogUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
    @Inject(REQUEST) private readonly request: Request,
  ) {}

  async execute(postHttpLogDto: PostHttpLogDto): Promise<any> {
    try {
      let useLocalLogService = true;
      let useExternalLogService = false;
      let externalLogServiceUrl = null;

      // TENTANT CONFIGURATION

      const tenant = this.request.tenant || null;

      if (tenant) {
        useLocalLogService = tenant.useLocalLogService;
        useExternalLogService = tenant.useExternalLogService;
        externalLogServiceUrl = tenant.externalLogServiceUrl;
      }

      // EXTERNAL LOG

      if (useExternalLogService && externalLogServiceUrl !== null) {
        const tenantId = this.request.headers[TENANT_HEADER] as string;
        const isError = postHttpLogDto.statusCode >= 400;

        const elkLogData = {
          requestId: postHttpLogDto.requestId,
          tenant: tenantId,
          level: isError ? 'error' : 'info',
          timestamp: new Date().toISOString(),
          // HTTP Request Data
          method: postHttpLogDto.method,
          url: postHttpLogDto.url,
          statusCode: postHttpLogDto.statusCode,
          responseTime: postHttpLogDto.responseTime,
          direction: postHttpLogDto.direction,
          source: postHttpLogDto.source,
          ip: postHttpLogDto.ip,
          // User Data
          userId: postHttpLogDto.userId,
          userRole: postHttpLogDto.userRole,
          userName: postHttpLogDto.userName,
          userEmail: postHttpLogDto.userEmail,
          // Request Details
          headers: postHttpLogDto.headers,
          params: postHttpLogDto.params,
          query: postHttpLogDto.query,
          body: postHttpLogDto.body,
          response: postHttpLogDto.response,
          // Error Details (only for errors)
          ...(isError &&
            postHttpLogDto.exception && {
              trace: postHttpLogDto.exception,
              errorMessage: postHttpLogDto.message,
            }),
        };

        axios.post(externalLogServiceUrl, elkLogData).catch(err => {
          this.logger.error(
            'Could not send external log to external service:',
            err.message,
          );
        });
      }

      // LOCAL LOG

      if (useLocalLogService) {
        // REPOSITORY

        const httpLogRepository: Repository<HTTPLog> =
          await this.repositoryService.getRepository(HTTPLog);

        // CREATE MODEL

        const httpLog = httpLogRepository.create(postHttpLogDto);

        // SAVE MODEL TO DATABASE

        const savedHttpLog = await httpLogRepository.save(httpLog);

        // RESPONSE

        return savedHttpLog;
      }

      // RESPONSE

      return postHttpLogDto;
    } catch (error) {
      throw error;
    }
  }
}
