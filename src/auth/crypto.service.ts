import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from "node:crypto";


@Injectable()
export class CryptoService {

    constructor(private config: ConfigService) { }

    private getRounds(): number {
        return this.config.get<number>('BCRYPT_ROUNDS') || 10;
    }

    hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, this.getRounds());
    }

    comparePasswords(password: string, hashedPassword: string): Promise<boolean> {
        return bcrypt.compare(password, hashedPassword);
    }

    /** For refresh token hashing */
    hashToken(token: string): string {
        return createHash('sha256').update(token).digest('hex');
    }

    generateRefreshToken(): string {
        return randomBytes(64).toString('base64url');
    }

    getRefreshTokenTTLMs(): number {
        const ttlString = this.config.get<string>('JWT_REFRESH_TTL') || '10d';
        console.log('Refresh token TTL days:', ttlString);
        const ttlMs = this.parseTTL(ttlString)
        return ttlMs
    }

    parseTTL(ttl: string): number {
        const match = /^(\d+)([smhd])$/.exec(ttl);
        if (!match) throw new Error(`Invalid TTL format: ${ttl}`);

        const value = parseInt(match[1], 10);
        const unit = match[2];

        switch (unit.toLowerCase()) {
            case 's': return value * 1000;
            case 'm': return value * 60 * 1000;
            case 'h': return value * 60 * 60 * 1000;
            case 'd': return value * 24 * 60 * 60 * 1000;
            default: throw new Error(`Unsupported TTL unit: ${unit}`);
        }
    }

}