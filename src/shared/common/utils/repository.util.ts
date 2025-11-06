import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import type { Repository } from 'typeorm';

/**
 * Base options interface for repository operations
 */
export interface BaseRepositoryOptions {
  /** Optional logger instance for error logging */
  logger?: any;
}

/**
 * Parameters interface for checkNameConflict operation
 */
export interface CheckNameConflictParams<T> extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The name to check for conflicts */
  name: string;
  /** The field name to search in (default: 'name') */
  fieldName?: string;
}

/**
 * Parameters interface for checkEmailConflict operation
 */
export interface CheckEmailConflictParams<T> extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The email to check for conflicts */
  email: string;
  /** The field name to search in (default: 'email') */
  fieldName?: string;
}

/**
 * Parameters interface for validateAndGetEntity operation
 */
export interface ValidateAndGetEntityParams<T> extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The ID to search for */
  id: number | string;
  /** The field name to search in (default: 'id') */
  fieldName?: string;
}

/**
 * Parameters interface for validateAndGetEntities operation
 */
export interface ValidateAndGetEntitiesParams<T> extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** Array of IDs to search for */
  ids: Array<number | string>;
  /** The field name to search in (default: 'id') */
  fieldName?: string;
}

/**
 * Parameters interface for validateEntityExists operation
 */
export interface ValidateEntityExistsParams<T> extends BaseRepositoryOptions {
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
export interface ValidateEntitiesExistParams<T> extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** Array of IDs to search for */
  ids: Array<number | string>;
  /** The field name to search in (default: 'id') */
  fieldName?: string;
}

/**
 * Parameters interface for findByName operation
 */
export interface FindByNameParams<T> {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The name to search for */
  name: string;
  /** The field name to search in (default: 'name') */
  fieldName?: string;
  /** Optional logger instance for error logging */
  logger?: any;
}

/**
 * Parameters interface for findByIds operation
 */
export interface FindByIdsParams<T> {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** Array of IDs to search for */
  ids: Array<number | string>;
  /** The field name to search in (default: 'id') */
  fieldName?: string;
  /** Optional logger instance for error logging */
  logger?: any;
}

/**
 * Parameters interface for save operation
 */
export interface SaveParams<T> extends BaseRepositoryOptions {
  /** The TypeORM repository */
  repository: Repository<T>;
  /** The entity to save */
  entity: T;
  /** The operation being performed (e.g., 'creating', 'updating', 'deleting') */
  operation: string;
}

/**
 * Parameters interface for get operation
 */
export interface GetParams extends BaseRepositoryOptions {
  /** The TypeORM query builder */
  queryBuilder: any;
}

/**
 * Parameters interface for list operation
 */
export interface ListParams extends BaseRepositoryOptions {
  /** The TypeORM query builder */
  queryBuilder: any;
}

/**
 * RepositoryUtils Class
 *
 * Centralized repository utilities for common database operations
 * Provides methods for conflict checking, entity validation, and existence verification
 *
 * Features:
 * - Name conflict detection for entities
 * - Entity existence validation with ID return
 * - Bulk entity validation
 * - Customizable error messages
 * - Support for different entity types
 * - Automatic entity name detection from repository metadata
 */
export class RepositoryUtils {
  /**
   * Checks if an entity with the given name already exists
   * Throws ConflictException if found, otherwise continues silently
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.name The name to check for conflicts
   * @param params.fieldName The field name to search in (default: 'name')
   * @param params.logger Optional logger instance for error logging
   * @throws ConflictException if entity with name already exists
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Check if distributor name already exists
   * RepositoryUtils.checkNameConflict({
   *   repository: this.distributorRepository,
   *   name: 'Distributor ABC',
   *   fieldName: 'name',
   *   logger: this.logger
   * });
   * // Throws: "Distributor with name 'Distributor ABC' already exists"
   */
  static async checkNameConflict<T>(
    params: CheckNameConflictParams<T>,
  ): Promise<void> {
    const { repository, name, fieldName = 'name', logger } = params;

    const resolvedEntityName = this.getEntityName(repository);

    try {
      const whereCondition = { [fieldName]: name } as any;
      const existingEntity = await repository.findOne({
        where: whereCondition,
      });

      if (existingEntity) {
        throw new ConflictException(
          `${resolvedEntityName} with ${fieldName} '${name}' already exists.`,
        );
      }
    } catch (error) {
      // If it's already a ConflictException, re-throw it
      if (error instanceof ConflictException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.checkNameConflict - Database operation failed for ${resolvedEntityName} name conflict check`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error checking ${resolvedEntityName} name conflict`,
      );
    }
  }

