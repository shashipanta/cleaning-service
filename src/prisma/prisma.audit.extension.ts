import { Prisma } from "../../generated/prisma/client.js";
import { CleaningServiceRequestContext, getRequestContext } from "../common/context/request.context.js";


export const prismaAuditExtension = Prisma.defineExtension({
  name: 'audit',

  query: {
    $allModels: {
      async create({ model, args, query }) {
        const ctx = updateCleaningServiceRequestContext({
          model,
          args,
          action: 'create',
        });

        if (args.data && ctx?.actorId) {
          (args.data as any).createdBy = ctx.actorId;
          (args.data as any).lastModifiedBy = ctx.actorId;
        }

        return query(args);
      },

      async update({ model, args, query }) {
        const ctx = updateCleaningServiceRequestContext({
          model,
          args,
          action: 'update',
        });

        if (args.data && ctx?.actorId) {
          (args.data as any).lastModifiedBy = ctx.actorId;
        }

        return query(args);
      },
    },
  },

  model: {
    $allModels: {
      async delete(where, ctx) {
        const auditCtx = updateCleaningServiceRequestContext({
          model: ctx.$name,
          args: { where },
          action: 'delete',
        });

        return ctx.update({
          where,
          data: {
            deletedAt: new Date(),
            deletedBy: auditCtx?.actorId ?? null,
            status: 'INACTIVE',
          } as any,
        });
      },

      async deleteMany(args, ctx) {
        const auditCtx = updateCleaningServiceRequestContext({
          model: ctx.$name,
          args,
          action: 'deleteMany',
        });

        return ctx.updateMany({
          ...args,
          data: {
            deletedAt: new Date(),
            deletedBy: auditCtx?.actorId ?? null,
            status: 'INACTIVE',
          } as any,
        });
      },
    },
  },
});

// Soft Delete 
export const softDeleteExtension = Prisma.defineExtension({
  name: 'soft-delete',
  model: {
    $allModels: {
      async delete(where, ctx) {
        return ctx.update({
          where,
          data: {
            deletedAt: new Date(),
            status: 'INACTIVE',
          } as any,
        });
      },

      async deleteMany(args, ctx) {
        return ctx.updateMany({
          ...args,
          data: {
            deletedAt: new Date(),
            status: 'INACTIVE',
          }
        });
      },
    },
  },

  query: {
    $allModels: {
      async findMany({ args, query }) {
        args.where = { ...args.where, status: 'ACTIVE' };
        return query(args);
      },

      async findFirst({ args, query }) {
        args.where = { ...args.where, status: 'ACTIVE' };
        return query(args);
      },
    },
  },

});

// For Admin bypassing soft delete
export const softDeleteBypassExtension = Prisma.defineExtension({
  name: 'soft-delete-bypass',
  model: {
    $allModels: {
      async findMany({ args, query }) {
        const ctx = getRequestContext();

        if(!ctx || ctx.isAdmin) {
          return query(args);
        }

        args.where = {
          AND: [
            args.where ?? {},
            { status: 'ACTIVE' }
          ]
        };

        return query(args);
      },

      async findFirst({ args, query }) {
        const ctx = getRequestContext();

        if(!ctx || ctx.isAdmin) {
          return query(args);
        }

        args.where = {
          AND: [
            args.where ?? {},
            { status: 'ACTIVE' }
          ]
        };

        return query(args);
      },
    },
  },
});

// Tenant Isolation Extension
export const tenantIsolationExtension = Prisma.defineExtension({
  name: 'tenant-isolation',
  query:{
    $allModels: {
      async $allOperations({ args, query }) {
        const ctx = getRequestContext();

        if (!ctx?.tenantId) return query(args);
        if (ctx.isAdmin) return query(args);      // Admin sees all tenants

        // Inject tenant into WHERE clause
        if ('where' in args && args.where) {
          args.where = {
            AND: [
              args.where as any,
              { tenantId: ctx.tenantId } as any   // todo(sp): enforce type-safety here or do something about this
            ]
          };
        }

        // For create operations, set tenantId in data
        if ('data' in args && args.data) {
          (args.data as any).tenantId = ctx.tenantId;
        }

        return query(args);
      }
    }
  }
});

// type Delegate<T> = T extends { [K in keyof T]: infer D } ? D : never;

// Active filters v2
export const activeApiExtension = Prisma.defineExtension({
  name: 'active-api',

  model: {
    $allModels: {
      async findActive<T>(
        this: T,
        args: Prisma.Args<T, 'findFirst'>
      ): Promise<Prisma.Result<T, Prisma.Args<T, 'findFirst'>, 'findFirst'>> {

        const ctx = Prisma.getExtensionContext(this) as unknown as {
          findFirst: (args: Prisma.Args<T, 'findFirst'>) => Promise<any>
        };

        return ctx.findFirst({
          ...args,
          where: {
            AND: [
              args.where ?? {},
              { status: 'ACTIVE' }
            ]
          }
        });
      },

      async findManyActive<T>(
        this: T,
        args: Prisma.Args<T, 'findMany'>
      ): Promise<Prisma.Result<T, Prisma.Args<T, 'findMany'>, 'findMany'>> {

        const ctx = Prisma.getExtensionContext(this) as unknown as {
          findMany: (args: Prisma.Args<T, 'findMany'>) => Promise<any>
        };

        return ctx.findMany({
          ...args,
          where: {
            AND: [
              args.where ?? {},
              { status: 'ACTIVE' }
            ]
          }
        });
      },
    },
  },
});


export const existsExtension = Prisma.defineExtension({
  name: 'exists-extension',
  model: {
    $allModels: {
      async exists<T>(this: T, where: Prisma.Args<T, 'findFirst'>['where']): Promise<boolean> {
        const context = Prisma.getExtensionContext(this);
        const count = await context['count']({
          where,
          take: 1
        } as Prisma.Args<T, 'count'>);
        return count > 0;
      }
    },
  },
});

function updateCleaningServiceRequestContext({ model, args, action }): CleaningServiceRequestContext {
  const ctx: CleaningServiceRequestContext = getRequestContext() as CleaningServiceRequestContext;

  ctx.lastPrisma = {
    model,
    action,
    args
  }

  return ctx;
}