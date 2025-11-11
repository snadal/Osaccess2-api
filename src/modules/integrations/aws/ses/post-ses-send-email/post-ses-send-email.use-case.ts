import { SendRawEmailCommand, SESClient } from '@aws-sdk/client-ses';
import { Inject, Injectable } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import {
  AWS_SES_ACCESS_KEY_ID,
  AWS_SES_REGION,
  AWS_SES_SECRET_ACCESS_KEY,
} from 'src/config';
import { PostSESSendEmailDto } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.dto';

@Injectable()
export class PostSESSendEmailUseCase {
  private sesClient: SESClient;

  constructor(@Inject(REQUEST) private readonly request: Request) {
    this.sesClient = new SESClient({
      region: AWS_SES_REGION,
      credentials: {
        accessKeyId: AWS_SES_ACCESS_KEY_ID,
        secretAccessKey: AWS_SES_SECRET_ACCESS_KEY,
      },
    });
  }

  async execute(postSESSendEmailDto: PostSESSendEmailDto): Promise<any> {
    try {
      const { to, subject, content } = postSESSendEmailDto;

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
      //console.log(`Email successfully sent to ${to}`);

      return { status: 'ok' };
    } catch {
      //console.error('Error sending email:', error);
      throw new Error('Failed to send email');
    }
  }
}
