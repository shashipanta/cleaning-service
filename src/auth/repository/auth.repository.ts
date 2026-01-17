import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";


@Injectable()
export class AuthRepository {
    constructor(private prisma: PrismaService) {

    }
}