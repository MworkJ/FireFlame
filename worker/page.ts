const style = 'body{margin:0;min-height:100svh;display:grid;place-content:center;gap:20px;padding:24px;background:#0b0c0e;color:#fff;font:18px/1.5 system-ui,sans-serif}h1{margin:0;font-size:36px;line-height:1.1;letter-spacing:-.03em}p{margin:0;color:#c9ccd1}a{color:#fff}button{min-height:56px;padding:0 24px;border:0;border-radius:10px;background:#fff;color:#0b0c0e;font:600 18px system-ui,sans-serif;cursor:pointer}'

// A small page in the site's look. Only pass text written in the code, never what a visitor typed.
export const page = (status: number, title: string, body: string) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>${style}</style></head><body><h1>${title}</h1>${body}</body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' } },
  )
