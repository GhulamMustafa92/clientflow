// Sirf design dekhne ke liye farzi data. API lagne par hata do.
export const sample = {
  target: 200000,
  revenue: [
    { month: 'Jul', won: 90000, collected: 70000 }, { month: 'Aug', won: 120000, collected: 95000 },
    { month: 'Sep', won: 105000, collected: 110000 }, { month: 'Oct', won: 160000, collected: 120000 },
    { month: 'Nov', won: 140000, collected: 135000 }, { month: 'Dec', won: 151000, collected: 118000 },
  ],
  deals: [
    { id: 1, title: 'Website revamp', company: 'Alpha Traders', value: 87000, probability: 75, owner: 'Ali', stage: 'Negotiation' },
    { id: 2, title: 'ERP setup', company: 'Noor Foods', value: 64000, probability: 55, owner: 'Sara', stage: 'Proposal' },
    { id: 3, title: 'Mobile app', company: 'City Mart', value: 42000, probability: 100, owner: 'Ali', stage: 'Won' },
    { id: 4, title: 'SEO retainer', company: 'Zed Studio', value: 12000, probability: 0, owner: 'Sara', stage: 'Lost' },
  ],
  invoices: [
    { id: 1, amount: 42000, status: 'Paid' }, { id: 2, amount: 9000, status: 'Awaiting' },
    { id: 3, amount: 15000, status: 'Overdue' },
  ],
  tasks: [{ id: 1, title: 'Invoice reminder call', time: '3:00 PM' }, { id: 2, title: 'Design review', time: '5:00 PM' }],
  activities: [{ id: 1, text: 'Sara sent a revised quote', time: '2h ago' }, { id: 2, text: 'Payment received', time: '1d ago' }],
}