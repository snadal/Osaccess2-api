import { DeletePermissionDto } from 'src/modules/core/permissions/use-cases/delete-permission/delete-permission.dto';

// DTO específico de la extensión para eliminar permisos de staff-management.
// Reutiliza todos los campos de DeletePermissionDto.
export class StaffManagementDeletePermissionDto extends DeletePermissionDto {}
