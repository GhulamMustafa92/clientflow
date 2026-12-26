import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, it, expect, vi } from 'vitest'
import { crmRequest } from '../api/crm'
import Deals from '../components/MainMenu/Deals'

vi.mock('../api/crm', () => ({ crmRequest: vi.fn() }))

let deals
const probabilities = { 'New Lead': 10, Qualified: 30, Proposal: 55, Negotiation: 75, Won: 100, Lost: 0 }

beforeEach(() => {
  deals = []
  crmRequest.mockImplementation(async (path, options = {}) => {
    const method = options.method || 'GET'
    if (path === '/api/deals' && method === 'GET') return [...deals]
    if (path === '/api/deals' && method === 'POST') {
      const deal = {
        ...JSON.parse(options.body),
        id: 'deal-1',
        stage: 'New Lead',
        probability: probabilities['New Lead'],
      }
      deals = [...deals, deal]
      return deal
    }

    const id = path.split('/').pop()
    if (method === 'PATCH') {
      const patch = JSON.parse(options.body)
      const deal = { ...deals.find((item) => item.id === id), ...patch }
      deal.probability = probabilities[deal.stage]
      deals = deals.map((item) => item.id === id ? deal : item)
      return deal
    }
    if (method === 'DELETE') {
      deals = deals.filter((deal) => deal.id !== id)
      return { success: true }
    }

    throw new Error(`Unexpected CRM request: ${method} ${path}`)
  })
})

describe('Deals', () => {
  it('adds a deal, changes its stage and deletes it', async () => {
    const user = userEvent.setup()
    render(<Deals />)

    await user.click(screen.getByRole('button', { name: /new deal/i }))
    await user.type(screen.getByPlaceholderText('Title'), 'Website')
    await user.type(screen.getByPlaceholderText('Company'), 'Acme')
    await user.type(screen.getByPlaceholderText('Value'), '5000')
    await user.type(screen.getByPlaceholderText('Owner'), 'Ali')
    await user.click(screen.getByRole('button', { name: 'Save deal' }))

    expect(screen.getByText('Website')).toBeInTheDocument()
    expect(screen.getByText('10%')).toBeInTheDocument()

    await user.selectOptions(screen.getByRole('combobox', { name: 'Stage' }), 'Won')
    expect(screen.getByText('100%')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Delete deal' }))
    expect(screen.queryByText('Website')).not.toBeInTheDocument()
  })
})