  /**
   * Checks if an entity with the given email already exists
   * Throws ConflictException if found, otherwise continues silently
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.email The email to check for conflicts
   * @param params.fieldName The field name to search in (default: 'email')
   * @param params.logger Optional logger instance for error logging
   * @throws ConflictException if entity with email already exists
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Check if user email already exists
   * RepositoryUtils.checkEmailConflict({
   *   repository: this.userRepository,
   *   email: 'user@example.com',
   *   fieldName: 'email',
   *   logger: this.logger
   * });
   * // Throws: "User with email 'user@example.com' already exists"
   */
  static async checkEmailConflict<T>(
    params: CheckEmailConflictParams<T>,
  ): Promise<void> {
    const { repository, email, fieldName = 'email', logger } = params;

    const resolvedEntityName = this.getEntityName(repository);

    try {
      const whereCondition = { [fieldName]: email } as any;
      const existingEntity = await repository.findOne({
        where: whereCondition,
      });

      if (existingEntity) {
        throw new ConflictException(
          `${resolvedEntityName} with ${fieldName} '${email}' already exists.`,
        );
      }
    } catch (error) {
      // If it's already a ConflictException, re-throw it
      if (error instanceof ConflictException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.checkEmailConflict - Database operation failed for ${resolvedEntityName} email conflict check`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error checking ${resolvedEntityName} email conflict`,
      );
    }
  }

  /**
   * Validates if an entity with the given ID exists and returns it
   * Throws NotFoundException if not found
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.id The ID to search for
   * @param params.fieldName The field name to search in (default: 'id')
   * @param params.logger Optional logger instance for error logging
   * @returns The found entity
   * @throws NotFoundException if entity with ID not found
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Validate and get user by ID
   * const user = await RepositoryUtils.validateAndGetEntity({
   *   repository: this.userRepository,
   *   id: 123,
   *   fieldName: 'id',
   *   logger: this.logger
   * });
   * // Returns: User entity or throws NotFoundException
   */
  static async validateAndGetEntity<T>(
    params: ValidateAndGetEntityParams<T>,
  ): Promise<T> {
    const { repository, id, fieldName = 'id', logger } = params;

    const resolvedEntityName = this.getEntityName(repository);

    try {
      const whereCondition = { [fieldName]: id } as any;
      const entity = await repository.findOne({
        where: whereCondition,
      });

      if (!entity) {
        throw new NotFoundException(
          `${resolvedEntityName} with ${fieldName} '${id}' not found.`,
        );
      }

      return entity;
    } catch (error) {
      // If it's already a NotFoundException, re-throw it
      if (error instanceof NotFoundException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.validateAndGetEntity - Database operation failed for ${resolvedEntityName} validation`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error validating ${resolvedEntityName}`,
      );
    }
  }

