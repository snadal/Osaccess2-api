import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import type { Repository } from 'typeorm';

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
 */
export class RepositoryUtils {
  /**
   * Checks if an entity with the given name already exists
   * Throws ConflictException if found, otherwise continues silently
   * @param repository The TypeORM repository
   * @param name The name to check for conflicts
   * @param entityName The name of the entity for error messages (optional)
   * @param nameField The field name to search in (default: 'name')
   * @param logger Optional logger instance for error logging
   * @throws ConflictException if entity with name already exists
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Check if distributor name already exists
   * RepositoryUtils.checkNameConflict(
   *   this.distributorRepository,
   *   'Distributor ABC',
   *   'Distributor',
   *   'name',
   *   this.logger
   * );
   * // Throws: "Distributor with name 'Distributor ABC' already exists"
   */
  static async checkNameConflict<T>(
    repository: Repository<T>,
    name: string,
    entityName: string = 'Entity',
    nameField: string = 'name',
    logger?: any,
  ): Promise<void> {
    try {
      const whereCondition = { [nameField]: name } as any;
      const existingEntity = await repository.findOne({
        where: whereCondition,
      });

      if (existingEntity) {
        throw new ConflictException(
          `${entityName} with ${nameField} '${name}' already exists.`,
        );
      }
    } catch (error) {
      // If it's already a ConflictException, re-throw it
      if (error instanceof ConflictException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.checkNameConflict - Database operation failed for ${entityName} name conflict check`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error checking ${entityName} name conflict`,
      );
    }
  }

  /**
   * Checks if an entity with the given email already exists
   * Throws ConflictException if found, otherwise continues silently
   * @param repository The TypeORM repository
   * @param email The email to check for conflicts
   * @param entityName The name of the entity for error messages (optional)
   * @param emailField The field name to search in (default: 'email')
   * @param logger Optional logger instance for error logging
   * @throws ConflictException if entity with email already exists
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Check if user email already exists
   * RepositoryUtils.checkEmailConflict(
   *   this.userRepository,
   *   'user@example.com',
   *   'User',
   *   'email',
   *   this.logger
   * );
   * // Throws: "User with email 'user@example.com' already exists"
   */
  static async checkEmailConflict<T>(
    repository: Repository<T>,
    email: string,
    entityName: string = 'Entity',
    emailField: string = 'email',
    logger?: any,
  ): Promise<void> {
    try {
      const whereCondition = { [emailField]: email } as any;
      const existingEntity = await repository.findOne({
        where: whereCondition,
      });

      if (existingEntity) {
        throw new ConflictException(
          `${entityName} with ${emailField} '${email}' already exists.`,
        );
      }
    } catch (error) {
      // If it's already a ConflictException, re-throw it
      if (error instanceof ConflictException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.checkEmailConflict - Database operation failed for ${entityName} email conflict check`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error checking ${entityName} email conflict`,
      );
    }
  }

