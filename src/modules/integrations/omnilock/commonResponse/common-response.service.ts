import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios, { AxiosResponse } from 'axios';
import { Request } from 'express';
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';

export interface OmnilockResponseData {
  [key: string]: any;
}

export interface OmnilockErrorResponse {
  errcode?: number;
  errmsg?: string;
  description?: string;
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };
}

export interface OmnilockApiResponse<T = OmnilockResponseData> {
  data?: T;
  errcode?: number;
  errmsg?: string;
  description?: string;
  error?: {
    statusCode: number;
    message: string;
    name?: string;
    code?: string;
  };
}

@Injectable({ scope: Scope.REQUEST })
export class OmnilockCommonResponseService {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
  ) {}

  /**
   * Obtiene credenciales de Omnilock si no están disponibles
   */
  async ensureCredentials(
    clientId?: string,
    token?: string,
  ): Promise<{
    clientId: string;
    token: string;
  }> {
    if (!clientId || !token) {
      const credentials = await this.getOmnilockCredentialsUseCase.execute({
        doLogin: true,
      });
      if (credentials?.clientId && credentials?.access_token) {
        return {
          clientId: credentials.clientId,
          token: credentials.access_token,
        };
      } else {
        throw new Error('Failed to retrieve Omnilock credentials.');
      }
    }
    return { clientId, token };
  }

  /**
   * Construye URL base para endpoints de Omnilock
   */
  getOmnilockBaseUrl(): string {
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new Error('Tenant not found on request.');
    }

    const omnilockServiceUrl = tenant.omnilockServiceUrl;
    if (!omnilockServiceUrl) {
      throw new Error('Omnilock service URL not found on tenant.');
    }

    return omnilockServiceUrl;
  }

  /**
   * Maneja respuestas GET para endpoints de Gateway
   */
  async handleGatewayGetResponse<T = OmnilockResponseData>(
    url: string,
    query: Record<string, any>,
    expectedDataKey?: string,
  ): Promise<{ data: T }> {
    const now = Date.now();

    try {
      const response = await axios.get<OmnilockApiResponse<T>>(url);

      await this.postHttpLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: 'GET',
        url: url.split('?')[0],
        statusCode: response.status,
        query,
        body: this.request.body,
        response: JSON.stringify(response.data),
        exception: null,
        responseTime: `${Date.now() - now}ms`,
      });

      return this.validateAndFormatResponse<T>(response, expectedDataKey);
    } catch (error) {
      return this.handleError(error, url, query, now);
    }
  }

  /**
   * Maneja respuestas PUT para endpoints de Gateway
   */
  async handleGatewayPutResponse<T = OmnilockResponseData>(
    url: string,
    formData: string,
    query: Record<string, any>,
    expectedDataKey?: string,
  ): Promise<{ data: T }> {
    const now = Date.now();

    try {
      const response = await axios.put<OmnilockApiResponse<T>>(url, formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
          ...(this.request.headers.authorization && {
            Authorization: this.request.headers.authorization,
          }),
        },
      });

      await this.postHttpLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: 'PUT',
        url: url.split('?')[0],
        statusCode: response.status,
        query,
        body: this.request.body,
        response: JSON.stringify(response.data),
        exception: null,
        responseTime: `${Date.now() - now}ms`,
      });

      return this.validateAndFormatResponse<T>(response, expectedDataKey);
    } catch (error) {
      return this.handleError(error, url, query, now);
    }
  }

  /**
   * Valida y formatea la respuesta de Omnilock
   */
  private validateAndFormatResponse<T>(
    response: AxiosResponse<OmnilockApiResponse<T>>,
    expectedDataKey?: string,
  ): { data: T } {
    const payload = response.data;

    // Validar si la respuesta contiene un error (formato 1: errcode/errmsg)
    if (payload?.errcode && payload.errcode !== 0) {
      throw new Error(payload.errmsg || 'Omnilock API error');
    }

    // Validar si la respuesta contiene un error (formato 2: error object)
    if (payload?.error) {
      throw new Error(payload.error.message || 'Omnilock API error');
    }

    // Validar que la respuesta tenga los datos esperados
    if (!response.data || typeof response.data !== 'object') {
      throw new Error('Invalid response format from Omnilock API');
    }

    // Si se especifica una clave esperada, extraer solo esos datos
    if (expectedDataKey && payload[expectedDataKey]) {
      return { data: payload[expectedDataKey] };
    }

    // Retornar toda la respuesta como data
    return { data: payload as T };
  }

  /**
   * Maneja errores de manera consistente
   */
  private async handleError(
    error: any,
    url: string,
    query: Record<string, any>,
    startTime: number,
  ): Promise<never> {
    const statusCode = error.response?.status || 500;
    const responseData = error.response?.data || {};
    const exceptionMessage =
      error.response?.statusText || error.message || 'Unknown error';

    // Determinar el mensaje de error basado en el formato
    let errorMessage = exceptionMessage;
    if (responseData?.errmsg) {
      errorMessage = responseData.errmsg;
    } else if (responseData?.error?.message) {
      errorMessage = responseData.error.message;
    }

    await this.postHttpLogUseCase.execute({
      direction: 'outgoing',
      source: 'omnilock',
      method: 'GET',
      url: url.split('?')[0],
      statusCode,
      message: errorMessage,
      query,
      body: this.request.body,
      response: JSON.stringify(responseData),
      exception: exceptionMessage,
      responseTime: `${Date.now() - startTime}`,
    });

    throw new Error(exceptionMessage);
  }
}
