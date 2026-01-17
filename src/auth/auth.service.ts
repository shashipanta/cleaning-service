import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

import { CryptoService } from './crypto.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterUserDto } from './dto/register-user.dto.js';

import { SessionCreateInput } from 'generated/prisma/models.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly cryptoService: CryptoService,
  ) { }

  async login(loginDto: LoginDto, req: Request): Promise<{ accessToken: string, refreshToken: string }> {

    const foundUser = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
    });

    // for auditing in PrismaService
    // (this.prismaService.prisma as any).request.actorId = foundUser?.id ?? null;

    // 1. Validate user credentials
    if (!foundUser || !foundUser.password) {
      throw new UnauthorizedException('User not found or invalid credentials');
    }

    // todo(sp): add bcrypt configuration options from env
    const ok = await this.cryptoService.comparePasswords(loginDto.password, foundUser.password);
    if (!ok) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 2. Create Refresh Token
    const rawRefreshToken = this.cryptoService.generateRefreshToken();
    const hashedRefreshToken = this.cryptoService.hashToken(rawRefreshToken);

    const refreshTokenTTLMs = this.cryptoService.getRefreshTokenTTLMs();
    console.log('TTL in ms:', refreshTokenTTLMs, typeof refreshTokenTTLMs);


    // 1. Create session with refresh token in one query ??
    const sessionCreateData: SessionCreateInput = {
      user: { connect: { id: foundUser.id } },
      tokens: {
        create: [
          {
            userId: foundUser.id,
            tokenHash: hashedRefreshToken,
            expiresAt: new Date(Date.now() + refreshTokenTTLMs), //  default is 14 days
          },
        ],
      },
      userAgent: req.headers['user-agent'] || null,
      ipAddress: req.ip,         // TODO: ensure req.ip is correct behind proxies
      deviceName: "Device name", // TODO: extract from user-agent
    };

    // 3. Create session
    const session = await this.prisma.session.create({
      data: sessionCreateData
    });


    // 4. Issue Access Token (JWT)
    const payload = {
      sub: foundUser.id,
      email: foundUser.email,
      sid: session.id,
      jti: crypto.randomUUID(),
    };

    // if additional information is needed in the token, add here
    const accessToken = this.jwt.sign(payload);



    return {
      accessToken,
      refreshToken: rawRefreshToken
    };
  }

  /** Rotate refresh token */
  async rotateRefreshToken() {
    // TODO
  }

  /** Revoke session (logout) */
  async revokeSession(sessionId: string) {
    await this.prisma.session.update({
      where: { id: sessionId },
      data: { revoked: true },
    });
  }

  async registerUser(registerUserDto: RegisterUserDto) {
    console.log('Registering user:', registerUserDto);
    const hashedPassword = await this.cryptoService.hashPassword(registerUserDto.password);

    // only add persistable fields
    const registerUserData = {
      email: registerUserDto.email,
      password: hashedPassword,
      provider: registerUserDto.provider || 'LOCAL',
    }

    return this.prisma.user.create({
      data: registerUserData,
    });
  }

  async getActiveUsers() {
    console.log("finding users in getActiveUsers");

    const allUsers = await this.prisma.user.findActive({});

    return allUsers;
  }
}
