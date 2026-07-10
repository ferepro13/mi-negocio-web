/** Tipos mínimos para Edge Functions (Deno runtime en Supabase). */
declare namespace Deno {
  function serve(handler: (request: Request) => Response | Promise<Response>): void

  namespace env {
    function get(key: string): string | undefined
  }
}
