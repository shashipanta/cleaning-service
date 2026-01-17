import { Global, Module } from '@nestjs/common';

import { PrismaService } from './prisma.service.js';
import { LoggerService } from '../common/services/logger.service.js';
import { PrismaProvider } from './prisma.provider.js';


@Global()
@Module({
  providers: [PrismaService, LoggerService, PrismaProvider],
  exports: [PrismaService],
})
export class PrismaModule {}
