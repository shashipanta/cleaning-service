import { ArgumentsHost, Catch, ExceptionFilter } from "@nestjs/common";
import { BaseException } from "../exceptions/base.exception.js";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        let status: number;
        let errorResponse: any;

        console.error('Exception caught by GlobalExceptionFilter:', exception);

        if (exception instanceof BaseException) {
            status = exception.statusCode;
            errorResponse = {
                statusCode: exception.statusCode,
                errorCode: exception.errorCode,
                message: exception.message,
                timestamp: new Date().toISOString(),
            };
        }

        // Handle other exception types (e.g., built-in HTTP exceptions)
    }
}