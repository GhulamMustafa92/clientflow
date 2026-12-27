import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crmRequest } from '../api/crm'
import Activities from '../components/MainMenu/Activities'
import CalenderandMeeting from '../components/MainMenu/CalenderandMeeting'
import Communication from '../components/MainMenu/Communication'
import SalesPipeline from '../components/MainMenu/SalesPipeline'
import Task from '../components/MainMenu/Task'

vi.mock('../api/crm', () => ({ crmRequest: vi.fn() }))

describe('API-backed pages', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })
  afterEach(() => vi.restoreAllMocks())

  it('loads, creates and deletes activities through the API', async () => {
    const user = userEvent.setup()
    crmRequest.mockImplementation(async (path, options = {}) => {
      if (options.method === 'POST') {
        return { _id: 'activity-1', ...JSON.parse(options.body) }
      }
      if (options.method === 'DELETE') return {}
      return []
    })

    render(<Activities />)
    await screen.findByText(/Yahan koi activity nahi/)
    await user.type(screen.getByRole('textbox', { name: 'Activity details' }), 'Called Ali')
    await user.click(screen.getByRole('button', { name: /add activity/i }))

    expect(await screen.findByText('Called Ali')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Delete activity' }))
    await waitFor(() => expect(screen.queryByText('Called Ali')).not.toBeInTheDocument())
    expect(crmRequest).toHaveBeenCalledWith('/api/activities', expect.objectContaining({ method: 'POST' }))
  })

  it('loads, creates and deletes meetings through the API', async () => {
    const user = userEvent.setup()
    crmRequest.mockImplementation(async (path, options = {}) => {
      if (options.method === 'POST') {
        return { _id: 'meeting-1', ...JSON.parse(options.body) }
      }
      if (options.method === 'DELETE') return {}
      return []
    })

    render(<CalenderandMeeting />)
    await screen.findByText(/Is din koi meeting nahi/)
    await user.type(screen.getByRole('textbox', { name: 'Meeting title' }), 'Client review')
    await user.click(screen.getByRole('button', { name: /add meeting/i }))

    expect(await screen.findByText('Client review')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Delete Client review' }))
    await waitFor(() => expect(screen.queryByText('Client review')).not.toBeInTheDocument())
    expect(crmRequest).toHaveBeenCalledWith('/api/meetings', expect.objectContaining({ method: 'POST' }))
  })

  it('loads, creates and deletes tasks through the API', async () => {
    const user = userEvent.setup()
    crmRequest.mockImplementation(async (path, options = {}) => {
      if (options.method === 'POST') {
        return { id: 'task-1', ...JSON.parse(options.body) }
      }
      if (options.method === 'PATCH') {
        return { id: 'task-1', title: 'Follow up', date: '2099-01-01', priority: 'Medium', done: true }
      }
      if (options.method === 'DELETE') return {}
      return []
    })

    render(<Task />)
    await screen.findByText('No tasks here')
    await user.type(screen.getByPlaceholderText('New task...'), 'Follow up')
    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '2099-01-01' } })
    await user.click(screen.getByRole('button', { name: /add task/i }))

    expect(await screen.findByText('Follow up')).toBeInTheDocument()
    const doneCheckbox = screen.getByRole('checkbox', { name: 'Mark done' })
    await user.click(doneCheckbox)
    await waitFor(() => expect(doneCheckbox).toBeChecked())
    await user.click(screen.getByRole('button', { name: 'Delete task' }))
    await waitFor(() => expect(screen.queryByText('Follow up')).not.toBeInTheDocument())
    expect(crmRequest).toHaveBeenCalledWith('/api/tasks', expect.objectContaining({ method: 'POST' }))
  })

  it('loads, records and deletes communications through the API', async () => {
    const user = userEvent.setup()
    localStorage.setItem('crm.contacts', JSON.stringify([
      { id: 'contact-1', name: 'Ali', phone: '03001234567' },
    ]))
    crmRequest.mockImplementation(async (path, options = {}) => {
      if (options.method === 'POST') {
        return { id: 'message-1', createdAt: new Date().toISOString(), ...JSON.parse(options.body) }
      }
      if (options.method === 'DELETE') return {}
      return []
    })
    vi.spyOn(window, 'open').mockImplementation(() => null)

    render(<Communication />)
    await screen.findByText('Abhi koi message nahi.')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Contact' }), 'contact-1')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Channel' }), 'WhatsApp')
    await user.type(screen.getByRole('textbox', { name: 'Message' }), 'Hello')
    await user.click(screen.getByRole('button', { name: 'Open in WhatsApp' }))

    expect(await screen.findByText('Hello')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Delete message' }))
    await waitFor(() => expect(screen.queryByText('Hello')).not.toBeInTheDocument())
    expect(crmRequest).toHaveBeenCalledWith('/api/messages', expect.objectContaining({ method: 'POST' }))
  })

  it('persists pipeline stage changes through the deals API', async () => {
    const user = userEvent.setup()
    const setDeals = vi.fn()
    const deals = [{ id: 'deal-1', title: 'Website', company: 'Acme', value: 500, probability: 55, stage: 'Proposal' }]
    crmRequest.mockResolvedValue({ ...deals[0], stage: 'Won', probability: 100 })

    render(<SalesPipeline deals={deals} setDeals={setDeals} />)
    await user.selectOptions(screen.getByRole('combobox', { name: 'Stage of Website' }), 'Won')

    await waitFor(() => expect(setDeals).toHaveBeenCalled())
    expect(crmRequest).toHaveBeenCalledWith('/api/deals/deal-1', expect.objectContaining({
      method: 'PATCH',
      body: JSON.stringify({ stage: 'Won' }),
    }))
  })
})
