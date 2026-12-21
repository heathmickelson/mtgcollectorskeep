// Mock accounts: { username: sha256(password) } in localStorage.
// The first login with a new username creates the account.
// NOTE: browser-only and not truly secure; a real server must own auth.
const KEY = 'ck-accounts'

async function hash(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

// Returns an error message, or null on success.
export async function verifyOrRegister(username, password) {
  const accounts = JSON.parse(localStorage.getItem(KEY) ?? '{}')
  const h = await hash(password)
  if (!accounts[username]) {
    localStorage.setItem(KEY, JSON.stringify({ ...accounts, [username]: h }))
    return null
  }
  return accounts[username] === h ? null : 'Wrong password for that username.'
}
