import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import Payments from '../components/SalesandFinance/Payments'

const invoice = { id: 'i1', number: 'INV-2026-0001', customer: { name: 'Ali' }, date: '2026-01-01', dueDate: '2099-01-01', items: [{ name: 'Design', qty: 1, price: 1000 }], discount: 0, tax: 0, payments: [], state: 'Final' }

describe('Payments', () => {
  it('records a payment against an invoice', async () => {
    localStorage.setItem('mycrm_invoices', JSON.stringify([invoice]))
    const user = userEvent.setup()
    render(<Payments />)
    await user.click(screen.getByRole('button', { name: 'Record payment' }))
    await user.selectOptions(screen.getAllByRole('combobox')[0], 'i1')
    await user.click(screen.getByRole('button', { name: 'Save payment' }))

    const [saved] = JSON.parse(localStorage.getItem('mycrm_invoices'))
    expect(saved.payments).toHaveLength(1)
    expect(saved.payments[0].amount).toBe(1000)
    expect(screen.getByRole('button', { name: 'Receipt' })).toBeInTheDocument()
  })
})
