declare namespace Deno {
    export interface Env {
        get(key: string): string | undefined;
    }
    export const env: Env;
    export function serve(handler: (request: Request) => Promise<Response> | Response): void;
    export function serve(options: { port?: number; handler: (request: Request) => Promise<Response> | Response }): void;
}
