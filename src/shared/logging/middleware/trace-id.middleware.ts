import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TraceIdMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Use existing traceId from header or generate a new one
      const existingTraceId = req.headers['x-trace-id'] as string;
      (req as any).traceId = existingTraceId || uuidv4();

      next();
    } catch (error) {
      next(error);
    }
  }
}
