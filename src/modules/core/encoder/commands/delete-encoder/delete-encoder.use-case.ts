import { Injectable } from '@nestjs/common';
import { PutEncoderUseCase } from 'src/modules/core/encoder/commands/put-encoder/put-encoder.use-case';

/**
 * This use case is used to delete an existing encoder.
 * Performs a soft delete by marking the encoder as inactive.
 * Internally uses PutEncoderUseCase for the update.
 */
@Injectable()
export class DeleteEncoderUseCase {
  constructor(private readonly putEncoderUseCase: PutEncoderUseCase) {}

  async execute(id: number): Promise<{ message: string }> {
    // Use PutEncoderUseCase to perform soft delete (isActive: false)
    await this.putEncoderUseCase.execute({
      id,
      isActive: false,
    });

    return {
      message: `Encoder with ID ${id} has been successfully deleted.`,
    };
  }
}
