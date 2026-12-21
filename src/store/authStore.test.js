import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore } from './authStore'
import { useCollectionStore } from './collectionStore'

const row = { scryfallId: 'x', name: 'Forest', quantity: 1, foil: false }

describe('per-user collections', () => {
  beforeEach(() => localStorage.clear())

  it("keeps each user's collection separate", async () => {
    const { login, logout } = useAuthStore.getState()
    await login('Alice', 'pw')
    useCollectionStore.getState().importRows([row], {})
    expect(Object.keys(useCollectionStore.getState().entries)).toHaveLength(1)

    logout()
    expect(useCollectionStore.getState().entries).toEqual({})

    await login('bob', 'pw')
    expect(useCollectionStore.getState().entries).toEqual({})
    logout()

    await login('alice', 'pw') // usernames are case-insensitive
    expect(Object.keys(useCollectionStore.getState().entries)).toHaveLength(1)
  })

  it('rejects a wrong password for an existing user', async () => {
    const { login, logout } = useAuthStore.getState()
    await login('carol', 'right')
    logout()
    expect(await login('carol', 'wrong')).toMatch(/Wrong password/)
    expect(useAuthStore.getState().user).toBeNull()
  })
})
