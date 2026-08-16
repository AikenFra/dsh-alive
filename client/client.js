// dsh-alive web client: an always-visible online indicator in the
// conversation header. Polls the process-local /dsh-alive/ping endpoint
// every 15s — no LLM, no tokens.
window.__ModuleLoader__.load({ id: 'dsh-alive', factory: (require) => {
  var module = { exports: {} }
  var exports = module.exports
  Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })
  const react = require('react')

  const NS = 'dsh-alive'
  const name = 'dsh-alive'
  const inject = ['slots']
  const PING_INTERVAL = 15000

  function OnlineDot() {
    const [status, setStatus] = react.useState('checking')
    react.useEffect(() => {
      let alive = true
      const tick = async () => {
        try {
          const r = await fetch('/dsh-alive/ping', { cache: 'no-store' })
          if (alive) setStatus(r.ok ? 'online' : 'offline')
        } catch (e) {
          if (alive) setStatus('offline')
        }
      }
      tick()
      const timer = setInterval(tick, PING_INTERVAL)
      return () => { alive = false; clearInterval(timer) }
    }, [])

    const st = {
      wrap: { display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', padding: '2px 10px', borderRadius: '10px', background: 'rgba(128,128,128,0.14)', cursor: 'default' },
      dot: { width: '8px', height: '8px', borderRadius: '50%', display: 'inline-block' },
      online: { background: '#22c55e', boxShadow: '0 0 6px #22c55e88' },
      offline: { background: '#ef4444', boxShadow: '0 0 6px #ef444488' },
      checking: { background: '#f59e0b' },
    }
    const map = { online: '在线', offline: '离线', checking: '检测中…' }
    return react.createElement('span', { style: st.wrap, title: 'DeepSeek 服务状态（每 15 秒自动检测，不消耗 token）' },
      react.createElement('span', { style: { ...st.dot, ...st[status] } }),
      ' ' + (map[status] || ''),
    )
  }

  function apply(ctx) {
    ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
      name: 'conversation.session.header.utilities',
      id: 'dsh-alive',
      order: 999,
      label: () => '在线状态',
      locale: NS,
    }, OnlineDot))
  }

  return { name, inject, apply }
}})
