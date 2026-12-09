import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { api } from './auth.js'
const root = path.resolve('dist')
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
}
http
  .createServer((req, res) => {
    // Reject ambiguous paths before authorization and filesystem lookup.
    if (
      !/^\/(?!\/)/.test(req.url) ||
      /(?:\\|%|\/\/|\/\.{1,2}(?:\/|$))/.test(req.url.split('?')[0])
    ) {
      res.writeHead(400)
      return res.end()
    }
    return api(req, res, () => {
      const pathname = new URL(req.url, 'http://localhost').pathname
      const file = path.resolve(
        root,
        '.' + (path.extname(pathname) ? pathname : '/index.html'),
      )
      if (
        !file.startsWith(root + path.sep) ||
        !fs.existsSync(file) ||
        !fs.statSync(file).isFile()
      ) {
        res.writeHead(404)
        return res.end()
      }
      res.setHeader(
        'Content-Type',
        types[path.extname(file)] || 'application/octet-stream',
      )
      if (!res.hasHeader('Cache-Control'))
        res.setHeader('Cache-Control', 'no-cache')
      fs.createReadStream(file)
        .on('error', () => res.destroy())
        .pipe(res)
    })
  })
  .listen(Number(process.env.PORT || 5173))
