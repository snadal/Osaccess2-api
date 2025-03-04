import { Injectable } from '@nestjs/common';
import { GetOmnilockSigninTokenDto } from './get-omnilock-signin-token.dto';
import { RENT_AND_PASS_SERVICE_URL } from 'src/config';
import axios from 'axios';

@Injectable()
export class GetOmnilockSigninTokenUseCase {
  async execute(
    getOmnilockSigninTokenDto: GetOmnilockSigninTokenDto,
  ): Promise<any> {
    try {
      /* console.log(
        'GetOmnilockSigninTokenUseCase with getOmnilockSigninTokenDto:',
        getOmnilockSigninTokenDto,
      ); */

      // Descructure DTO fields.
      const { clientId, clientSecret, username, password } =
        getOmnilockSigninTokenDto;

      // Validate the required fields.
      if (!clientId || !clientSecret || !username || !password) {
        throw new Error('Missing required fields');
      }

      // Construct the URL.
      const url = `${RENT_AND_PASS_SERVICE_URL}/api/signin/token?clientId=${clientId}&clientSecret=${clientSecret}&username=${username}&password=${password}`;

      // Make the request.
      const response = await axios.get(url);

      // Return the response data.
      return response.data;
    } catch (error) {
      console.error(error);
      return { error: error };
    }
  }
}
