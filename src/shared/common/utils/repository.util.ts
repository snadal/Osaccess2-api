import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import type {
  ObjectLiteral,
  Repository,
  SelectQueryBuilder,
  UpdateResult,
} from 'typeorm';

interface PendingRelationLoad {
  relation: string;
  isCollection: boolean;
}

type QueryBuilderExpressionMap =
  SelectQueryBuilder<ObjectLiteral>['expressionMap'] & {
    pendingRelationLoads?: PendingRelationLoad[];
  };

/**
 * Base options interface for repository operations
 */
export interface BaseRepositoryOptions {
  /** Optional logger instance for error logging */
  logger?: any;
}

/**
 * Parameters interface for checkConflictByFieldName operation
 */
export interface CheckConflictByFieldNameParams<T extends ObjectLiteral>
  extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The value to check for conflicts */
  value: number | string;
  /** The field name to search in */
  fieldName: string;
  /**
   * Whether to perform a case-insensitive comparison (uses LOWER(field) = LOWER(:value)).
   * Default: false (case-sensitive)
   */
  caseInsensitive?: boolean;
  /**
   * When true, only considers entities where the "active" field is true.
   * Useful for soft-deleted entities that should not participate in conflict checks.
   * Default: false
   */
  onlyActive?: boolean;
  /**
   * Name of the boolean field that represents "active" status when onlyActive is true.
   * Default: 'isActive'
   */
  activeFieldName?: string;
  /**
   * Optional ID to exclude from the conflict check.
   * Commonly used when updating an entity so it doesn't conflict with itself.
   */
  excludeId?: number | string;
  /**
   * Field name for the ID when excludeId is provided.
   * Default: 'id'
   */
  idFieldName?: string;
}

/**
 * Parameters interface for getEntityByFieldName operation
 */
export interface GetEntityByFieldNameParams<T extends ObjectLiteral>
  extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The ID to search for */
  id: number | string;
  /** The field name to search in (default: 'id') */
  fieldName?: string;
}

/**
 * Parameters interface for getEntitiesByFieldName operation
 */
export interface GetEntitiesByFieldNameParams<T extends ObjectLiteral>
  extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** Array of values to search for */
  ids: Array<number | string>;
  /** The field name to search in (default: 'id') */
  fieldName?: string;
}

/**
 * Parameters interface for validateEntityExists operation
 */
export interface ValidateEntityExistsParams<T extends ObjectLiteral>
  extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The ID to search for */
  id: number | string;
  /** The field name to search in (default: 'id') */
  fieldName?: string;
}

/**
 * Parameters interface for validateEntitiesExist operation
 */
export interface ValidateEntitiesExistParams<T extends ObjectLiteral>
  extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** Array of IDs to search for */
  ids: Array<number | string>;
  /** The field name to search in (default: 'id') */
  fieldName?: string;
}

/**
 * Parameters interface for save operation
 */
export interface SaveParams<T extends ObjectLiteral>
  extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The entity to save */
  entity: T;
  /** The operation being performed (e.g., 'creating', 'updating', 'deleting') */
  operation: string;
}

/**
 * Parameters interface for update operation
 */
export interface UpdateParams<T extends ObjectLiteral>
  extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The ID or criteria to identify the entity to update */
  criteria: string | number | any;
  /** The partial entity data to update */
  partialEntity: any;
  /** The operation being performed (e.g., 'updating') */
  operation: string;
}

/**
 * Parameters interface for getEntityByQueryBuilder operation
 */
export interface GetEntityByQueryBuilderParams extends BaseRepositoryOptions {
  /** The TypeORM query builder */
  queryBuilder: any;
}

/**
 * Parameters interface for getEntitiesByQueryBuilder operation
 */
export interface GetEntitiesByQueryBuilderParams extends BaseRepositoryOptions {
  /** The TypeORM query builder */
  queryBuilder: any;
}

/**
 * Parameters interface for applyFieldSelection operation
 */
export interface ApplyFieldSelectionParams<T extends ObjectLiteral> {
  /** The TypeORM query builder */
  queryBuilder: any;
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The entity alias used in the query builder (e.g., 'user', 'accessPolicy') */
  alias: string;
  /** Array of field names to select */
  fields?: string[];
}

/**
 * Parameters interface for applySensitiveFields operation
 */
export interface ApplySensitiveFieldsParams<T extends ObjectLiteral> {
  /** The TypeORM query builder */
  queryBuilder: any;
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The entity alias used in the query builder (e.g., 'user', 'accessPolicy') */
  alias: string;
  /** Array of sensitive field names to include */
  sensitiveFields: string[];
}

/**
 * Parameters interface for applyManyToOneIdFilter operation
 */
export interface ApplyManyToOneIdFilterParams<T extends ObjectLiteral> {
  /** The TypeORM query builder */
  queryBuilder: SelectQueryBuilder<T>;
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The entity alias used in the query builder */
  alias: string;
  /** Relation property name on the entity (e.g. 'space', 'building') */
  relation: string;
  /** Related entity ids to match */
  ids: number[];
}

/**
 * Parameters interface for applyRelations operation
 */
export interface ApplyRelationsParams<T extends ObjectLiteral> {
  /** The TypeORM query builder */
  queryBuilder: any;
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The entity alias used in the query builder (e.g., 'user', 'accessPolicy') */
  alias: string;
  /** Array of relation names to include */
  relations: string[] | string;
}

/**
 * Parameters interface for applyActiveFilter operation
 */
export interface ApplyActiveFilterParams {
  /** The TypeORM query builder */
  queryBuilder: any;
  /** The entity alias used in the query builder (e.g., 'user', 'accessPolicy') */
  alias: string;
  /** Whether to include deleted records (default: false) */
  includeDeleted?: boolean;
}

/**
 * Parameters interface for applyPagination operation
 */
