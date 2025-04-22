import { IsEnum, IsOptional, IsString } from "class-validator";
import { CommonGetListExtendDto } from "src/modules/core/common/dto-extend/common-get-list-extend.dto";

export class GetTenantListDto extends CommonGetListExtendDto  {
    
    @IsOptional()
    @IsString()
    fields?: string;

    @IsOptional()
    @IsEnum([['true', 'false']])
    avoidNull?: 'true' | 'false'

    @IsOptional()
    @IsString()
    include?: string; 
}