import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { DeleteMethodDto } from './delete-method.dto';
import { Method } from '../../entities/method.entity';
import { Key } from 'src/modules/core/key/entities/key.entity';
import { METHOD_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetMethodUseCase } from '../../queries/get-method/get-method.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class DeleteMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getMethodUseCase: GetMethodUseCase,
  ) {}

  async execute(
    deleteMethodDto: DeleteMethodDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deleteMethodDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `Method ID is required. ${this.request.requestId}`,
        );
      }

      // REPOSITORIES

      const methodRepository: Repository<Method> =
        await this.repositoryService.getRepository(Method);

      // VALIDATE METHOD EXISTS

      const method = await this.getMethodUseCase.execute({
        id,
        include: [METHOD_ENTITY_INCLUDE_ENUM.KEYS],
      });

      if (!method) {
        throw new NotFoundException(
          `Method with id ${id} not found or already deleted. ${this.request.requestId}`,
        );
      }

      // SOFT DELETE METHOD

      method.isActive = false;
      await methodRepository.save(method);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade && method.keys && method.keys.length > 0) {
        // Soft delete associated keys
        const keyRepository: Repository<Key> =
          await this.repositoryService.getRepository(Key);

        for (const key of method.keys) {
          const keyEntity = await keyRepository.findOne({
            where: { id: key.id, isActive: true },
          });

          if (keyEntity) {
            keyEntity.isActive = false;
            await keyRepository.save(keyEntity);
          }
        }
      }

      // RESPONSE

      return {
        message: `Method with id ${id} has been successfully deleted${cascade ? ' along with its related entities' : ''}.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /methods', error.message);
      throw error;
    }
  }
}