export interface ApplyPaginationParams {
  /** The TypeORM query builder */
  queryBuilder: any;
  /** Current page number (default: 1) */
  page?: number;
  /** Number of items per page (default: 10). If 0, returns 0 results */
  limit?: number;
}

/**
 * Parameters interface for applySorting operation
 */
export interface ApplySortingParams<T extends ObjectLiteral> {
  /** The TypeORM query builder */
  queryBuilder: any;
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The entity alias used in the query builder */
  alias: string;
  /** Field name to sort by */
  sort: string;
  /** Sort order ('ASC' or 'DESC') */
  order: 'ASC' | 'DESC';
}

/**
 * Parameters interface for validateEntitySensitiveFields operation
 */
export interface ValidateEntitySensitiveFieldsParams<T extends ObjectLiteral>
  extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** Array of sensitive field names to validate */
  requestedSensitiveFields: string[];
}

/**
 * RepositoryUtils Class
 *
 * Centralized repository utilities for common database operations
 * Provides accessCredentials for conflict checking, entity validation, and existence verification
 *
 * Features:
 * - Name conflict detection for entities
 * - Entity existence validation with ID return
 * - Bulk entity validation
 * - Customizable error messages
 * - Support for different entity types
 * - Automatic entity name detection from repository metadata
 *
 * ## List query playbook (PostgreSQL + TypeORM)
 *
 * - **List (`getEntitiesByQueryBuilder`)**: root table only in the main SELECT; no `leftJoinAndSelect` / `innerJoin` for filters or `includeRelations`.
 * - **Filters by parent id**: `applyManyToOneIdFilter` (FK column on root table, no JOIN).
 * - **includeRelations**: `applyRelations` + deferred `loadPendingRelations` after fetch (one batch query per relation).
 * - **get by id (`getEntityByQueryBuilder`)**: same deferred relations; manual joins only when strictly needed (e.g. deep path on a single row).
 * - **Deep trees** (e.g. `list-buildings` + `includeNestedChildren`): deferred/batch relation loads after the list query, not join trees.
 */
export class RepositoryUtils {
  /**
   * Checks if an entity with the given field value already exists
   * Throws ConflictException if found, otherwise continues silently
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.value The value to check for conflicts
   * @param params.fieldName The field name to search in (required)
   * @param params.caseInsensitive Optional flag for case-insensitive comparison (LOWER(field) = LOWER(:value))
   * @param params.onlyActive Optional flag to consider only active entities (activeFieldName = true)
   * @param params.activeFieldName Optional name of the boolean "active" field (default: 'isActive')
   * @param params.excludeId Optional ID to exclude from the conflict check (commonly the entity being updated)
   * @param params.idFieldName Optional name of the ID field when excludeId is used (default: 'id')
   * @param params.logger Optional logger instance for error logging
   * @throws ConflictException if entity with the given field value already exists
   * @throws BadRequestException if fieldName doesn't exist in the entity
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Check if user email already exists
   * await RepositoryUtils.checkConflictByFieldName({
   *   repository: this.userRepository,
   *   value: 'user@example.com',
   *   fieldName: 'email',
   *   logger: this.logger
   * });
   * // Throws: "User with email 'user@example.com' already exists"
   *
   * @example
   * // Check if distributor name already exists
   * await RepositoryUtils.checkConflictByFieldName({
   *   repository: this.distributorRepository,
   *   value: 'Distributor ABC',
   *   fieldName: 'name',
   *   logger: this.logger
   * });
   * // Throws: "Distributor with name 'Distributor ABC' already exists"
   */
  static async checkConflictByFieldName<T extends ObjectLiteral>(
    params: CheckConflictByFieldNameParams<T>,
  ): Promise<void> {
    const {
      repository,
      value,
      fieldName,
      caseInsensitive = false,
      onlyActive = false,
      activeFieldName = 'isActive',
      excludeId,
      idFieldName = 'id',
      logger,
    } = params;

    const resolvedEntityName = this.getEntityName(repository);

    try {
      // When no advanced options are used, reuse getEntityByFieldName
      if (!caseInsensitive && !onlyActive && excludeId === undefined) {
        await this.getEntityByFieldName({
          repository,
          id: value,
          fieldName,
          logger,
        });

        // If we reach here, the entity was found, so there's a conflict
        throw new ConflictException(
          `${resolvedEntityName} with ${fieldName} '${value}' already exists.`,
        );
      }

      // Advanced scenario: build a custom query with optional case-insensitive
      // comparison, active filter, and exclusion by ID.

      // Validate that the fieldName exists in the entity metadata
      this.validateFieldExists(repository, fieldName);

      if (onlyActive) {
        this.validateFieldExists(repository, activeFieldName);
      }

      if (excludeId !== undefined) {
        this.validateFieldExists(repository, idFieldName);
      }

      const alias = 'entity';
      const queryBuilder = repository.createQueryBuilder(alias);

      if (caseInsensitive) {
        queryBuilder.where(`LOWER(${alias}.${fieldName}) = LOWER(:value)`, {
          value,
        });
      } else {
        queryBuilder.where(`${alias}.${fieldName} = :value`, { value });
      }

      if (onlyActive) {
        queryBuilder.andWhere(`${alias}.${activeFieldName} = :isActive`, {
          isActive: true,
        });
      }

      if (excludeId !== undefined) {
        queryBuilder.andWhere(`${alias}.${idFieldName} != :excludeId`, {
          excludeId,
        });
      }

      const existing = await queryBuilder.getOne();

      if (existing) {
        throw new ConflictException(
          `${resolvedEntityName} with ${fieldName} '${value}' already exists.`,
        );
      }

      // If nothing found, no conflict – return silently
      return;
    } catch (error) {
      // If it's already a ConflictException, re-throw it
      if (error instanceof ConflictException) {
        throw error;
      }

      // If NotFoundException, it means no conflict exists, so we return silently
      if (error instanceof NotFoundException) {
        return;
      }

      // If BadRequestException (field doesn't exist), re-throw it
      if (error instanceof BadRequestException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.checkConflictByFieldName - Database operation failed for ${resolvedEntityName} conflict check with ${fieldName} '${value}'`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error checking ${resolvedEntityName} conflict for ${fieldName} '${value}'`,
      );
    }
  }

