import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { CryptoService } from './crypto.service.js';


@Module({
  imports: [
    PassportModule,
    PrismaModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        privateKey: config.getOrThrow('JWT_PRIVATE_KEY'),
        publicKey: config.getOrThrow('JWT_PUBLIC_KEY'),
        // secret: config.getOrThrow('JWT_SECRET'),
        signOptions: {
          algorithm: 'RS256',
          issuer: config.getOrThrow('JWT_ISSUER'),
          audience: config.getOrThrow('JWT_AUDIENCE'),
          expiresIn: config.getOrThrow('JWT_ACCESS_TTL'),
        },
        verifyOptions: {
          algorithms: ['RS256'],
          issuer: config.getOrThrow('JWT_ISSUER'),
          audience: config.getOrThrow('JWT_AUDIENCE'),
        }
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, CryptoService],
  exports: [AuthService],
})
export class AuthModule { }
