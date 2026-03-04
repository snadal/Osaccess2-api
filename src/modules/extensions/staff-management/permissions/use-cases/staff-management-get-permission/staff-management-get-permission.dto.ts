import { GetPermissionDto } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.dto';

// DTO específico de la extensión para obtener un permiso de staff-management.
// Reutiliza todos los campos de GetPermissionDto.
export class StaffManagementGetPermissionDto extends GetPermissionDto {}
