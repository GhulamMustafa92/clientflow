import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
// Dashboard.jsx jis folder mein hai, us ke mutabiq yeh path badlein
import Dashboard from '../components/MainMenu/Dashboard'

vi.mock('../api/crm', () => ({ API_URL: 'http://test' }))
vi.mock('../components/settingsData', () => ({ loadSettings: () => ({ target: 10000 }) }))
vi.mock('../components/Sidebar', () => ({ default: () => null }))
vi.mock('../components/AiBot', () => ({ default: () => null }))
vi.mock('../components/ProfitFlow', () => ({ default: () => null }))

const data = {
  leads: [{ id: 'l1', name: 'Ali', status: 'New' }, { id: 'l2', name: 'Sara', status: 'New' }],
  deals: [
    { id: 'd1', title: 'Website', value: 5000, stage: 'Won' },
    { id: 'd2', title: 'Mobile app', value: 2000, stage: 'Proposal', probability: 55 },
  ],
  invoices: [{ id: 'i1', number: 'INV-1', status: 'Overdue', amount: 1000, paidAmount: 200 }],
}

const reply = (body, ok = true) => ({ ok, json: async () => body })
const open = () => render(<MemoryRouter><Dashboard /></MemoryRouter>)

describe('Dashboard', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply(data)))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('loads data from the API and shows the totals', async () => {
    open()
    expect(await screen.findByRole('button', { name: /revenue won/i })).toHaveTextContent('$5,000')
    expect(screen.getByRole('button', { name: /outstanding payments/i })).toHaveTextContent('$800')
    expect(screen.getByRole('button', { name: /total leads/i })).toHaveTextContent('2 new')
    expect(fetch).toHaveBeenCalledWith('http://test/api/dashboard', expect.anything())
  })

  it('filters recent leads by search', async () => {
    const user = userEvent.setup()
    open()
    await screen.findByText('Ali')
    await user.type(screen.getByPlaceholderText('Search leads, deals...'), 'sara')
    expect(screen.getByText('Sara')).toBeInTheDocument()
    expect(screen.queryByText('Ali')).not.toBeInTheDocument()
  })

  it('shows overdue invoice notifications', async () => {
    const user = userEvent.setup()
    open()
    await screen.findByText('Ali')
    await user.click(screen.getByRole('button', { name: 'Notifications' }))
    expect(screen.getByText('Overdue invoice: INV-1')).toBeInTheDocument()
  })

  it('shows an error and loads again on retry', async () => {
    fetch.mockResolvedValueOnce(reply({ error: 'Server down' }, false))
    const user = userEvent.setup()
    open()
    expect(await screen.findByText('Server down')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /retry/i }))
    expect(await screen.findByText('Ali')).toBeInTheDocument()
  })
})
