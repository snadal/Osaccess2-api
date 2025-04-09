import { Injectable } from '@nestjs/common';
import { GetKeyListDto } from './get-key-list.dto';

@Injectable()
export class GetKeyListUseCase {
  constructor() {}

  async execute(getKeyListDto: GetKeyListDto): Promise<any> {}
}
