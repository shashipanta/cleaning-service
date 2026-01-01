export abstract class BaseException extends Error {
    abstract readonly statusCode: number;
    abstract readonly errorCode: string;

    constructor(message: string, public readonly context?: any) {
        super(message);
    }
}