  /**
   * Validates if an entity with the given ID exists and returns it
   * Throws NotFoundException if not found
   * @param repository The TypeORM repository
   * @param id The ID to search for
   * @param entityName The name of the entity for error messages (optional)
   * @param idField The field name to search in (default: 'id')
   * @param logger Optional logger instance for error logging
   * @returns The found entity
   * @throws NotFoundException if entity with ID not found
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Validate and get user by ID
   * const user = await RepositoryUtils.validateAndGetEntity(
   *   this.userRepository,
   *   123,
   *   'User',
   *   'id',
   *   this.logger
   * );
   * // Returns: User entity or throws NotFoundException
   */
  static async validateAndGetEntity<T>(
    repository: Repository<T>,
    id: number | string,
    entityName: string = 'Entity',
    idField: string = 'id',
    logger?: any,
  ): Promise<T> {
    try {
      const whereCondition = { [idField]: id } as any;
      const entity = await repository.findOne({
        where: whereCondition,
      });

      if (!entity) {
        throw new NotFoundException(
          `${entityName} with ${idField} '${id}' not found.`,
        );
      }

      return entity;
    } catch (error) {
      // If it's already a NotFoundException, re-throw it
      if (error instanceof NotFoundException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.validateAndGetEntity - Database operation failed for ${entityName} validation`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(`Error validating ${entityName}`);
    }
  }

  /**
   * Validates if multiple entities with given IDs exist and returns them
   * Throws NotFoundException if any entity is not found
   * @param repository The TypeORM repository
   * @param ids Array of IDs to search for
   * @param entityName The name of the entity for error messages (optional)
   * @param idField The field name to search in (default: 'id')
   * @param logger Optional logger instance for error logging
   * @returns Array of found entities
   * @throws NotFoundException if any entity with ID not found
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Validate and get multiple users by IDs
   * const users = await RepositoryUtils.validateAndGetEntities(
   *   this.userRepository,
   *   [1, 2, 3],
   *   'User',
   *   'id',
   *   this.logger
   * );
   * // Returns: Array of User entities or throws NotFoundException
   */
  static async validateAndGetEntities<T>(
    repository: Repository<T>,
    ids: Array<number | string>,
    entityName: string = 'Entity',
    idField: string = 'id',
    logger?: any,
  ): Promise<T[]> {
    if (ids.length === 0) {
      return [];
    }

    try {
      const whereCondition = { [idField]: { In: ids } } as any;
      const entities = await repository.find({
        where: whereCondition,
      });

      if (entities.length !== ids.length) {
        const foundIds = entities.map(entity => (entity as any)[idField]);
        const missingIds = ids.filter(id => !foundIds.includes(id));
        throw new NotFoundException(
          `${entityName}s with ${idField}s [${missingIds.join(', ')}] not found.`,
        );
      }

      return entities;
    } catch (error) {
      // If it's already a NotFoundException, re-throw it
      if (error instanceof NotFoundException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.validateAndGetEntities - Database operation failed for ${entityName} validation`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(`Error validating ${entityName}s`);
    }
  }

  /**
   * Checks if an entity with the given ID exists (without returning it)
   * Throws NotFoundException if not found
   * @param repository The TypeORM repository
   * @param id The ID to search for
   * @param entityName The name of the entity for error messages (optional)
   * @param idField The field name to search in (default: 'id')
   * @param logger Optional logger instance for error logging
   * @throws NotFoundException if entity with ID not found
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Check if user exists
   * await RepositoryUtils.validateEntityExists(
   *   this.userRepository,
   *   123,
   *   'User',
   *   'id',
   *   this.logger
   * );
   * // Throws NotFoundException if user doesn't exist
   */
  static async validateEntityExists<T>(
    repository: Repository<T>,
    id: number | string,
    entityName: string = 'Entity',
    idField: string = 'id',
    logger?: any,
  ): Promise<void> {
    try {
      const whereCondition = { [idField]: id } as any;
      const count = await repository.count({
        where: whereCondition,
      });

      if (count === 0) {
        throw new NotFoundException(
          `${entityName} with ${idField} '${id}' not found.`,
        );
      }
    } catch (error) {
      // If it's already a NotFoundException, re-throw it
      if (error instanceof NotFoundException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.validateEntityExists - Database operation failed for ${entityName} validation`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(`Error validating ${entityName}`);
    }
  }

  /**
   * Checks if multiple entities with given IDs exist (without returning them)
   * Throws NotFoundException if any entity is not found
   * @param repository The TypeORM repository
   * @param ids Array of IDs to search for
   * @param entityName The name of the entity for error messages (optional)
   * @param idField The field name to search in (default: 'id')
   * @param logger Optional logger instance for error logging
   * @throws NotFoundException if any entity with ID not found
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Check if multiple users exist
   * await RepositoryUtils.validateEntitiesExist(
   *   this.userRepository,
   *   [1, 2, 3],
   *   'User',
   *   'id',
   *   this.logger
   * );
   * // Throws NotFoundException if any user doesn't exist
   */
  static async validateEntitiesExist<T>(
    repository: Repository<T>,
    ids: Array<number | string>,
    entityName: string = 'Entity',
    idField: string = 'id',
    logger?: any,
  ): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    try {
      const whereCondition = { [idField]: { In: ids } } as any;
      const count = await repository.count({
        where: whereCondition,
      });

      if (count !== ids.length) {
        throw new NotFoundException(
          `Some ${entityName}s with ${idField}s [${ids.join(', ')}] not found.`,
        );
      }
    } catch (error) {
      // If it's already a NotFoundException, re-throw it
      if (error instanceof NotFoundException) {
        throw error;
      }

      // Otherwise, it's a database error
      const logMessage = `RepositoryUtils.validateEntitiesExist - Database operation failed for ${entityName} validation`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(`Error validating ${entityName}s`);
    }
  }

  /**
   * Finds an entity by name and returns it, or null if not found
   * Does not throw exceptions, returns null if not found
   * @param repository The TypeORM repository
   * @param name The name to search for
   * @param nameField The field name to search in (default: 'name')
   * @param logger Optional logger instance for error logging
   * @returns The found entity or null
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Find distributor by name
   * const distributor = await RepositoryUtils.findByName(
   *   this.distributorRepository,
   *   'Distributor ABC',
   *   'name',
   *   this.logger
   * );
   * // Returns: Distributor entity or null
   */
  static async findByName<T>(
    repository: Repository<T>,
    name: string,
    nameField: string = 'name',
    logger?: any,
  ): Promise<T | null> {
    try {
      const whereCondition = { [nameField]: name } as any;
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
   * @param repository The TypeORM repository
   * @param ids Array of IDs to search for
   * @param idField The field name to search in (default: 'id')
   * @param logger Optional logger instance for error logging
   * @returns Array of found entities (may be less than requested)
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Find users by IDs
   * const users = await RepositoryUtils.findByIds(
   *   this.userRepository,
   *   [1, 2, 3],
   *   'id',
   *   this.logger
   * );
   * // Returns: Array of found User entities (may be less than 3)
   */
  static async findByIds<T>(
    repository: Repository<T>,
    ids: Array<number | string>,
    idField: string = 'id',
    logger?: any,
  ): Promise<T[]> {
    if (ids.length === 0) {
      return [];
    }

    try {
      const whereCondition = { [idField]: { In: ids } } as any;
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
   * @param repository The TypeORM repository
   * @param entity The entity to save
   * @param operation The operation being performed (e.g., 'creating', 'updating')
   * @param entityName The name of the entity for error messages (optional)
   * @param logger Optional logger instance for error logging
   * @returns The saved entity
   * @throws InternalServerErrorException if save operation fails
   *
   * @example
   * // Save a new cluster with error handling
   * const savedCluster = await RepositoryUtils.save(
   *   this.clusterRepository,
   *   clusterEntity,
   *   'creating',
   *   'cluster',
   *   this.logger
   * );
   */
  static async save<T>(
    repository: Repository<T>,
    entity: T,
    operation: string,
    entityName: string = 'entity',
    logger?: any,
  ): Promise<T> {
    try {
      return await repository.save(entity);
    } catch (error) {
      const logMessage = `RepositoryUtils.save - Database save failed for ${operation} ${entityName}`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(
        `Error ${operation} ${entityName}`,
      );
    }
  }

  /**
   * Executes a query builder with proper error handling
   * Provides consistent error logging and exception handling for complex queries
   * @param queryBuilder The TypeORM query builder
   * @param entityName The name of the entity for error messages (optional)
   * @param logger Optional logger instance for error logging
   * @returns The found entity or null
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Execute a complex query with error handling
   * const cluster = await RepositoryUtils.get(
   *   queryBuilder,
   *   'cluster',
   *   this.logger
   * );
   */
  static async get<T>(
    queryBuilder: any,
    entityName: string = 'entity',
    logger?: any,
  ): Promise<T | null> {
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
   * @param queryBuilder The TypeORM query builder
   * @param entityName The name of the entity for error messages (optional)
   * @param logger Optional logger instance for error logging
   * @returns Array with entities and total count [entities[], total]
   * @throws InternalServerErrorException if database operation fails
   *
   * @example
   * // Execute a list query with error handling
   * const [clusters, total] = await RepositoryUtils.list(
   *   queryBuilder,
   *   'cluster',
   *   this.logger
   * );
   */
  static async list<T>(
    queryBuilder: any,
    entityName: string = 'entity',
    logger?: any,
  ): Promise<[T[], number]> {
    try {
      return await queryBuilder.getManyAndCount();
    } catch (error) {
      const logMessage = `RepositoryUtils.list - Database query failed for ${entityName}`;

      logger?.error?.(logMessage, error);

      throw new InternalServerErrorException(`Error retrieving ${entityName}s`);
    }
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
