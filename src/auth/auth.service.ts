import { Injectable, UnauthorizedException } from '@nestjs/common';
import { RegisterUserDto } from './dto/register-user.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { CryptoService } from './crypto.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly cryptoService: CryptoService,
  ) { }

  async login(loginDto: LoginDto): Promise<{ accessToken: string }> {
    const foundUser = await this.prisma.client.user.findUnique({
      where: { email: loginDto.email },
    });

    if (!foundUser || !foundUser.password) {
      throw new UnauthorizedException('User not found or invalid credentials');
    }

    // todo(sp): add bcrypt configuration options from env
    const match = await this.cryptoService.comparePasswords(loginDto.password, foundUser.password);
    if (!match) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: foundUser.id,
      email: foundUser.email,
      jti: crypto.randomUUID(),
    };

    // if additional information is needed in the token, add here
    const accessToken = this.jwt.sign(payload);

    return { accessToken };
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

    return this.prisma.client.user.create({
      data: registerUserData,
    });
  }
}
