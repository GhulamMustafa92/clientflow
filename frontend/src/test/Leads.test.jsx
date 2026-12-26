import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, it, expect, vi } from 'vitest'
import { crmRequest } from '../api/crm'
import Leads from '../components/MainMenu/Leads'

vi.mock('../api/crm', () => ({ crmRequest: vi.fn() }))

let leads

beforeEach(() => {
  leads = []
  crmRequest.mockImplementation(async (path, options = {}) => {
    const method = options.method || 'GET'
    if (path === '/api/leads' && method === 'GET') return [...leads]
    if (path === '/api/leads' && method === 'POST') {
      const lead = { ...JSON.parse(options.body), id: `lead-${leads.length + 1}` }
      leads.unshift(lead)
      return lead
    }

    const id = path.split('/').pop()
    if (method === 'DELETE') {
      leads = leads.filter((lead) => lead.id !== id)
      return { success: true }
    }

    throw new Error(`Unexpected CRM request: ${method} ${path}`)
  })
})

const addLead = async (user, name, email) => {
  await user.click(screen.getByRole('button', { name: '+ Add lead' }))
  await user.type(screen.getByPlaceholderText('Name'), name)
  await user.type(screen.getByPlaceholderText('Email'), email)
  await user.type(screen.getByPlaceholderText('Phone'), '03001234567')
  await user.click(screen.getByRole('button', { name: 'Save' }))
}

describe('Leads', () => {
  it('shows the empty state', async () => {
    render(<Leads />)
    expect(await screen.findByText('No leads found')).toBeInTheDocument()
  })

  it('adds, searches and deletes a lead', async () => {
    const user = userEvent.setup()
    render(<Leads />)
    await addLead(user, 'Ali', 'ali@test.com')
    await addLead(user, 'Sara', 'sara@test.com')

    await user.type(screen.getByPlaceholderText('Search name, email, phone'), 'sara')
    expect(screen.getByText('Sara')).toBeInTheDocument()
    expect(screen.queryByText('Ali')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(screen.getByText('No leads found')).toBeInTheDocument()
  })
})
