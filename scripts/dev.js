// Concurrent dev launcher: runs the Express API and the Vite dev server
// together in a single terminal, with prefixed, colorized output.
// Usage: npm start   (or: node scripts/dev.js)
import { spawn } from 'node:child_process'

const isWindows = process.platform === 'win32'
const npmExec = isWindows ? 'npm.cmd' : 'npm'

const children = []

function run(name, color, args) {
  const child = spawn(npmExec, ['run', ...args], {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: process.env,
    detached: !isWindows,
  })
  children.push(child)

  const prefix = `\x1b[${color}m[${name}]\x1b[0m `
  const pipe = (stream) => {
    let buffer = ''
    stream.on('data', (chunk) => {
      buffer += chunk.toString()
      const lines = buffer.split('\n')
      buffer = lines.pop()
      for (const line of lines) {
        process.stdout.write(prefix + line + '\n')
      }
    })
  }
  pipe(child.stdout)
  pipe(child.stderr)

  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`\x1b[31m[${name}] exited with code ${code}\x1b[0m`)
      shutdown(code ?? 1)
    }
  })
}

let shuttingDown = false
function shutdown(code = 0) {
  if (shuttingDown) return
  shuttingDown = true
  for (const child of children) {
    try {
      if (!isWindows) process.kill(-child.pid, 'SIGTERM')
      else child.kill('SIGTERM')
    } catch {
      try { child.kill('SIGTERM') } catch { /* already gone */ }
    }
  }
  process.exit(code)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

// API first (cyan), then Vite (green)
run('api', 36, ['server'])
run('web', 32, ['dev'])