  /**
   * Gets an entity by field name and value, with automatic validation that the field exists
   * Throws NotFoundException if not found, BadRequestException if field doesn't exist
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.id The value to search for
   * @param params.fieldName Optional field name to search in (default: 'id')
   * @param params.logger Optional logger instance for error logging
   * @returns The found entity
   * @throws BadRequestException if fieldName doesn't exist in the entity
   * @throws NotFoundException if entity with the given value not found
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Get user by ID (using default 'id' field)
   * const user = await RepositoryUtils.getEntityByFieldName({
   *   repository: this.userRepository,
   *   id: 123,
   *   logger: this.logger
   * });
   * // Returns: User entity or throws NotFoundException
   *
   * @example
   * // Get user by custom field
   * const user = await RepositoryUtils.getEntityByFieldName({
   *   repository: this.userRepository,
   *   id: 'user-123',
   *   fieldName: 'externalId',
   *   logger: this.logger
   * });
   * // Throws BadRequestException if 'externalId' field doesn't exist in User entity
   */
  static async getEntityByFieldName<T extends ObjectLiteral>(
    params: GetEntityByFieldNameParams<T>,
  ): Promise<T> {
    const { repository, id, fieldName = 'id', logger } = params;

    const resolvedEntityName = this.getEntityName(repository);

    // Validate that the fieldName exists in the entity metadata
    this.validateFieldExists(repository, fieldName);

    try {
      const whereCondition = { [fieldName]: id } as any;
      const entity = await repository.findOne({
        where: whereCondition,
      });

      if (!entity) {
        throw new NotFoundException(
          `${resolvedEntityName} with ${fieldName} '${id}' not found. Please provide a valid identifier.`,
        );
      }

      return entity;
    } catch (error) {
      // If it's already a NotFoundException or BadRequestException, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.getEntityByFieldName - Database operation failed for ${resolvedEntityName} validation with ${fieldName} '${id}'`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error validating ${resolvedEntityName} with ${fieldName} '${id}'`,
      );
    }
  }

  /**
   * Gets multiple entities by field name and values, with automatic validation that the field exists
   * Throws NotFoundException if any entity is not found, BadRequestException if field doesn't exist
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.ids Array of values to search for
   * @param params.fieldName Optional field name to search in (default: 'id')
   * @param params.logger Optional logger instance for error logging
   * @returns Array of found entities
   * @throws BadRequestException if fieldName doesn't exist in the entity
   * @throws NotFoundException if any entity with the given values not found
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Get multiple users by IDs (using default 'id' field)
   * const users = await RepositoryUtils.getEntitiesByFieldName({
   *   repository: this.userRepository,
   *   ids: [1, 2, 3],
   *   logger: this.logger
   * });
   * // Returns: Array of User entities or throws NotFoundException
   *
   * @example
   * // Get multiple users by custom field
   * const users = await RepositoryUtils.getEntitiesByFieldName({
   *   repository: this.userRepository,
   *   ids: ['user-123', 'user-456'],
   *   fieldName: 'externalId',
   *   logger: this.logger
   * });
   * // Throws BadRequestException if 'externalId' field doesn't exist in User entity
   */
  static async getEntitiesByFieldName<T extends ObjectLiteral>(
    params: GetEntitiesByFieldNameParams<T>,
  ): Promise<T[]> {
    const { repository, ids, fieldName = 'id', logger } = params;

    const resolvedEntityName = this.getEntityName(repository);

    if (ids.length === 0) {
      return [];
    }

    // Validate that the fieldName exists in the entity metadata
    this.validateFieldExists(repository, fieldName);

    try {
      const whereCondition = { [fieldName]: { In: ids } } as any;
      const entities = await repository.find({
        where: whereCondition,
      });

      if (entities.length !== ids.length) {
        const foundIds = entities.map(entity => (entity as any)[fieldName]);
        const missingIds = ids.filter(id => !foundIds.includes(id));
        throw new NotFoundException(
          `${resolvedEntityName}s with ${fieldName}s [${missingIds.join(', ')}] not found.`,
        );
      }

      return entities;
    } catch (error) {
      // If it's already a NotFoundException or BadRequestException, re-throw it
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.getEntitiesByFieldName - Database operation failed for ${resolvedEntityName} validation with ${fieldName}`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error validating ${resolvedEntityName}s with ${fieldName}`,
      );
    }
  }

  /**
   * Checks if an entity with the given field value exists (without returning it)
   * Throws NotFoundException if not found, BadRequestException if field doesn't exist
   * Reuses getEntityByFieldName for validation and field existence check
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.id The value to search for
   * @param params.fieldName Optional field name to search in (default: 'id')
   * @param params.logger Optional logger instance for error logging
   * @throws BadRequestException if fieldName doesn't exist in the entity
   * @throws NotFoundException if entity with the given value not found
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Check if user exists
   * await RepositoryUtils.validateEntityExists({
   *   repository: this.userRepository,
   *   id: 123,
   *   fieldName: 'id',
   *   logger: this.logger
   * });
   * // Throws NotFoundException if user doesn't exist
   */
  static async validateEntityExists<T extends ObjectLiteral>(
    params: ValidateEntityExistsParams<T>,
  ): Promise<void> {
    const { repository, id, fieldName = 'id', logger } = params;

    // Reuse getEntityByFieldName which validates field existence and finds entity
    // We don't need the returned entity, just need to verify it exists
    await this.getEntityByFieldName({
      repository,
      id,
      fieldName,
      logger,
    });
  }

  /**
   * Checks if multiple entities with given field values exist (without returning them)
   * Throws NotFoundException if any entity is not found, BadRequestException if field doesn't exist
   * Reuses getEntitiesByFieldName for validation and field existence check
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.ids Array of values to search for
   * @param params.fieldName Optional field name to search in (default: 'id')
   * @param params.logger Optional logger instance for error logging
   * @throws BadRequestException if fieldName doesn't exist in the entity
   * @throws NotFoundException if any entity with the given values not found
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Check if multiple users exist
   * await RepositoryUtils.validateEntitiesExist({
   *   repository: this.userRepository,
   *   ids: [1, 2, 3],
   *   fieldName: 'id',
   *   logger: this.logger
   * });
   * // Throws NotFoundException if any user doesn't exist
   */
  static async validateEntitiesExist<T extends ObjectLiteral>(
    params: ValidateEntitiesExistParams<T>,
  ): Promise<void> {
    const { repository, ids, fieldName = 'id', logger } = params;

    if (ids.length === 0) {
      return;
    }

    // Reuse getEntitiesByFieldName which validates field existence and finds entities
    // We don't need the returned entities, just need to verify they all exist
    await this.getEntitiesByFieldName({
      repository,
      ids,
      fieldName,
      logger,
    });
  }

  /**
   * Saves an entity to the database with proper error handling
   * Provides consistent error logging and exception handling for save operations
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.entity The entity to save
   * @param params.operation The operation being performed (e.g., 'creating', 'updating', 'deleting')
   * @param params.logger Optional logger instance for error logging
   * @returns The saved entity
   * @throws InternalServerErrorException if save operation fails
   *
   * @example
   * // Save a new cluster with error handling
   * const savedCluster = await RepositoryUtils.save({
   *   repository: this.clusterRepository,
   *   entity: clusterEntity,
   *   operation: 'creating',
   *   logger: this.logger
   * });
   */
  static async save<T extends ObjectLiteral>(
    params: SaveParams<T>,
  ): Promise<T> {
    const { repository, entity, operation, logger } = params;

    const resolvedEntityName = this.getEntityName(repository);

    try {
      return await repository.save(entity);
    } catch (error) {
      const logMessage = `RepositoryUtils.save - Database save failed for ${operation} ${resolvedEntityName}`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error ${operation} ${resolvedEntityName}`,
      );
    }
  }

  /**
   * Updates an entity in the database with proper error handling
   * Provides consistent error logging and exception handling for update operations
   * This accessCredential only updates the specified fields without affecting other fields
   * Validates that all fields to update exist in the entity before performing the update
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.criteria The ID or criteria to identify the entity to update
   * @param params.partialEntity The partial entity data to update
   * @param params.operation The operation being performed (e.g., 'updating')
   * @param params.logger Optional logger instance for error logging
   * @returns The UpdateResult from TypeORM
   * @throws BadRequestException if any field doesn't exist in the entity
   * @throws InternalServerErrorException if update operation fails
   *
   * @example
   * // Update user's lastActivityAt without affecting other fields
   * await RepositoryUtils.update({
   *   repository: this.userRepository,
   *   criteria: userId,
   *   partialEntity: { lastActivityAt: new Date() },
   *   operation: 'updating',
   *   logger: this.logger
   * });
   *
   * @example
   * // Update with complex criteria
   * await RepositoryUtils.update({
   *   repository: this.userRepository,
   *   criteria: { email: 'user@example.com' },
   *   partialEntity: { isActive: false },
   *   operation: 'updating',
   *   logger: this.logger
   * });
   */
  static async update<T extends ObjectLiteral>(
    params: UpdateParams<T>,
  ): Promise<UpdateResult> {
    const { repository, criteria, partialEntity, operation, logger } = params;

    const resolvedEntityName = this.getEntityName(repository);

    // Validate that all fields to update exist in the entity
    if (partialEntity && typeof partialEntity === 'object') {
      const fieldsToUpdate = Object.keys(partialEntity);
      this.validateEntityFields(repository, fieldsToUpdate);
    }

    try {
      return await repository.update(criteria, partialEntity);
    } catch (error) {
      // If it's already a BadRequestException, re-throw it
      if (error instanceof BadRequestException) {
        throw error;
      }

      const logMessage = `RepositoryUtils.update - Database update failed for ${operation} ${resolvedEntityName}`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error ${operation} ${resolvedEntityName}`,
      );
    }
  }

  /**
   * Executes a query builder with proper error handling
   * Provides consistent error logging and exception handling for complex queries
   * @param params Parameters object
   * @param params.queryBuilder The TypeORM query builder
   * @param params.logger Optional logger instance for error logging
   * @returns The found entity or null
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Execute a complex query with error handling
   * const cluster = await RepositoryUtils.getEntityByQueryBuilder({
   *   queryBuilder,
   *   logger: this.logger
   * });
   */
  static async getEntityByQueryBuilder<T extends ObjectLiteral>(
    params: GetEntityByQueryBuilderParams,
  ): Promise<T | null> {
    const { queryBuilder, logger } = params;
    const entityName =
      queryBuilder?.expressionMap?.mainAlias?.metadata?.name || 'Entity';

    try {
      const entity = await queryBuilder.getOne();
      await RepositoryUtils.loadPendingRelations(queryBuilder, entity);

      return entity;
    } catch (error) {
      const logMessage = `RepositoryUtils.getEntityByQueryBuilder - Database query failed for ${entityName}`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(`Error retrieving ${entityName}`);
    }
  }

  /**
   * Executes a query builder with getManyAndCount with proper error handling
   * Provides consistent error logging and exception handling for list queries
   * @param params Parameters object
   * @param params.queryBuilder The TypeORM query builder
   * @param params.logger Optional logger instance for error logging
   * @returns Array with entities and total count [entities[], total]
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Execute a list query with error handling
   * const [clusters, total] = await RepositoryUtils.getEntitiesByQueryBuilder({
   *   queryBuilder,
   *   logger: this.logger
   * });
   */
  static async getEntitiesByQueryBuilder<T extends ObjectLiteral>(
    params: GetEntitiesByQueryBuilderParams,
  ): Promise<[T[], number]> {
    const { queryBuilder, logger } = params;
    const entityName =
      queryBuilder?.expressionMap?.mainAlias?.metadata?.name || 'Entity';

    try {
      const mainAlias = queryBuilder.expressionMap.mainAlias?.name;
      const hasJoins =
        (queryBuilder.expressionMap.joinAttributes?.length ?? 0) > 0;

      if (!hasJoins || !mainAlias) {
        const [entities, total] = await queryBuilder.getManyAndCount();
        await RepositoryUtils.loadPendingRelations(queryBuilder, entities);

        return [entities, total];
      }

      const entities = await queryBuilder.getMany();
      await RepositoryUtils.loadPendingRelations(queryBuilder, entities);

      const countQuery = queryBuilder.clone();
      countQuery.expressionMap.orderBys = {};
      countQuery.skip(undefined);
      countQuery.take(undefined);
      countQuery.offset = undefined;
      countQuery.limit = undefined;

      const countRow = (await countQuery
        .select(`COUNT(DISTINCT ${mainAlias}.id)`, 'count')
        .getRawOne()) as { count?: string } | undefined;

      const total = Number(countRow?.count ?? 0);

      return [entities, total];
    } catch (error) {
      const logMessage = `RepositoryUtils.getEntitiesByQueryBuilder - Database query failed for ${entityName}`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(`Error retrieving ${entityName}s`);
    }
  }

  /**
   * Validates that all requested relations exist in the entity metadata
   * @param repository TypeORM repository instance
   * @param requestedRelations Array of relation names to validate
   * @returns Array of valid relations that exist in the entity
   * @throws BadRequestException if any requested relation doesn't exist
   *
   * @example
   * const validRelations = RepositoryUtils.validateEntityRelations(
   *   this.clusterRepository,
   *   ['createdBy', 'tenants'],
   * );
   * // Returns: ['createdBy'] if 'tenants' doesn't exist in Cluster entity
   * // Throws: "The following relations are not valid for Cluster: tenants"
   */
  static validateEntityRelations<T extends ObjectLiteral>(
    repository: Repository<T>,
    requestedRelations: string[] | string,
  ): string[] {
    if (!requestedRelations) {
      return [];
    }

    const normalizedRequestedRelations = (
      Array.isArray(requestedRelations)
        ? requestedRelations
        : [requestedRelations]
    )
      .map(relation => String(relation).trim())
      .filter(relation => relation.length > 0);

    if (normalizedRequestedRelations.length === 0) {
      return [];
    }

    const resolvedEntityName = this.getEntityName(repository);
    const entityRelations = this.getEntityRelations(repository);

    // Validate that all requested relations exist in the entity
    const invalidRelations = normalizedRequestedRelations.filter(
      relation => !entityRelations.includes(relation),
    );

    if (invalidRelations.length > 0) {
      throw new BadRequestException(
        `The following relations are not valid for ${resolvedEntityName}: ${invalidRelations.join(', ')}`,
      );
    }

    // Return only the valid relations
    return normalizedRequestedRelations.filter(relation =>
      entityRelations.includes(relation),
    );
  }

  /**
   * Validates that the requested sort field exists in the entity metadata
   * @param repository TypeORM repository instance
   * @param sortField Field name to validate for sorting
   * @returns The validated sort field name
   * @throws BadRequestException if the sort field doesn't exist in the entity
   *
   * @example
   * const validSortField = RepositoryUtils.validateEntitySortField(
   *   this.clusterRepository,
   *   'name',
   * );
   * // Returns: 'name' if it exists in Cluster entity
   * // Throws: "Invalid sort field for Cluster: invalidField"
   */
  static validateEntitySortField<T extends ObjectLiteral>(
    repository: Repository<T>,
    sortField: string,
  ): string {
    if (!repository) {
      throw new BadRequestException('Repository is required');
    }

    if (!sortField || sortField.trim().length === 0) {
      throw new BadRequestException('Sort field cannot be empty');
    }

    const resolvedEntityName = this.getEntityName(repository);

    // Validate that the sort field exists in the entity
    const entityColumns = this.getEntityColumns(repository);
    if (!entityColumns.includes(sortField)) {
      throw new BadRequestException(
        `Invalid sort field for ${resolvedEntityName}: ${sortField}`,
      );
    }

    return sortField;
  }

  /**
   * Validates and filters sensitive fields that exist in the entity metadata
   * @param params Parameters object
   * @param params.repository The TypeORM repository instance
   * @param params.requestedSensitiveFields Array of sensitive field names to validate
   * @param params.logger Optional logger instance for error logging
   * @returns Array of valid sensitive field names that exist in the entity
   * @throws BadRequestException if any sensitive field doesn't exist in the entity
   *
   * @example
   * const validSensitiveFields = RepositoryUtils.validateEntitySensitiveFields({
   *   repository: this.clusterRepository,
   *   requestedSensitiveFields: ['databasePassword', 'apiKey'],
   * });
   * // Returns: ['databasePassword'] if 'apiKey' doesn't exist in Cluster entity
   * // Throws: "The following sensitive fields are not valid for Cluster: apiKey"
   */
  static validateEntitySensitiveFields<T extends ObjectLiteral>(
    params: ValidateEntitySensitiveFieldsParams<T>,
  ): string[] {
    const { repository, requestedSensitiveFields } = params;

    if (!repository) {
      throw new BadRequestException('Repository is required');
    }

    if (!requestedSensitiveFields || requestedSensitiveFields.length === 0) {
      return [];
    }

    // Validate that all requested sensitive fields exist in the entity
    return this.validateFieldsExist(
      repository,
      requestedSensitiveFields,
      'sensitive fields',
    );
  }

  /**
   * Validates and filters fields that exist in the entity metadata
   * @param repository TypeORM repository instance
   * @param requestedFields Array of field names to validate
   * @returns Array of valid field names that exist in the entity
   * @throws BadRequestException if any field doesn't exist in the entity
   *
   * @example
   * const validFields = RepositoryUtils.validateEntityFields(
   *   this.clusterRepository,
   *   ['name', 'description', 'invalidField'],
   * );
   * // Returns: ['name', 'description'] if 'invalidField' doesn't exist in Cluster entity
   * // Throws: "The following fields are not valid for Cluster: invalidField"
   */
  static validateEntityFields<T extends ObjectLiteral>(
    repository: Repository<T>,
    requestedFields: string[],
  ): string[] {
    if (!repository) {
      throw new BadRequestException('Repository is required');
    }

    if (!requestedFields || requestedFields.length === 0) {
      return [];
    }

    // Validate that all requested fields exist in the entity
    return this.validateFieldsExist(repository, requestedFields, 'fields');
  }

  /**
   * Applies field selection to a query builder with automatic validation
   * Ensures 'id' field is always included
   * @param params Parameters object
   * @param params.queryBuilder The TypeORM query builder
   * @param params.repository The TypeORM repository
   * @param params.alias The entity alias used in the query builder
   * @param params.fields Optional array of field names to select
   *
   * @example
   * RepositoryUtils.applyFieldSelection({
   *   queryBuilder,
   *   repository: this.userRepository,
   *   alias: 'user',
   *   fields: ['name', 'email']
   * });
   */
  static applyFieldSelection<T extends ObjectLiteral>(
    params: ApplyFieldSelectionParams<T>,
  ): void {
    const { queryBuilder, repository, alias, fields } = params;

    if (fields && fields.length > 0) {
      // Validate that all requested fields exist in the entity
      const validFields = this.validateEntityFields(repository, fields);

      // Only real columns can be selected. RelationId properties are virtual.
      const entityColumns = this.getEntityColumns(repository);
      const selectableFields = validFields.filter(field =>
        entityColumns.includes(field),
      );

      const selectedFields = selectableFields.map(field => `${alias}.${field}`);

      // If the request only asks for virtual fields (e.g. RelationId), select id at minimum.
      if (selectedFields.length > 0) {
        queryBuilder.select(selectedFields);
      } else {
        queryBuilder.select(`${alias}.id`);
      }

      // Always include id field
      if (!selectedFields.includes(`${alias}.id`)) {
        queryBuilder.addSelect(`${alias}.id`);
      }
    } else {
      queryBuilder.select(alias);
    }
  }

  /**
   * Applies sensitive fields to a query builder with automatic validation
   * @param params Parameters object
   * @param params.queryBuilder The TypeORM query builder
   * @param params.repository The TypeORM repository
   * @param params.alias The entity alias used in the query builder
   * @param params.sensitiveFields Array of sensitive field names to include
   *
   * @example
   * RepositoryUtils.applySensitiveFields({
   *   queryBuilder,
   *   repository: this.userRepository,
   *   alias: 'user',
   *   sensitiveFields: ['password']
   * });
   */
  static applySensitiveFields<T extends ObjectLiteral>(
    params: ApplySensitiveFieldsParams<T>,
  ): void {
    const { queryBuilder, repository, alias, sensitiveFields } = params;

    if (!sensitiveFields || sensitiveFields.length === 0) {
      return;
    }

    // Validate that all requested sensitive fields exist in the entity
    const validSensitiveFields = this.validateEntitySensitiveFields({
      repository,
      requestedSensitiveFields: sensitiveFields,
    });

    if (validSensitiveFields.length > 0) {
      queryBuilder.addSelect(
        validSensitiveFields.map(field => `${alias}.${field}`),
      );
    }
  }

  /**
   * Filters rows by a ManyToOne / OneToOne related entity id without adding JOINs to the list query.
   * Prefer this over RelationId paths or innerJoin filters (they break getManyAndCount pagination SQL).
   */
  static applyManyToOneIdFilter<T extends ObjectLiteral>(
    params: ApplyManyToOneIdFilterParams<T>,
  ): void {
    const { queryBuilder, repository, alias, relation, ids } = params;

    if (!ids?.length) {
      return;
    }

    const relationMeta =
      repository.metadata.findRelationWithPropertyPath(relation);
    const joinColumn = relationMeta?.joinColumns?.[0];

    if (!relationMeta || !joinColumn) {
      throw new BadRequestException(
        `Cannot filter by '${relation}': relation does not exist on ${this.getEntityName(repository)}.`,
      );
    }

    const parameterName = `${relation}FilterIds`;

    // FK on the root table only (no JOIN). Use databaseName in SQL: QB can misparse
    // alias.propertyName when it matches a relation prefix (e.g. subSpace.spaceId → "space").
    queryBuilder.andWhere(
      `${alias}.${joinColumn.databaseName} IN (:...${parameterName})`,
      { [parameterName]: ids },
    );
  }

  /**
   * Applies relations to a query builder with automatic validation
   * @param params Parameters object
   * @param params.queryBuilder The TypeORM query builder
   * @param params.repository The TypeORM repository
   * @param params.alias The entity alias used in the query builder
   * @param params.relations Array of relation names to include
   *
   * @example
   * RepositoryUtils.applyRelations({
   *   queryBuilder,
   *   repository: this.userRepository,
   *   alias: 'user',
   *   relations: ['accessPolicies', 'roles']
   * });
   */
  /**
   * When using partial `fields`, join columns for deferred relations are not selected by default.
   * TypeORM cannot load those relations without the FK column on the parent row.
   */
  static ensureDeferredRelationJoinColumns<T extends ObjectLiteral>(
    params: ApplyRelationsParams<T> & { fields?: string[] },
  ): void {
    const { queryBuilder, repository, alias, relations, fields } = params;

    if (!fields?.length || !relations) {
      return;
    }

    const relationList = Array.isArray(relations) ? relations : [relations];
    const validRelations = this.validateEntityRelations(
      repository,
      relationList,
    );

    for (const relationName of validRelations) {
      const relationMeta =
        repository.metadata.findRelationWithPropertyPath(relationName);

      for (const joinColumn of relationMeta?.joinColumns ?? []) {
        queryBuilder.addSelect(`${alias}.${joinColumn.propertyName}`);
      }
    }
  }

  static applyRelations<T extends ObjectLiteral>(
    params: ApplyRelationsParams<T>,
  ): void {
    const { queryBuilder, repository, relations } = params;

    if (!relations || relations.length === 0) {
      return;
    }

    // Validate that all requested relations exist in the entity
    const validRelations = this.validateEntityRelations(repository, relations);
    const expressionMap =
      queryBuilder.expressionMap as QueryBuilderExpressionMap;
    const pending: PendingRelationLoad[] =
      expressionMap.pendingRelationLoads ?? [];

    for (const relation of validRelations) {
      const relationMeta =
        repository.metadata.findRelationWithPropertyPath(relation);

      // Do not JOIN here: even non-select joins break getManyAndCount when multiple tables
      // share the same FK column name (e.g. lock_slot_id). Relations are loaded after fetch.
      pending.push({
        relation,
        isCollection:
          relationMeta?.isOneToMany === true ||
          relationMeta?.isManyToMany === true,
      });
    }

    expressionMap.pendingRelationLoads = pending;
  }

  /**
   * Loads relations registered by applyRelations after the main query executes.
   */
  static async loadPendingRelations<T extends ObjectLiteral>(
    queryBuilder: SelectQueryBuilder<T>,
    entities: T | T[] | null | undefined,
  ): Promise<void> {
    const expressionMap =
      queryBuilder.expressionMap as QueryBuilderExpressionMap;
    const pending = expressionMap.pendingRelationLoads;

    if (!pending?.length || entities === null || entities === undefined) {
      return;
    }

    const entityList = Array.isArray(entities) ? entities : [entities];
    if (entityList.length === 0) {
      expressionMap.pendingRelationLoads = undefined;
      return;
    }

    const metadata = queryBuilder.expressionMap.mainAlias?.metadata;
    if (!metadata) {
      return;
    }

    const entityTarget = metadata.target;

    for (const { relation, isCollection } of pending) {
      const relationQuery = queryBuilder.connection
        .getRepository(entityTarget)
        .createQueryBuilder()
        .relation(entityTarget, relation)
        .of(entityList);

      if (isCollection) {
        await relationQuery.loadMany();
      } else {
        await relationQuery.loadOne();
      }
    }

    expressionMap.pendingRelationLoads = undefined;
  }

  /**
   * Applies active filter to a query builder (filters by isActive = true)
   * Only applies the filter if includeDeleted is not true
   * @param params Parameters object
   * @param params.queryBuilder The TypeORM query builder
   * @param params.alias The entity alias used in the query builder
   * @param params.includeDeleted Whether to include deleted records (default: false)
   *
   * @example
   * RepositoryUtils.applyActiveFilter({
   *   queryBuilder,
   *   alias: 'user',
   *   includeDeleted: false
   * });
   */
  static applyActiveFilter(params: ApplyActiveFilterParams): void {
    const { queryBuilder, alias, includeDeleted } = params;

    if (includeDeleted !== true) {
      queryBuilder.andWhere(`${alias}.isActive = :isActive`, {
        isActive: true,
      });
    }
  }

  /**
   * Applies pagination to a query builder
   * @param params Parameters object
   * @param params.queryBuilder The TypeORM query builder
   * @param params.page Current page number (default: 1)
   * @param params.limit Number of items per page (default: 10). If 0, returns 0 results
   *
   * @example
   * RepositoryUtils.applyPagination({
   *   queryBuilder,
   *   page: 1,
   *   limit: 10
   * });
   */
  static applyPagination(params: ApplyPaginationParams): void {
    const { queryBuilder, page = 1, limit = 10 } = params;

    if (limit > 0) {
      const offset = (page - 1) * limit;
      queryBuilder.skip(offset).take(limit);
    }
    if (limit === 0) {
      queryBuilder.take(0);
    }
  }

  /**
   * Applies sorting to a query builder with automatic validation
   * @param params Parameters object
   * @param params.queryBuilder The TypeORM query builder
   * @param params.repository The TypeORM repository
   * @param params.alias The entity alias used in the query builder
   * @param params.sort Field name to sort by
   * @param params.order Sort order ('ASC' or 'DESC')
   *
   * @example
   * RepositoryUtils.applySorting({
   *   queryBuilder,
   *   repository: this.userRepository,
   *   alias: 'user',
   *   sort: 'id',
   *   order: 'ASC'
   * });
   */
  static applySorting<T extends ObjectLiteral>(
    params: ApplySortingParams<T>,
  ): void {
    const { queryBuilder, repository, alias, sort, order } = params;

    const validatedSortField = this.validateEntitySortField(repository, sort);
    const sortColumn = `${alias}.${validatedSortField}`;
    queryBuilder.orderBy(sortColumn, order);

    // Partial field selection + relation joins can make TypeORM emit SELECT DISTINCT.
    // PostgreSQL then requires ORDER BY columns to appear in the select list.
    const selects = queryBuilder.expressionMap.selects ?? [];
    if (selects.length > 0) {
      const sortAlreadySelected = selects.some(({ selection }) => {
        if (typeof selection !== 'string') {
          return false;
        }

        return (
          selection === sortColumn ||
          selection === validatedSortField ||
          selection.endsWith(`.${validatedSortField}`)
        );
      });

      if (!sortAlreadySelected) {
        queryBuilder.addSelect(sortColumn);
      }
    }
  }

  /**
   * Gets the entity name from repository metadata or returns a default value
   * @param repository The TypeORM repository
   * @param defaultName Default name to use if metadata is not available (default: 'Entity')
   * @returns The entity name from metadata or the default name
   */
  private static getEntityName<T extends ObjectLiteral>(
    repository: Repository<T> | undefined,
    defaultName: string = 'Entity',
  ): string {
    return repository?.metadata?.name || defaultName;
  }

  /**
   * Gets all column names from entity metadata
   * @param repository The TypeORM repository
   * @returns Array of column property names
   */
  private static getEntityColumns<T extends ObjectLiteral>(
    repository: Repository<T>,
  ): string[] {
    return repository.metadata.columns.map(col => col.propertyName);
  }

  /**
   * Gets all relation id property names from entity metadata (RelationId decorator)
   * @param repository The TypeORM repository
   * @returns Array of relation id property names
   */
  private static getEntityRelationIds<T extends ObjectLiteral>(
    repository: Repository<T>,
  ): string[] {
    return repository.metadata.relationIds.map(
      relationId => relationId.propertyName,
    );
  }

  /**
   * Gets all relation names from entity metadata
   * @param repository The TypeORM repository
   * @returns Array of relation property names
   */
  private static getEntityRelations<T extends ObjectLiteral>(
    repository: Repository<T>,
  ): string[] {
    return repository.metadata.relations.map(relation => relation.propertyName);
  }

  /**
   * Validates that a field exists in the entity and throws BadRequestException if not
   * @param repository The TypeORM repository
   * @param fieldName The field name to validate
   * @throws BadRequestException if field doesn't exist in the entity
   */
  private static validateFieldExists<T extends ObjectLiteral>(
    repository: Repository<T>,
    fieldName: string,
  ): void {
    const resolvedEntityName = this.getEntityName(repository);
    const entityColumns = this.getEntityColumns(repository);

    if (!entityColumns.includes(fieldName)) {
      throw new BadRequestException(
        `Field '${fieldName}' does not exist in ${resolvedEntityName} entity. Available fields: ${entityColumns.join(', ')}`,
      );
    }
  }

  /**
   * Validates that multiple fields exist in the entity and returns only valid ones
   * @param repository The TypeORM repository
   * @param fieldNames Array of field names to validate
   * @param errorMessagePrefix Prefix for error message (e.g., "fields", "sensitive fields")
   * @returns Array of valid field names
   * @throws BadRequestException if any field doesn't exist in the entity
   */
  private static validateFieldsExist<T extends ObjectLiteral>(
    repository: Repository<T>,
    fieldNames: string[],
    errorMessagePrefix: string = 'fields',
  ): string[] {
    const resolvedEntityName = this.getEntityName(repository);
    const entityColumns = this.getEntityColumns(repository);
    const entityRelationIds = this.getEntityRelationIds(repository);
    const validEntityFields = Array.from(
      new Set([...entityColumns, ...entityRelationIds]),
    );

    // Validate that all requested fields exist in the entity
    const invalidFields = fieldNames.filter(
      field => !validEntityFields.includes(field),
    );

    if (invalidFields.length > 0) {
      throw new BadRequestException(
        `The following ${errorMessagePrefix} are not valid for ${resolvedEntityName}: ${invalidFields.join(', ')}`,
      );
    }

    // Return only the valid fields
    return fieldNames.filter(field => validEntityFields.includes(field));
  }
}

