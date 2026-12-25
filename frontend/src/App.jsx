import React, { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useOutletContext } from 'react-router-dom'
import Dashboard from './components/MainMenu/Dashboard'

// Har page tabhi load hoga jab usay pehli baar kholenge
const Leads = lazy(() => import('./components/MainMenu/Leads'))
const Customers = lazy(() => import('./components/MainMenu/Customers'))
const Contact = lazy(() => import('./components/MainMenu/Contact'))
const Deals = lazy(() => import('./components/MainMenu/Deals'))
const SalesPipeline = lazy(() => import('./components/MainMenu/SalesPipeline'))
const Task = lazy(() => import('./components/MainMenu/Task'))
const CalendarandMeeting = lazy(() => import('./components/MainMenu/CalenderandMeeting'))
const Activities = lazy(() => import('./components/MainMenu/Activities'))
const Communication = lazy(() => import('./components/MainMenu/Communication'))
const Report = lazy(() => import('./components/Report'))
const Setting = lazy(() => import('./components/Setting'))
const Invoices = lazy(() => import('./components/invoices/Invoices'))
const Quotations = lazy(() => import('./components/SalesandFinance/Quotations'))
const Payments = lazy(() => import('./components/SalesandFinance/Payments'))
const ProductandServices = lazy(() => import('./components/SalesandFinance/ProductandServices'))
const Campaigns = lazy(() => import('./components/Marketing/Campaigns'))
const EmailMarketing = lazy(() => import('./components/Marketing/EmailMarketing'))
const CustomerSegment = lazy(() => import('./components/Marketing/CustomerSegment'))
const TeamMember = lazy(() => import('./components/Management/TeamMember'))
const RoleandPermission = lazy(() => import('./components/Management/RoleandPermission'))
const Notifications = lazy(() => import('./components/System/Notifications'))
const HelpandSupport = lazy(() => import('./components/System/HelpandSupport'))
const Profile = lazy(() => import('./components/System/Profile'))
// Suspense yahan hai taake loading ke waqt sidebar ghayab na ho
function View({ page: Page, pick = () => ({}) }) {
  const data = useOutletContext() || {}
  return (
    <Suspense fallback={<p className="p-5 text-sm text-slate-500">Loading...</p>}>
      <Page {...pick(data)} />
    </Suspense>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />}>
          <Route path="leads" element={<View page={Leads} pick={(d) => ({ leads: d.leads, setLeads: d.setLeads })} />} />
          <Route path="customers" element={<View page={Customers} pick={(d) => ({ customers: d.customers, setCustomers: d.setCustomers })} />} />
          <Route path="contacts" element={<View page={Contact} />} />
          <Route path="deals" element={<View page={Deals} pick={(d) => ({ deals: d.deals, setDeals: d.setDeals })} />} />
          <Route path="pipeline" element={<View page={SalesPipeline} pick={(d) => ({ deals: d.deals, setDeals: d.setDeals })} />} />
          <Route path="tasks" element={<View page={Task} pick={(d) => ({ tasks: d.tasks, setTasks: d.setTasks })} />} />
          <Route path="calendar" element={<View page={CalendarandMeeting} />} />
          <Route path="activities" element={<View page={Activities} pick={(d) => ({ initial: d.activities })} />} />
          <Route path="communications" element={<View page={Communication} />} />
          <Route path="reports" element={<View page={Report} pick={(d) => ({ deals: d.deals, leads: d.leads, tasks: d.tasks, revenue: d.revenue })} />} />
          <Route path="settings" element={<View page={Setting} pick={(d) => ({ onSave: (settings) => d.setTarget(settings.target) })} />} />
          <Route path="invoices" element={<View page={Invoices} />} />
          <Route path="quotations" element={<View page={Quotations} />} />
          <Route path="payments" element={<View page={Payments} />} />
          <Route path="products" element={<View page={ProductandServices} />} />
          <Route path="campaigns" element={<View page={Campaigns} />} />
          <Route path="email-marketing" element={<View page={EmailMarketing} />} />
          <Route path="customer-segmentation" element={<View page={CustomerSegment} />} />
          <Route path="team" element={<View page={TeamMember} />} />
          <Route path="roles" element={<View page={RoleandPermission} />} />
          <Route path="notifications" element={<View page={Notifications} />} />
          <Route path="help" element={<View page={HelpandSupport} />} />
          <Route path="profile" element={<View page={Profile} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App