import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { DeleteMethodDto } from './delete-method.dto';
import { Method } from '../../entities/method.entity';
import { Key } from 'src/modules/core/key/entities/key.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';
import { METHOD_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetMethodUseCase } from '../../queries/get-method/get-method.use-case';

@Injectable({ scope: Scope.REQUEST })
export class DeleteMethodUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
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
        throw new BadRequestException('Method ID is required.');
      }

      // REPOSITORIES

      const methodRepository: Repository<Method> =
        await this.tenantRepositoryService.getRepository(Method);

      // VALIDATE METHOD EXISTS

      const method = await this.getMethodUseCase.execute({
        id,
        include: [METHOD_ENTITY_INCLUDE_ENUM.KEYS],
      });

      if (!method) {
        throw new NotFoundException(
          `Method with id ${id} not found or already deleted.`,
        );
      }

      // SOFT DELETE METHOD

      method.isActive = false;
      await methodRepository.save(method);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade && method.keys && method.keys.length > 0) {
        // Soft delete associated keys
        const keyRepository: Repository<Key> =
          await this.tenantRepositoryService.getRepository(Key);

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
