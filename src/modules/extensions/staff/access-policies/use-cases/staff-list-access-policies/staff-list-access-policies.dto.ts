import { ListAccessPolicyDto } from 'src/modules/core/access/access-policies/use-cases/list-access-policy/list-access-policy.dto';

// DTO específico de la extensión para listar permisos de staff.
// Reutiliza todos los filtros de ListAccessPolicyDto.
export class StaffListAccessPoliciesDto extends ListAccessPolicyDto {}
