import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { SYSTEM_USER_ID } from '../common/constants/super.user.js';
import { PrismaEngineService } from './prisma.engine.service.js';

interface AuthenticatedRequest extends Request {
  user?: { id: string; email: string };
}

type Auditable = {
  createdBy?: string;
  lastModifiedBy?: string;
}

@Injectable({ scope: Scope.REQUEST })
export class PrismaService {
  readonly client;

  constructor(
    private readonly engine: PrismaEngineService,
    @Inject(REQUEST) private readonly request: AuthenticatedRequest,
  ) {
    this.client = this.engine.engine.$extends({
      name: 'audit',
      query: {
        $allModels: {
          async create({ args, query }) {
            const userId = request.user?.id ?? SYSTEM_USER_ID;
            const data = args.data as Auditable;
            console.log('Creating with user ID:', userId);
            console.log('Create args before modification:', args);
            if (data) {
              data.createdBy = userId;
              data.lastModifiedBy = userId;
            }
            return query(args);
          },
          async update({ args, query }) {
            const userId = request.user?.id ?? SYSTEM_USER_ID;
            const data = args.data as Auditable;
            console.log('Creating with user ID:', userId);
            console.log('Create args before modification:', args);
            if (data) {
              data.createdBy = userId;
              data.lastModifiedBy = userId;
            }
            return query(args);
          },
        },
      },
    });
  }
}


