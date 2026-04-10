import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import axios from 'axios';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { OmnilockGetCredentialsUseCase } from '../../../../shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import {
  OmnilockGetClientHotelInfoDto,
  OmnilockGetClientHotelInfoResponseDto,
} from './omnilock-get-client-hotel-info.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockGetClientHotelInfoUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getOmnilockCredentialsUseCase: OmnilockGetCredentialsUseCase,
  ) {}

  async execute(
    omnilockGetClientHotelInfoDto: OmnilockGetClientHotelInfoDto,
  ): Promise<{ data: OmnilockGetClientHotelInfoResponseDto }> {
    // INPUT DESTRUCTURE

    const { omnilockServiceUrl } = omnilockGetClientHotelInfoDto;
    let { clientId, clientSecret } = omnilockGetClientHotelInfoDto;

    // Retrieve tenant information
    const tenant = this.requestContext.tenant;

    // Retrieve Omnilock service URL from tenant
    const effectiveOmnilockServiceUrl =
      omnilockServiceUrl || tenant.omnilockServiceUrl;

    if (!effectiveOmnilockServiceUrl) {
      throw new BadRequestException(
        'Omnilock service URL not found on tenant.',
      );
    }

    // Destructuring DTO fields.
    if (!clientId || !clientSecret) {
      const { data: omnilockCredentials } =
        await this.getOmnilockCredentialsUseCase.execute({});
      if (
        omnilockCredentials?.omnilockClientId &&
        omnilockCredentials?.omnilockClientSecret
      ) {
        clientId = omnilockCredentials.omnilockClientId;
        clientSecret = omnilockCredentials.omnilockClientSecret;
      } else {
        throw new BadRequestException(
          'Failed to retrieve Omnilock credentials.',
        );
      }
    }

    // Construct the request URL
    /*
     * This flow uses axios directly instead of the shared Omnilock HTTP client
     * because it authenticates with clientId/clientSecret (no access token).
     * The shared client assumes token-based auth and always injects clientId/token
     * parameters, which is not desired for this endpoint.
     */
    const url = `${effectiveOmnilockServiceUrl}/api/clients/hotelInfo?clientId=${clientId}&clientSecret=${clientSecret}`;

    try {
      // Send request to Omnilock API
      const response =
        await axios.get<OmnilockGetClientHotelInfoResponseDto>(url);

      return { data: response.data };
    } catch (error) {
      // Extract error details
      const statusCode = error.response?.status || 500;
      const responseData: OmnilockGetClientHotelInfoResponseDto = {
        ...(error.response?.data || {}),
      };
      const response = responseData;
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      // Log error details

      // Throw appropriate error
      if (statusCode === 401) {
        throw new BadRequestException(
          response?.error?.message || 'Unauthorized access.',
        );
      }

      throw new BadRequestException(exceptionMessage);
    }
  }
}
