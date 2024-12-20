import { IsString } from "class-validator";


class PostHotelCheckoutDto{

    @IsPostgresqlId()
    @IsString()
    userId: PostgreSqlID;
    
}