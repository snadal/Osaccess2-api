import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/lib/constants/entity-enum.constant';
import { EmailTemplate } from 'src/modules/core/email-template/entities/email-template.entity';
import { GetEmailTemplateListDto } from 'src/modules/core/email-template/queries/get-email-template-list/get-email-template-list.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetEmailTemplateListUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(
    getEmailTemplateListDto: GetEmailTemplateListDto,
  ): Promise<any> {
    // INPUT DESTRUCTURE

    const {
      ids,
      reference,
      isActive = true,
      createdAtStart,
      createdAtEnd,
      fields,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
      limit = 10,
      page = 1,
    } = getEmailTemplateListDto;

    // REPOSITORY

    const emailTemplateRepository: Repository<EmailTemplate> =
      await this.repositoryService.getRepository(EmailTemplate);

    // QUERY BUILDER

    const queryBuilder =
      emailTemplateRepository.createQueryBuilder('EmailTemplate');

    // FILTERS
    if (ids?.length > 0) {
      queryBuilder.andWhere('EmailTemplate.id IN (:...ids)', { ids });
    }
    if (reference) {
      queryBuilder.orWhere('EmailTemplate.reference = :reference', {
        reference,
      });
    }
    if (isActive) {
      queryBuilder.andWhere('EmailTemplate.isActive = :isActive', {
        isActive,
      });
    }

    // DATE RANGE FILTER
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

    // FIELDS
    if (fields?.length > 0) {
      const selectedFields = fields.map(field => `EmailTemplate.${field}`);
      queryBuilder.select(selectedFields);
      if (!selectedFields.includes('EmailTemplate.id')) {
        queryBuilder.addSelect('EmailTemplate.id');
      }
      if (
        !selectedFields.includes(`EmailTemplate.${sort}`) &&
        sort !== COMMON_PAGINATION_SORT_ENUM.ID
      ) {
        queryBuilder.addSelect(`EmailTemplate.${sort}`);
      }
    }

    // SORTING

    queryBuilder.orderBy(`EmailTemplate.${sort}`, order);

    // PAGINATION

    // If filtering by specific IDs, disable pagination to get all requested IDs

    let skip = 0;
    let take: number;

    const noPagination = limit === 0 || limit === -1;
    const hasIds = Array.isArray(ids) && ids.length > 0;
    if (hasIds || noPagination) {
      // np paginacion
      take = hasIds ? ids.length : limit;
    } else {
      // Si paginacion
      skip = (page - 1) * limit;
      take = limit;
    }

    queryBuilder.skip(skip).take(take);

    // EXECUTION

    const [data, total] = await queryBuilder.getManyAndCount();

    // OUTPUT VALIDATION
    if (ids?.length > 0) {
      const foundIds = data.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some email templates were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // RESPONSE

    return {
      data,
      pagination: {
        resource: 'emailTemplate',
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }
}
