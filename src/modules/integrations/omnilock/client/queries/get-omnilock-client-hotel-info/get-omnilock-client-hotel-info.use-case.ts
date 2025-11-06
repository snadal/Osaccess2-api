import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { GetOmnilockClientHotelInfoDto } from 'src/modules/integrations/omnilock/client/queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.dto';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';

import { GetOmnilockClientHotelInfoResponseData } from '../../../common/omnilock-build-response';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockClientHotelInfoUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
  ) {}

  async execute(
    getOmnilockClientHotelInfoDto: GetOmnilockClientHotelInfoDto,
  ): Promise<GetOmnilockClientHotelInfoResponseData> {
    // INPUT DESTRUCTURE

    const { omnilockServiceUrl } = getOmnilockClientHotelInfoDto;
    let { clientId, clientSecret } = getOmnilockClientHotelInfoDto;

    // Retrieve tenant information
    const tenant = this.request.tenant;

    // Retrieve Omnilock service URL from tenant.
    const effectiveOmnilockServiceUrl =
      omnilockServiceUrl || tenant.omnilockServiceUrl;

    if (!effectiveOmnilockServiceUrl) {
      throw new BadRequestException(
        'Omnilock service URL not found on tenant.',
      );
    }

    // Destructuring DTO fields.
    if (!clientId || !clientSecret) {
      const omnilockCredentials =
        await this.getOmnilockCredentialsUseCase.execute({});
      if (omnilockCredentials?.clientId && omnilockCredentials?.clientSecret) {
        clientId = omnilockCredentials.clientId;
        clientSecret = omnilockCredentials.clientSecret;
      } else {
        throw new BadRequestException(
          'Failed to retrieve Omnilock credentials.',
        );
      }
    }

    // Construct the request URL
    const url = `${effectiveOmnilockServiceUrl}/api/clients/hotelInfo?clientId=${clientId}&clientSecret=${clientSecret}`;

    const query = Object.fromEntries(new URL(url).searchParams.entries());

    try {
      // Send request to Omnilock API
      const response =
        await axios.get<GetOmnilockClientHotelInfoResponseData>(url);

      return response.data;
    } catch (error) {
      // Extract error details
      const statusCode = error.response?.status || 500;
      const responseData = error.response?.data || {};
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      // Log error details

      // Throw appropriate error
      if (statusCode === 401) {
        throw new BadRequestException(
          responseData?.error?.message || 'Unauthorized access.',
        );
      }

      throw new BadRequestException(exceptionMessage);
    }
  }
}
