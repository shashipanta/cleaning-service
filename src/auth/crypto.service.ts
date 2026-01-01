import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from 'bcrypt';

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
}