import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Repository } from 'typeorm';
import { EmailTemplate } from '../../entities/email-template.entity';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/enum.constant';
import { GetEmailTemplateListDto } from './get-email-template-list.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetEmailTemplateListUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(
    getEmailTemplateListDto: GetEmailTemplateListDto,
  ): Promise<any> {
    try {
      // DESTRUCTURING DTO
      const {
        id,
        name,
        type,
        index,
        isActive = true,
        createdAtStart,
        createdAtEnd,
        sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
        order = COMMON_PAGINATION_ORDER_ENUM.ASC,
        limit = 10,
        page = 1,
      } = getEmailTemplateListDto;

      // REPOSITORIO
      const emailTemplateRepository: Repository<EmailTemplate> =
        await this.tenantRepositoryService.getRepository(EmailTemplate);

      // VALIDACIÓN BÁSICA

      // BUILDER
      const queryBuilder =
        emailTemplateRepository.createQueryBuilder('EmailTemplate');

      // FILTROS

      if (type) {
        queryBuilder.andWhere('EmailTemplate.type = :type', { type });
      }

      if (typeof index === 'number') {
        queryBuilder.andWhere('EmailTemplate.index = :index', { index });
      }

      if (id) {
        queryBuilder.andWhere('EmailTemplate.id = :id', { id });
      }

      if (name) {
        queryBuilder.andWhere('EmailTemplate.name ILIKE :name', {
          name: `%${name}%`,
        });
      }

      if (isActive !== undefined) {
        queryBuilder.andWhere('EmailTemplate.isActive = :isActive', {
          isActive,
        });
      }

      if (createdAtStart) {
        queryBuilder.andWhere('EmailTemplate.createdAt >= :createdAtStart', {
          createdAtStart,
        });
      }

      if (createdAtEnd) {
        queryBuilder.andWhere('EmailTemplate.createdAt <= :createdAtEnd', {
          createdAtEnd,
        });
      }

      // ORDEN
      queryBuilder.orderBy(`EmailTemplate.${sort}`, order);

      // PAGINACIÓN
      const skip = (page - 1) * limit;
      queryBuilder.skip(skip).take(limit);

      // EJECUCIÓN
      const [data, total] = await queryBuilder.getManyAndCount();

      // RESPUESTA
      return {
        data,
        pagination: {
          resource: 'email-template',
          total,
          page,
          limit,
          lastPage: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw error;
    }
  }
}