// Export individual functions for backward compatibility (if needed in the future)
export const checkConflictByFieldName =
  RepositoryUtils.checkConflictByFieldName.bind(RepositoryUtils);
export const getEntityByFieldName =
  RepositoryUtils.getEntityByFieldName.bind(RepositoryUtils);
export const getEntitiesByFieldName =
  RepositoryUtils.getEntitiesByFieldName.bind(RepositoryUtils);
export const validateEntityExists =
  RepositoryUtils.validateEntityExists.bind(RepositoryUtils);
export const validateEntitiesExist =
  RepositoryUtils.validateEntitiesExist.bind(RepositoryUtils);
export const validateEntityRelations =
  RepositoryUtils.validateEntityRelations.bind(RepositoryUtils);
export const validateEntitySortField =
  RepositoryUtils.validateEntitySortField.bind(RepositoryUtils);
export const validateEntitySensitiveFields =
  RepositoryUtils.validateEntitySensitiveFields.bind(RepositoryUtils);
export const validateEntityFields =
  RepositoryUtils.validateEntityFields.bind(RepositoryUtils);
export const save = RepositoryUtils.save.bind(RepositoryUtils);
export const update = RepositoryUtils.update.bind(RepositoryUtils);
export const getEntityByQueryBuilder =
  RepositoryUtils.getEntityByQueryBuilder.bind(RepositoryUtils);
export const getEntitiesByQueryBuilder =
  RepositoryUtils.getEntitiesByQueryBuilder.bind(RepositoryUtils);
export const applyFieldSelection =
  RepositoryUtils.applyFieldSelection.bind(RepositoryUtils);
export const applySensitiveFields =
  RepositoryUtils.applySensitiveFields.bind(RepositoryUtils);
export const applyManyToOneIdFilter =
  RepositoryUtils.applyManyToOneIdFilter.bind(RepositoryUtils);
export const applyRelations =
  RepositoryUtils.applyRelations.bind(RepositoryUtils);
export const applyActiveFilter =
  RepositoryUtils.applyActiveFilter.bind(RepositoryUtils);
export const applyPagination =
  RepositoryUtils.applyPagination.bind(RepositoryUtils);
export const applySorting = RepositoryUtils.applySorting.bind(RepositoryUtils);
