import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { GetOmnilockLockListDto } from './get-omnilock-lock-list.dto';
import { PostLogUseCase } from 'src/modules/core/log/commands/post-log/post-log.use-case';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { OMNILOCK_SERVICE_URL } from 'src/config';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockLockListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly postLogUseCase: PostLogUseCase,
  ) {}

  async execute(getOmnilockLockListDto: GetOmnilockLockListDto): Promise<any> {
    const now = Date.now();

    // Destructuring DTO fields.
    const { clientId, token } = getOmnilockLockListDto;

    // Validate required fields.
    if (!clientId || !token) {
      throw new BadRequestException('Missing clientId or token');
    }

    // Construct the URL.
    const url = `${OMNILOCK_SERVICE_URL}/api/lock/list?clientId=${clientId}&token=${token}`;

    const queryObject = new URL(url).searchParams;
    const query = {};
    queryObject.forEach((value, key) => {
      query[key] = value;
    });

    try {
      // Make the request to Omnilock API.
      const response = await axios.get(url);

      // Save success log.
      await this.postLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: response.config.method.toUpperCase(),
        url: url.split('?')[0],
        statusCode: response.status,
        query,
        body: this.request.body,
        response: response.data,
        exception: null,
        responseTime: (Date.now() - now).toString() + 'ms',
      });

      // Return the response data.
      return response.data;
    } catch (error) {
      // Extract relevant error information
      const statusCode = error.response?.status || 500;
      const responseData = error.response?.data || error.message;
      const exceptionMessage = error.response?.statusText || error.message;

      // Save error log.
      await this.postLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: 'GET',
        url: url.split('?')[0],
        statusCode,
        message: responseData.error.message,
        query,
        body: this.request.body,
        response: responseData,
        exception: exceptionMessage,
        responseTime: (Date.now() - now).toString() + 'ms',
      });

      // Propagate the error.
      if (statusCode === 401) {
        throw new BadRequestException(responseData.error.message);
      }

      throw error;
    }
  }
}
