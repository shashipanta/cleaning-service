import { Controller, Post, Req } from "@nestjs/common";
import { PrismaService } from "./prisma/prisma.service.js";

@Controller("/test")
export class TestController {
  // Test controller implementation

  constructor(private readonly prisma: PrismaService) {}

  @Post()
  async create(@Req() req: Request) {
    return this.prisma.client.user.create({
        data: {
            email: `test${Date.now()}@example.com`,
            name: "Test User",
        }
    })
  }
}