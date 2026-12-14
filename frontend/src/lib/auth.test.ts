import { describe, expect, it } from 'vitest'
import { can, type User } from './auth'

const user = (role: User['role']): User => ({ id: 1, username: 'sam', role })

describe('can (who may do what)', () => {
  it('lets nobody do anything when signed out', () => {
    expect(can(null, 'viewer')).toBe(false)
  })

  it('lets a viewer look but not approve or manage', () => {
    expect(can(user('viewer'), 'viewer')).toBe(true)
    expect(can(user('viewer'), 'reviewer')).toBe(false)
    expect(can(user('viewer'), 'admin')).toBe(false)
  })

  it('lets a reviewer approve but not manage', () => {
    expect(can(user('reviewer'), 'reviewer')).toBe(true)
    expect(can(user('reviewer'), 'admin')).toBe(false)
  })

  it('lets an admin do everything', () => {
    expect(can(user('admin'), 'viewer')).toBe(true)
    expect(can(user('admin'), 'admin')).toBe(true)
  })
})
