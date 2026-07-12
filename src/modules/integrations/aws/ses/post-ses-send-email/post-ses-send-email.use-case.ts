import { SendRawEmailCommand, SESClient } from '@aws-sdk/client-ses';
import { Injectable, Scope } from '@nestjs/common';
import {
  AWS_SES_ACCESS_KEY_ID,
  AWS_SES_REGION,
  AWS_SES_SECRET_ACCESS_KEY,
} from 'src/config';
import { PostSESSendEmailDto } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.dto';

function formatSesError(error: unknown): string {
  if (error instanceof Error) {
    const awsError = error as Error & {
      Code?: string;
      name?: string;
      $metadata?: { httpStatusCode?: number };
    };
    const parts = [
      awsError.name,
      awsError.Code,
      awsError.message,
      awsError.$metadata?.httpStatusCode !== null &&
      awsError.$metadata?.httpStatusCode !== undefined
        ? `HTTP ${awsError.$metadata.httpStatusCode}`
        : undefined,
    ].filter(Boolean);

    return parts.join(' — ') || 'Failed to send email';
  }

  return String(error);
}

@Injectable({ scope: Scope.REQUEST })
export class PostSESSendEmailUseCase {
  private sesClient: SESClient;

  constructor() {
    this.sesClient = new SESClient({
      region: AWS_SES_REGION,
      credentials: {
        accessKeyId: AWS_SES_ACCESS_KEY_ID,
        secretAccessKey: AWS_SES_SECRET_ACCESS_KEY,
      },
    });
  }

  async execute(
    postSESSendEmailDto: PostSESSendEmailDto,
  ): Promise<{ status: string }> {
    const { to, subject, content } = postSESSendEmailDto;

    try {
      // Default plain text message.
      const plainTextMessage =
        'This email requires an HTML-compatible email client.';

      // Construct the raw MIME email.
      const boundary = `----boundary${new Date().getTime()}`;

      const rawEmail = [
        `From: OSAccess 2.0 <do-not-reply@omnitecsystems.com>`,
        `To: ${to}`,
        `Subject: ${subject}`,
        `MIME-Version: 1.0`,
        `Content-Type: multipart/alternative; boundary="${boundary}"`,
        ``,
        `--${boundary}`,
        `Content-Type: text/plain; charset="UTF-8"`,
        `Content-Transfer-Encoding: 7bit`,
        ``,
        `${plainTextMessage}`, // Plain text version
        ``,
        `--${boundary}`,
        `Content-Type: text/html; charset="UTF-8"`,
        `Content-Transfer-Encoding: 7bit`,
        ``,
        `${content}`, // HTML version.
        ``,
        `--${boundary}--`,
      ].join('\r\n');

      const params = {
        RawMessage: { Data: Buffer.from(rawEmail) },
        Source: 'do-not-reply@omnitecsystems.com',
        Destinations: [to],
      };

      await this.sesClient.send(new SendRawEmailCommand(params));

      return { status: 'ok' };
    } catch (error) {
      throw new Error(formatSesError(error));
    }
  }
}
