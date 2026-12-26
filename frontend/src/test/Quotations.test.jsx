import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import Quotations from '../components/SalesandFinance/Quotations'

describe('Quotations', () => {
  it('converts an accepted quotation into a draft invoice', async () => {
    const user = userEvent.setup()
    render(<Quotations />)
    await user.click(screen.getByRole('button', { name: 'Create quotation' }))
    await user.selectOptions(screen.getAllByRole('combobox')[0], 'c1')
    await user.type(screen.getByLabelText('Item'), 'Design')
    await user.click(screen.getByRole('button', { name: 'Save quotation' }))

    await user.click(screen.getByRole('button', { name: 'Mark as sent' }))
    await user.click(screen.getByRole('button', { name: 'Mark as accepted' }))
    await user.click(screen.getByRole('button', { name: 'Convert to invoice' }))

    const invoices = JSON.parse(localStorage.getItem('mycrm_invoices'))
    expect(invoices).toHaveLength(1)
    expect(invoices[0].state).toBe('Draft')
  })
})
