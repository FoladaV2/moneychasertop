type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogPayload {
    message: string;
    level: LogLevel;
    timestamp: string;
    context?: Record<string, unknown>;
    error?: Error | unknown;
}

const isProduction = process.env.NODE_ENV === 'production';

/**
 * Structured logger for MoneyChaser.
 * In development, it prints pretty logs to the console.
 * In production, it formats logs for cloud logging services (Vercel, Sentry, etc.)
 */
const log = (level: LogLevel, message: string, context?: Record<string, unknown>, error?: Error | unknown) => {
    const payload: LogPayload = {
        message,
        level,
        timestamp: new Date().toISOString(),
        context,
    };

    if (error) {
        payload.error = error instanceof Error
            ? { name: error.name, message: error.message, stack: error.stack }
            : error;
    }

    if (!isProduction) {
        const colors = {
            debug: '\x1b[34m', // Blue
            info: '\x1b[32m',  // Green
            warn: '\x1b[33m',  // Yellow
            error: '\x1b[31m', // Red
        };
        const reset = '\x1b[0m';

        console.log(
            `${colors[level]}[${level.toUpperCase()}]${reset} ${message}`,
            context ? '\nContext:' : '', context || '',
            error ? '\nError:' : '', error || ''
        );
    } else {
        // In production, we log as a single JSON line for better parsing in cloud logs
        console.log(JSON.stringify(payload));
    }
};

export const logger = {
    debug: (msg: string, ctx?: Record<string, unknown>) => log('debug', msg, ctx),
    info: (msg: string, ctx?: Record<string, unknown>) => log('info', msg, ctx),
    warn: (msg: string, ctx?: Record<string, unknown>) => log('warn', msg, ctx),
    error: (msg: string, ctx?: Record<string, unknown>, err?: Error | unknown) => log('error', msg, ctx, err),
};
