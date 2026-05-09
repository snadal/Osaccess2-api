import { GetAccessPolicyDto } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.dto';

// DTO específico de la extensión para obtener un permiso de staff.
// Reutiliza todos los campos de GetAccessPolicyDto.
export class StaffGetAccessPolicyDto extends GetAccessPolicyDto {}
