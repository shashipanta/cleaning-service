import { Injectable, Logger, NestMiddleware } from "@nestjs/common";
import { v4 as uuidV4 } from "uuid";
import { requestContext } from "./request.context.js";

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {


 
  use(req: any, res: any, next: () => void) {
    const requestId =
      (req.headers['x-correlation-id'] as string) ?? uuidV4();

    res.setHeader('x-correlation-id', requestId);

    const logger = new Logger(RequestContextMiddleware.name);

    const contextObj = {
      correlationId: requestId,
      actorId: req.user?.id ?? null,
      tenantId: req.user?.tenantId ?? null,
      isAdmin: req.user?.roles?.includes('ADMIN') ?? false,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    };

    logger.log(`Request Context: ${JSON.stringify(contextObj)}`);

    requestContext.run(
      contextObj,
      next
    );
  }
}
