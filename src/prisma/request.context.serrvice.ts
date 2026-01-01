import { Injectable, Scope } from "@nestjs/common";

@Injectable({ scope: Scope.REQUEST })
export class RequestContext {
    public user?: { id: string; email: string };

    setUser(user: { id: string; email: string }) {
        this.user = user;
    }
}