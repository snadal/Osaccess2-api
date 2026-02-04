import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { OSADMIN_SERVICE_URL } from "src/config";
import axios, { AxiosError } from 'axios';



@Injectable()
export class OSAdminListOsaccessDefaultEmailTemplatesUseCase {
    private readonly logger = new Logger(OSAdminListOsaccessDefaultEmailTemplatesUseCase.name);
    constructor() {

    }

    async execute(
    ): Promise<any> {
        try {
            // INPUT DESTRUCTURE
            // URL
            const url = `${OSADMIN_SERVICE_URL}/api/v1/osaccess-default-email-templates`;

            // EXECUTE REQUEST
            const response = await axios.get(url);

            // RESPONSE VALIDATION

            return response.data;
        } catch (error: any) {
            // Specific axios error handling
            if (axios.isAxiosError(error)) {
                const axiosError = error as AxiosError;

                this.logger.error('Axios Error Details:', {
                    status: axiosError.response?.status,
                    statusText: axiosError.response?.statusText,
                    data: axiosError.response?.data,
                    url: axiosError.config?.url,
                    method: axiosError.config?.method,
                    headers: axiosError.config?.headers,
                    requestData: axiosError.config?.data,
                });

                // If the error has a server response, propagate that information with the original code
                if (axiosError.response?.data) {
                    const statusCode =
                        axiosError.response.status || HttpStatus.INTERNAL_SERVER_ERROR;
                    throw new HttpException(
                        {
                            message: 'Error from OSAdminService',
                            originalError: axiosError.response.data,
                            status: axiosError.response.status,
                            url: axiosError.config?.url,
                        },
                        statusCode,
                    );
                }

                // If it's a network or timeout error
                if (
                    axiosError.code === 'ECONNREFUSED' ||
                    axiosError.code === 'ENOTFOUND'
                ) {
                    throw new HttpException(
                        {
                            message: 'OSAdminService is not available',
                            error: axiosError.message,
                            code: axiosError.code,
                        },
                        HttpStatus.SERVICE_UNAVAILABLE,
                    );
                }

                // Generic axios error
                throw new HttpException(
                    {
                        message: 'Request to OSAdminService failed',
                        error: axiosError.message,
                        status: axiosError.response?.status,
                    },
                    axiosError.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
                );
            }

            // If it's not an axios error, propagate the original error
            throw error;
        }
    }
}
