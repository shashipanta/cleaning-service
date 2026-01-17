import pino from 'pino';
import { Injectable, Scope, Inject } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

interface RequestWithActor extends Request {
    correlationId?: string;
    user?: { id: string; email: string };
}

@Injectable()
export class LoggerService {
  private readonly logger;

  constructor(@Inject(REQUEST) private readonly request: RequestWithActor) {
    const isDev = process.env.NODE_ENV !== 'production';
    this.logger = pino(
      {
        level: isDev ? 'debug' : 'info',
        base: { service: 'cleaning-service', correlationId: request.headers['x-correlation-id'] ?? null },
        timestamp: () => `,"time":"${new Date().toISOString()}"`,
      },
      isDev
        ? pino.transport({
            target: 'pino-pretty',
            options: { colorize: true, translateTime: 'SYS:standard', ignore: 'pid,hostname' },
          })
        : undefined
    );
  }

  info(msg: string, extra?: Record<string, any>) {
    this.logger.info(extra ?? {}, msg);
  }

  error(msg: string, extra?: Record<string, any>) {
    this.logger.error(extra ?? {}, msg);
  }
  
  debug(msg: string, extra?: Record<string, any>) {
    this.logger.debug(extra ?? {}, msg);
  }

  prismaQuery(model: string, 
    action: string, 
    args: any, 
    sql?: string,
    params?: string,
    duration?: number,
    correlationId?: string,
    actorId?: string | null) {
    this.logger.info(
      {
        model,
        action,
        args,
        sql,
        duration,
        correlationId: correlationId ?? this.request['x-correlation-id'],
        actorId: actorId ?? this.request['actorId'] ?? this.request.user?.id ?? null,
      },
      `Prisma ${action} on ${model}`
    );
  }
}
