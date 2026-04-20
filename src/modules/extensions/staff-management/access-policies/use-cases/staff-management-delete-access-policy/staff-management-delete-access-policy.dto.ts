import { DeleteAccessPolicyDto } from 'src/modules/core/access/access-policies/use-cases/delete-access-policy/delete-access-policy.dto';

// DTO específico de la extensión para eliminar permisos de staff-management.
// Reutiliza todos los campos de DeleteAccessPolicyDto.
export class StaffManagementDeleteAccessPolicyDto extends DeleteAccessPolicyDto {}
