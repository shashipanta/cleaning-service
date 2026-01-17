import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Prisma, PrismaClient } from "../../generated/prisma/client.js";
import { activeApiExtension, softDeleteExtension } from "./prisma.audit.extension.js";
import { createPrismaAdapter } from "./prisma.driver.js";
import { getRequestContext } from "./../common/context/request.context.js";

import { format } from 'sql-formatter';


@Injectable()
export class PrismaProvider extends PrismaClient
    implements OnModuleInit, OnModuleDestroy {

    private static initialized = false;
    private readonly logger = new Logger(PrismaProvider.name);

    constructor() {
        const adapter = createPrismaAdapter();

        // create client
        super({
            adapter,
            log: [
                { level: 'query', emit: 'event' },
                { level: 'error', emit: 'event' },
                { level: 'info', emit: 'event' },
                { level: 'warn', emit: 'event' },
            ],
        });

        // Listen to query events


        this.logger.log("PrismaProvider initialized");

        this.attachEventListeners(this);

    }

    async onModuleInit() {
        if (!PrismaProvider.initialized) {
            await this.$connect();

            this.logger.log("PrismaProvider connected to database");
            PrismaProvider.initialized = true;
        }
    }

    async onModuleDestroy() {
        await this.$disconnect();
        PrismaProvider.initialized = false;
        this.logger.log("PrismaProvider disconnected from database");
    }

    withExtensions() {
        return this
            .$extends(activeApiExtension)
            .$extends(softDeleteExtension);
    }

    withLogging() {
        (this as any).$on('query', (event: Prisma.QueryEvent) => {
            console.log(`[Prisma Query] ${event.query} \n Params: ${event.params} \n Duration: ${event.duration}ms`);
        });
    }

    private attachEventListeners(client: PrismaClient) {
        (this as any).$on('query', (event: Prisma.QueryEvent) => {
            const ctx = getRequestContext();      // Context got from AsyncLocalStorage

            const formattedSql = format(event.query, { language: 'postgresql' });
            let params;
            try { params = JSON.parse(event.params); }
            catch { params = event.params; }

            // Optional: interpolate into query for readability
            let prettySql = event.query;
            if (params && Array.isArray(params)) {
                params.forEach((p, i) => {
                    const value = typeof p === 'string' ? `'${p}'` : p;
                    prettySql = prettySql.replace(`$${i + 1}`, value);
                });
            }

            this.logger.log('\n' + this.prettySql(event.query));
            this.logger.log(event.params);
        });

        // Error logs
        (this as any).$on('error', (event: Prisma.LogEvent) => {
            const ctx = getRequestContext();

            this.logger.error('[Prisma Error]', {
                message: event.message,
                target: event.target,
                timestamp: event.timestamp,
                actorId: ctx?.actorId,
                correlationId: ctx?.correlationId
            });
        });

        // Info / warning
        (this as any).$on('info', (event: Prisma.LogEvent) => {
            const ctx = getRequestContext();

            this.logger.log('[Prisma Info]', {
                message: event.message,
                target: event.target,
                actorId: ctx?.actorId,
                correlationId: ctx?.correlationId
            });

        });


        (this as any).$on('warn', (event: Prisma.LogEvent) => {
            const ctx = getRequestContext();

            this.logger.warn('[Prisma Warn]', {
                message: event.message,
                target: event.target,
                actorId: ctx?.actorId,
                correlationId: ctx?.correlationId
            });
        });
    }

    prettySql(rawSql: string) {
        // remove "public". prefix and double quotes
        const cleaned = rawSql.replace(/"public"\./g, '').replace(/"/g, '');
        return format(cleaned, { language: 'postgresql' });
    }

}


