import { AsyncLocalStorage } from "node:async_hooks";

export interface CleaningServiceRequestContext {
    correlationId?: string;
    actorId?: string | null;

    ip?: string;
    userAgent?: string;
    
    lastPrisma?: {
        model: string
        action: string
        args: unknown
    };

    tenantId?: string;
    isAdmin?: boolean;
}

export const requestContext = new AsyncLocalStorage<CleaningServiceRequestContext>();

export const getRequestContext = () => requestContext.getStore();