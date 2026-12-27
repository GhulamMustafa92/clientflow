import { afterEach, describe, expect, it, vi } from 'vitest'
import { crmRequest } from '../api/crm'

describe('crmRequest', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('reports non-JSON API responses with the HTTP status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      text: async () => '<!DOCTYPE html><html><body>Not Found</body></html>',
    }))

    await expect(crmRequest('/api/tasks')).rejects.toThrow(
      'CRM API returned a non-JSON response (404). Check the API URL and deploy the backend routes.'
    )
  })

  it('returns successful JSON and surfaces JSON API errors', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => '[{"id":"task-1"}]',
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
        text: async () => '{"message":"Invalid task"}',
      })
    vi.stubGlobal('fetch', fetchMock)

    await expect(crmRequest('/api/tasks')).resolves.toEqual([{ id: 'task-1' }])
    await expect(crmRequest('/api/tasks')).rejects.toThrow('Invalid task')
  })
})
