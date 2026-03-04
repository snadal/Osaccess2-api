import { UpdatePermissionDto } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.dto';

// DTO específico de la extensión para actualizar permisos de staff-management.
// Reutiliza todos los campos de UpdatePermissionDto.
export class StaffManagementUpdatePermissionDto extends UpdatePermissionDto {}