  /**
   * Validates if multiple entities with given IDs exist and returns them
   * Throws NotFoundException if any entity is not found
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.ids Array of IDs to search for
   * @param params.fieldName The field name to search in (default: 'id')
   * @param params.logger Optional logger instance for error logging
   * @returns Array of found entities
   * @throws NotFoundException if any entity with ID not found
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Validate and get multiple users by IDs
   * const users = await RepositoryUtils.validateAndGetEntities({
   *   repository: this.userRepository,
   *   ids: [1, 2, 3],
   *   fieldName: 'id',
   *   logger: this.logger
   * });
   * // Returns: Array of User entities or throws NotFoundException
   */
  static async validateAndGetEntities<T>(
    params: ValidateAndGetEntitiesParams<T>,
  ): Promise<T[]> {
    const { repository, ids, fieldName = 'id', logger } = params;

    const resolvedEntityName = this.getEntityName(repository);

    if (ids.length === 0) {
      return [];
    }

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
      // If it's already a NotFoundException, re-throw it
      if (error instanceof NotFoundException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.validateAndGetEntities - Database operation failed for ${resolvedEntityName} validation`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error validating ${resolvedEntityName}s`,
      );
    }
  }

  /**
   * Checks if an entity with the given ID exists (without returning it)
   * Throws NotFoundException if not found
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.id The ID to search for
   * @param params.fieldName The field name to search in (default: 'id')
   * @param params.logger Optional logger instance for error logging
   * @throws NotFoundException if entity with ID not found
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
  static async validateEntityExists<T>(
    params: ValidateEntityExistsParams<T>,
  ): Promise<void> {
    const { repository, id, fieldName = 'id', logger } = params;

    const resolvedEntityName = this.getEntityName(repository);

    try {
      const whereCondition = { [fieldName]: id } as any;
      const count = await repository.count({
        where: whereCondition,
      });

      if (count === 0) {
        throw new NotFoundException(
          `${resolvedEntityName} with ${fieldName} '${id}' not found.`,
        );
      }
    } catch (error) {
      // If it's already a NotFoundException, re-throw it
      if (error instanceof NotFoundException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.validateEntityExists - Database operation failed for ${resolvedEntityName} validation`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error validating ${resolvedEntityName}`,
      );
    }
  }

  /**
   * Checks if multiple entities with given IDs exist (without returning them)
   * Throws NotFoundException if any entity is not found
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.ids Array of IDs to search for
   * @param params.fieldName The field name to search in (default: 'id')
   * @param params.logger Optional logger instance for error logging
   * @throws NotFoundException if any entity with ID not found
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
  static async validateEntitiesExist<T>(
    params: ValidateEntitiesExistParams<T>,
  ): Promise<void> {
    const { repository, ids, fieldName = 'id', logger } = params;

    const resolvedEntityName = this.getEntityName(repository);

    if (ids.length === 0) {
      return;
    }

    try {
      const whereCondition = { [fieldName]: { In: ids } } as any;
      const count = await repository.count({
        where: whereCondition,
      });

      if (count !== ids.length) {
        throw new NotFoundException(
          `Some ${resolvedEntityName}s with ${fieldName}s [${ids.join(', ')}] not found.`,
        );
      }
    } catch (error) {
      // If it's already a NotFoundException, re-throw it
      if (error instanceof NotFoundException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.validateEntitiesExist - Database operation failed for ${resolvedEntityName} validation`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error validating ${resolvedEntityName}s`,
      );
    }
  }

  /**
   * Finds an entity by name and returns it, or null if not found
   * Does not throw exceptions, returns null if not found
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.name The name to search for
   * @param params.fieldName The field name to search in (default: 'name')
   * @param params.logger Optional logger instance for error logging
   * @returns The found entity or null
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Find distributor by name
   * const distributor = await RepositoryUtils.findByName({
   *   repository: this.distributorRepository,
   *   name: 'Distributor ABC',
   *   fieldName: 'name',
   *   logger: this.logger
   * });
   * // Returns: Distributor entity or null
   */
  static async findByName<T>(params: FindByNameParams<T>): Promise<T | null> {
    const { repository, name, fieldName = 'name', logger } = params;

    try {
      const whereCondition = { [fieldName]: name } as any;
      return await repository.findOne({
        where: whereCondition,
      });
    } catch (error) {
      const logMessage = `RepositoryUtils.findByName - Database operation failed for name search`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(`Error finding entity by name`);
    }
  }

  /**
   * Finds entities by IDs and returns them (including partial matches)
   * Does not throw exceptions, returns found entities only
   * @param params Parameters object
   * @param params.repository The TypeORM repository
   * @param params.ids Array of IDs to search for
   * @param params.fieldName The field name to search in (default: 'id')
   * @param params.logger Optional logger instance for error logging
   * @returns Array of found entities (may be less than requested)
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Find users by IDs
   * const users = await RepositoryUtils.findByIds({
   *   repository: this.userRepository,
   *   ids: [1, 2, 3],
   *   fieldName: 'id',
   *   logger: this.logger
   * });
   * // Returns: Array of found User entities (may be less than 3)
   */
  static async findByIds<T>(params: FindByIdsParams<T>): Promise<T[]> {
    const { repository, ids, fieldName = 'id', logger } = params;

    if (ids.length === 0) {
      return [];
    }

    try {
      const whereCondition = { [fieldName]: { In: ids } } as any;
      return await repository.find({
        where: whereCondition,
      });
    } catch (error) {
      const logMessage = `RepositoryUtils.findByIds - Database operation failed for ID search`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(`Error finding entities by IDs`);
    }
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
  static async save<T>(params: SaveParams<T>): Promise<T> {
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
   * const cluster = await RepositoryUtils.get({
   *   queryBuilder,
   *   logger: this.logger
   * });
   */
  static async get<T>(params: GetParams): Promise<T | null> {
    const { queryBuilder, logger } = params;
    const entityName =
      queryBuilder?.expressionMap?.mainAlias?.metadata?.name || 'Entity';

    try {
      return await queryBuilder.getOne();
    } catch (error) {
      const logMessage = `RepositoryUtils.get - Database query failed for ${entityName}`;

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
   * const [clusters, total] = await RepositoryUtils.list({
   *   queryBuilder,
   *   logger: this.logger
   * });
   */
  static async list<T>(params: ListParams): Promise<[T[], number]> {
    const { queryBuilder, logger } = params;
    const entityName =
      queryBuilder?.expressionMap?.mainAlias?.metadata?.name || 'Entity';

    try {
      return await queryBuilder.getManyAndCount();
    } catch (error) {
      const logMessage = `RepositoryUtils.list - Database query failed for ${entityName}`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(`Error retrieving ${entityName}s`);
    }
  }

  /**
   * Gets the entity name from repository metadata or returns a default value
   * @param repository The TypeORM repository
   * @param defaultName Default name to use if metadata is not available (default: 'Entity')
   * @returns The entity name from metadata or the default name
   */
  private static getEntityName<T>(
    repository: Repository<T> | undefined,
    defaultName: string = 'Entity',
  ): string {
    return repository?.metadata?.name || defaultName;
  }
}

// Export individual functions for backward compatibility (if needed in the future)
export const checkNameConflict =
  RepositoryUtils.checkNameConflict.bind(RepositoryUtils);
export const checkEmailConflict =
  RepositoryUtils.checkEmailConflict.bind(RepositoryUtils);
export const validateAndGetEntity =
  RepositoryUtils.validateAndGetEntity.bind(RepositoryUtils);
export const validateAndGetEntities =
  RepositoryUtils.validateAndGetEntities.bind(RepositoryUtils);
export const validateEntityExists =
  RepositoryUtils.validateEntityExists.bind(RepositoryUtils);
export const validateEntitiesExist =
  RepositoryUtils.validateEntitiesExist.bind(RepositoryUtils);
export const findByName = RepositoryUtils.findByName.bind(RepositoryUtils);
export const findByIds = RepositoryUtils.findByIds.bind(RepositoryUtils);
export const save = RepositoryUtils.save.bind(RepositoryUtils);
export const get = RepositoryUtils.get.bind(RepositoryUtils);
export const list = RepositoryUtils.list.bind(RepositoryUtils);
