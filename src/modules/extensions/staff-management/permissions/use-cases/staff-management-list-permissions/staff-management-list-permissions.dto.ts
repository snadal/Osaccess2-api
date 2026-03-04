import { ListPermissionDto } from 'src/modules/core/permissions/use-cases/list-permission/list-permission.dto';

// DTO específico de la extensión para listar permisos de staff-management.
// Reutiliza todos los filtros de ListPermissionDto.
export class StaffManagementListPermissionsDto extends ListPermissionDto {}
