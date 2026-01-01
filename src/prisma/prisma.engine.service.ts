import { Injectable } from "@nestjs/common";

import { createPrismaAdapter } from "./prisma.driver.js";
import { PrismaClient } from "../../generated/prisma/client.js"

@Injectable()
export class PrismaEngineService {
  readonly engine: PrismaClient;

  constructor() {
    this.engine = new PrismaClient({
      adapter: createPrismaAdapter(),
    });
  }

  // async enableShutdownHooks(app: INestApplication) {
  //   this.engine.$on('beforeExit', async () => {
  //     await app.close();
  //   });
  // }
}
