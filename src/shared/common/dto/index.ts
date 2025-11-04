/**
 * Common DTOs Export Module
 *
 * Provides common DTOs for shared use across the application:
 * - CommonPaginationDto: Standard pagination parameters
 * - CommonResponseDto: Standard response format
 * - CommonListResponseDto: Standard list response format
 * - CommonSingleResponseDto: Standard single item response format
 * - CommonDeleteResponseDto: Standard delete response format
 * - CommonRestoreResponseDto: Standard restore response format
 */

export { CommonPaginationDto } from './common-pagination.dto';
export {
  CommonDeleteResponseDto,
  CommonListResponseDto,
  CommonResponseDto,
  CommonRestoreResponseDto,
  CommonSingleResponseDto,
  DeleteResponseDto,
  RestoreResponseDto,
} from './common-response.dto';
