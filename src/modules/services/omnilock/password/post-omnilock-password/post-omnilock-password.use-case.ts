import { Injectable, Scope, NotFoundException } from '@nestjs/common';

import { PostOmnilockPasswordDto } from './post-omnilock-password.dto';
import axios from 'axios';
import { RENT_AND_PASS_SERVICE_URL } from 'src/config';

@Injectable({ scope: Scope.REQUEST })
export class PostOmnilockPasswordUseCase {
  constructor() {}

  async execute(
    postOmnilockPasswordDto: PostOmnilockPasswordDto,
  ): Promise<any> {
    try {
      /* console.log(
        'PostOmnilockPasswordUseCase with postOmnilockPasswordDto:',
        postOmnilockPasswordDto,
      ); */

      // Descructure DTO fields.
      const {
        clientId,
        token,
        ID,
        password,
        name,
        startDate,
        endDate,
        type,
        reference,
      } = postOmnilockPasswordDto;

      // Validate the required fields.
      if (
        !clientId ||
        !token ||
        !ID ||
        !password ||
        !startDate ||
        !endDate ||
        !type
      ) {
        throw new NotFoundException(
          'Missing required fields. Please provide all required fields.',
        );
      }

      // Construct the URL.
      const url = `${RENT_AND_PASS_SERVICE_URL}/api/password`;

      // Make the request.
      const response = await axios.post(url, postOmnilockPasswordDto, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
      });

      // Return the response data.
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}
