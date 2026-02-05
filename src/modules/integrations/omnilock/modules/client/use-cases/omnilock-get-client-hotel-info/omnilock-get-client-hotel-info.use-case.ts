import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import {
  OmnilockGetClientHotelInfoDto,
  OmnilockGetClientHotelInfoResponseData,
} from 'src/modules/integrations/omnilock/modules/client/use-cases/omnilock-get-client-hotel-info/omnilock-get-client-hotel-info.dto';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockGetClientHotelInfoUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: OmnilockGetCredentialsUseCase,
  ) {}

  async execute(
    omnilockGetClientHotelInfoDto: OmnilockGetClientHotelInfoDto,
  ): Promise<{ data: OmnilockGetClientHotelInfoResponseData }> {
    // INPUT DESTRUCTURE

    const { omnilockServiceUrl } = omnilockGetClientHotelInfoDto;
    let { clientId, clientSecret } = omnilockGetClientHotelInfoDto;

    // Retrieve tenant information
    const tenant = this.request.tenant;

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
        await axios.get<OmnilockGetClientHotelInfoResponseData>(url);

      return { data: response.data };
    } catch (error) {
      // Extract error details
      const statusCode = error.response?.status || 500;
      const responseData: OmnilockGetClientHotelInfoResponseData = {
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
