import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi } from 'vitest'
import Sidebar from '../components/Sidebar'

describe('Sidebar', () => {
  it('sets the active page and filters links', async () => {
    const user = userEvent.setup()
    const setActive = vi.fn()
    render(<MemoryRouter initialEntries={['/leads']}><Sidebar active="Leads" setActive={setActive} /></MemoryRouter>)
    expect(setActive).toHaveBeenCalledWith('Leads')

    const search = screen.getByPlaceholderText('Search (Ctrl+K)')
    await user.type(search, 'invoice')
    expect(screen.getByRole('link', { name: 'Invoices' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Leads' })).not.toBeInTheDocument()

    await user.clear(search)
    await user.type(search, 'xyz')
    expect(screen.getByText('Koi page nahi mila.')).toBeInTheDocument()
  })
})