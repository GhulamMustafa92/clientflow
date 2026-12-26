import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, it, expect, vi } from 'vitest'
import { crmRequest } from '../api/crm'
import Customers from '../components/MainMenu/Customers'

vi.mock('../api/crm', () => ({ crmRequest: vi.fn() }))

let customers

beforeEach(() => {
  customers = []
  crmRequest.mockImplementation(async (path, options = {}) => {
    const method = options.method || 'GET'
    if (path === '/api/customers' && method === 'GET') return [...customers]
    if (path === '/api/customers' && method === 'POST') {
      const customer = { ...JSON.parse(options.body), id: 'customer-1', notes: [] }
      customers = [customer, ...customers]
      return customer
    }
    if (path.endsWith('/notes') && method === 'POST') {
      const id = path.split('/')[3]
      const customer = customers.find((item) => item.id === id)
      const updated = {
        ...customer,
        notes: [...customer.notes, { id: 'note-1', text: JSON.parse(options.body).text }],
      }
      customers = customers.map((item) => item.id === id ? updated : item)
      return updated
    }
    if (method === 'DELETE') {
      const id = path.split('/').pop()
      customers = customers.filter((customer) => customer.id !== id)
      return { success: true }
    }

    throw new Error(`Unexpected CRM request: ${method} ${path}`)
  })
})

describe('Customers', () => {
  it('adds a customer and a note, then deletes the customer', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<Customers />)

    await user.click(screen.getByRole('button', { name: /add customer/i }))
    await user.type(screen.getByPlaceholderText('Name'), 'Sara')
    await user.type(screen.getByPlaceholderText('Company'), 'Acme')
    await user.type(screen.getByPlaceholderText('Email'), 'sara@test.com')
    await user.type(screen.getByPlaceholderText('Phone'), '03001234567')
    await user.click(screen.getByRole('button', { name: 'Save customer' }))

    await user.click(screen.getByRole('button', { name: /view details \(0 notes\)/i }))
    await user.type(screen.getByPlaceholderText('Add a note'), 'Call on Monday')
    await user.click(screen.getByRole('button', { name: 'Add' }))
    expect(screen.getByText('Call on Monday')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close' }))
    await user.click(screen.getByRole('button', { name: 'Delete customer' }))
    expect(screen.getByText('No customers found')).toBeInTheDocument()
  })
})
