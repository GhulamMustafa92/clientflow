import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import Invoices from '../components/invoices/Invoices'

describe('Invoices', () => {
  it('requires a customer', async () => {
    const user = userEvent.setup()
    render(<Invoices />)
    await user.click(screen.getByRole('button', { name: 'Create invoice' }))
    await user.click(screen.getByRole('button', { name: 'Save invoice' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Customer select karein.')
  })

  it('creates an invoice and records a partial payment', async () => {
    const user = userEvent.setup()
    render(<Invoices />)
    await user.click(screen.getByRole('button', { name: 'Create invoice' }))
    await user.selectOptions(screen.getAllByRole('combobox')[0], 'c1')
    await user.type(screen.getByLabelText('Item'), 'Design')
    await user.clear(screen.getByLabelText('Unit price'))
    await user.type(screen.getByLabelText('Unit price'), '1000')
    await user.click(screen.getByRole('button', { name: 'Save invoice' }))

    await user.click(screen.getByRole('button', { name: 'Record payment' }))
    await user.clear(screen.getByLabelText('Amount'))
    await user.type(screen.getByLabelText('Amount'), '400')
    await user.click(screen.getByRole('button', { name: 'Save payment' }))
    expect(screen.getByText('Partial')).toBeInTheDocument()
  })
})
