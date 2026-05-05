/**
 * Reads `npx supabase status -o env` and updates .env.local with Vite + server Supabase vars.
 * Prefers PUBLISHABLE_KEY / SECRET_KEY (CLI 2.4x+) over legacy ANON_KEY / SERVICE_ROLE_KEY.
 */
import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const target = join(root, '.env.local')

let raw
try {
  raw = execSync('npx supabase status -o env', {
    cwd: root,
    encoding: 'utf-8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
} catch {
  console.error(
    'Could not read Supabase status. Is Docker running? Try: npm run supabase:start',
  )
  process.exit(1)
}

const fromStatus = {}
for (const line of raw.split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (!m) continue
  let v = m[2].trim()
  if (
    (v.startsWith('"') && v.endsWith('"')) ||
    (v.startsWith("'") && v.endsWith("'"))
  ) {
    v = v.slice(1, -1)
  }
  fromStatus[m[1]] = v
}

const apiUrl = fromStatus.API_URL
const publishable = fromStatus.PUBLISHABLE_KEY
const anonJwt = fromStatus.ANON_KEY
const secretKey = fromStatus.SECRET_KEY
const serviceJwt = fromStatus.SERVICE_ROLE_KEY

const browserKey = publishable || anonJwt
const serverKey = secretKey || serviceJwt

if (!apiUrl || !browserKey) {
  console.error(
    'Missing API_URL or a browser API key (PUBLISHABLE_KEY / ANON_KEY) in supabase status.',
  )
  console.error(fromStatus)
  process.exit(1)
}

const upserts = {
  VITE_SUPABASE_URL: apiUrl,
  VITE_SUPABASE_ANON_KEY: browserKey,
  SUPABASE_URL: apiUrl,
  ...(serverKey ? { SUPABASE_SERVICE_ROLE_KEY: serverKey } : {}),
}

const lines = existsSync(target)
  ? readFileSync(target, 'utf-8').split(/\r?\n/)
  : []
const out = []
const seen = new Set()
const keyRe = /^([A-Za-z_][A-Za-z0-9_]*)=/

for (const line of lines) {
  const km = line.match(keyRe)
  if (km && upserts[km[1]] !== undefined) {
    out.push(`${km[1]}=${upserts[km[1]]}`)
    seen.add(km[1])
  } else {
    out.push(line)
  }
}

for (const [k, v] of Object.entries(upserts)) {
  if (!seen.has(k)) out.push(`${k}=${v}`)
}

writeFileSync(
  target,
  out
    .filter((l, i) => !(l === '' && out[i + 1] === ''))
    .join('\n')
    .replace(/\n+$/, '\n'),
  'utf-8',
)
console.log(`Updated ${target} from supabase status.`)
if (publishable) {
  console.log('(using PUBLISHABLE_KEY + SECRET_KEY for local stack)')
}
