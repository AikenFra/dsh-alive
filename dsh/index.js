// dsh-alive: zero-token online status for the DeepSeek Harness web UI.
// Exposes GET /dsh-alive/ping — a process-local endpoint that answers
// immediately without any LLM call, so the browser can poll it for free.
export const name = 'dsh-alive'
export const inject = []

export function apply(ctx, config = {}) {
  if (typeof ctx.inject === 'function') {
    ctx.inject(['webServer'], (scope) => {
      scope.webServer.register({
        kind: 'exact',
        path: '/dsh-alive/ping',
        handler: async (req, res) => {
          res.writeHead(200, {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store',
          })
          res.end(JSON.stringify({ ok: true, ts: Date.now() }))
        },
      })
    })
  }
}
