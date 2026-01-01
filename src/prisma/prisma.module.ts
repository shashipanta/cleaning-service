import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import { PrismaEngineService } from './prisma.engine.service.js';


@Module({
  providers: [PrismaService, PrismaEngineService],
  exports: [PrismaService],
})
export class PrismaModule {}
