import { CreatePermissionDto } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.dto';

// DTO específico de la extensión para crear permisos de staff-management.
// Reutiliza todos los campos de CreatePermissionDto.
export class StaffManagementCreatePermissionDto extends CreatePermissionDto {}
