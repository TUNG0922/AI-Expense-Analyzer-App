import { useCallback, useEffect, useMemo, useState } from 'react'
import AccountBalanceWalletRounded from '@mui/icons-material/AccountBalanceWalletRounded'
import AddRounded from '@mui/icons-material/AddRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import EditOutlined from '@mui/icons-material/EditOutlined'
import LogoutRounded from '@mui/icons-material/LogoutRounded'
import ReceiptLongRounded from '@mui/icons-material/ReceiptLongRounded'
import SearchRounded from '@mui/icons-material/SearchRounded'
import TrendingUpRounded from '@mui/icons-material/TrendingUpRounded'
import UploadFileRounded from '@mui/icons-material/UploadFileRounded'
import {
  AppBar, Avatar, Box, Button, Card, CardContent, Chip, CircularProgress, Container, Dialog,
  DialogActions, DialogContent, DialogTitle, Grid, IconButton, InputAdornment, MenuItem, Snackbar,
  Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TextField, Toolbar,
  Tab, Tabs, Tooltip, Typography,
} from '@mui/material'
import axios from 'axios'
import { api, authorization, type ApiError, type Transaction, type TransactionInput, type TransactionType, type User } from '../api/client'
import BrandLogo from '../branding/BrandLogo'
import CsvImportDialog from './CsvImportDialog'
import BudgetSection from './BudgetSection'
import ReportSection from './ReportSection'
import AiInsightsSection from './AiInsightsSection'

type Props = { user: User; token: string; onLogout: () => void }
type FormState = { type: TransactionType; amount: string; category: string; description: string; date: string }
const today = () => new Date().toISOString().slice(0, 10)
const emptyForm = (): FormState => ({ type: 'EXPENSE', amount: '', category: 'Auto-detect', description: '', date: today() })
const categories = ['Auto-detect', 'Food', 'Transport', 'Shopping', 'Groceries', 'Bills', 'Housing', 'Health', 'Entertainment', 'Salary', 'Freelance', 'Investment', 'Other']
const money = new Intl.NumberFormat('en-MY', { style: 'currency', currency: 'MYR' })

export default function Dashboard({ user, token, onLogout }: Props) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [activeTab, setActiveTab] = useState('overview')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [importOpen, setImportOpen] = useState(false)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm())
  const [formError, setFormError] = useState('')
  const [deleting, setDeleting] = useState<Transaction | null>(null)
  const [notice, setNotice] = useState('')

  const loadTransactions = useCallback(async () => {
    try {
      const response = await api.get<Transaction[]>('/transactions', { headers: authorization(token) })
      setTransactions(response.data)
    } catch { setNotice('Could not load transactions. Please try again.') }
    finally { setLoading(false) }
  }, [token])
  useEffect(() => {
    let active = true
    api.get<Transaction[]>('/transactions', { headers: authorization(token) })
      .then((response) => { if (active) setTransactions(response.data) })
      .catch(() => { if (active) setNotice('Could not load transactions. Please try again.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  const visible = useMemo(() => transactions.filter((item) => {
    const term = search.trim().toLowerCase()
    return (!term || item.description.toLowerCase().includes(term) || item.category.toLowerCase().includes(term))
      && (typeFilter === 'ALL' || item.type === typeFilter)
      && (categoryFilter === 'ALL' || item.category === categoryFilter)
      && (!from || item.date >= from) && (!to || item.date <= to)
  }), [transactions, search, typeFilter, categoryFilter, from, to])
  const pageSize = 10
  const safePage = Math.min(page, Math.max(0, Math.ceil(visible.length / pageSize) - 1))
  const paginatedTransactions = visible.slice(safePage * pageSize, (safePage + 1) * pageSize)
  const usedCategories = useMemo(() => [...new Set(transactions.map((item) => item.category))].sort(), [transactions])
  const month = today().slice(0, 7)
  const monthly = transactions.filter((item) => item.date.startsWith(month))
  const income = monthly.filter((item) => item.type === 'INCOME').reduce((sum, item) => sum + Number(item.amount), 0)
  const expenses = monthly.filter((item) => item.type === 'EXPENSE').reduce((sum, item) => sum + Number(item.amount), 0)

  const openCreate = () => { setEditing(null); setForm(emptyForm()); setFormError(''); setEditorOpen(true) }
  const openEdit = (item: Transaction) => {
    setEditing(item); setForm({ type: item.type, amount: String(item.amount), category: item.category, description: item.description, date: item.date })
    setFormError(''); setEditorOpen(true)
  }
  const save = async () => {
    const amount = Number(form.amount)
    if (!Number.isFinite(amount) || amount <= 0 || !form.category.trim() || !form.description.trim() || !form.date) {
      setFormError('Complete every field and enter an amount greater than zero.'); return
    }
    const payload: TransactionInput = { ...form, amount, category: form.category.trim(), description: form.description.trim() }
    setSaving(true); setFormError('')
    try {
      if (editing) await api.put(`/transactions/${editing.id}`, payload, { headers: authorization(token) })
      else await api.post('/transactions', payload, { headers: authorization(token) })
      setEditorOpen(false); setNotice(editing ? 'Transaction updated.' : 'Transaction added.'); await loadTransactions()
    } catch (error) {
      const message = axios.isAxiosError<ApiError>(error) ? error.response?.data?.message : undefined
      setFormError(message || 'Could not save the transaction.')
    } finally { setSaving(false) }
  }
  const remove = async () => {
    if (!deleting) return
    try {
      await api.delete(`/transactions/${deleting.id}`, { headers: authorization(token) })
      setDeleting(null); setNotice('Transaction deleted.'); await loadTransactions()
    } catch { setNotice('Could not delete the transaction.') }
  }
  const resetFilters = () => { setSearch(''); setTypeFilter('ALL'); setCategoryFilter('ALL'); setFrom(''); setTo(''); setPage(0) }
  const cards = [
    { label: 'Monthly income', value: money.format(income), icon: <TrendingUpRounded />, color: '#15803d', bg: '#ecfdf3' },
    { label: 'Monthly expenses', value: money.format(expenses), icon: <AccountBalanceWalletRounded />, color: '#dc2626', bg: '#fff1f2' },
    { label: 'Remaining balance', value: money.format(income - expenses), icon: <ReceiptLongRounded />, color: '#2563eb', bg: '#eff6ff' },
  ]

  return <Box sx={{ minHeight: '100vh', background: 'radial-gradient(circle at 8% 4%, rgba(99,102,241,.13), transparent 28%), radial-gradient(circle at 92% 18%, rgba(6,182,212,.1), transparent 25%), #f4f7ff' }}>
    <AppBar position="sticky" color="transparent" elevation={0} sx={{ bgcolor: 'transparent', px: { xs: 0, md: 2 }, pt: { md: 1.25 }, pointerEvents: 'none' }}>
      <Toolbar sx={{ pointerEvents: 'auto', maxWidth: 1240, width: { xs: '100%', md: 'calc(100% - 24px)' }, mx: 'auto', minHeight: { xs: 68, md: 74 }, px: { xs: 2, sm: 2.5 }, bgcolor: 'rgba(255,255,255,.86)', backdropFilter: 'blur(20px) saturate(170%)', border: '1px solid rgba(148,163,184,.22)', borderRadius: { xs: 0, md: 4 }, boxShadow: '0 12px 38px rgba(30,41,59,.1)', flexWrap: { xs: 'wrap', md: 'nowrap' }, rowGap: .5, pb: { xs: .75, md: 0 } }}>
        <Stack direction="row" sx={{ flexShrink: 0, alignItems: 'center', mr: { md: 2 } }}><BrandLogo compact /></Stack>
        <Box sx={{ order: { xs: 3, md: 0 }, width: { xs: '100%', md: 'auto' }, flex: { md: 1 }, minWidth: 0 }}>
          <Tabs value={activeTab} onChange={(_event, value) => setActiveTab(value)} variant="scrollable" scrollButtons={false} sx={{ minHeight: 48, '& .MuiTab-root': { minHeight: 48, minWidth: { xs: 105, md: 112 }, px: { xs: 1.5, md: 2 }, fontWeight: 750, textTransform: 'none' }, '& .MuiTabs-indicator': { height: 3, borderRadius: '3px 3px 0 0', background: 'linear-gradient(90deg,#4f46e5,#06b6d4)' } }}>
            <Tab value="overview" label="Overview" /><Tab value="transactions" label="Transactions" /><Tab value="budgets" label="Budgets" /><Tab value="reports" label="Reports" />
          </Tabs>
        </Box>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Stack direction="row" spacing={1.15} sx={{ alignItems: 'center', p: .65, pr: { sm: 1.4 }, borderRadius: 3, bgcolor: 'rgba(241,245,249,.8)', border: '1px solid rgba(148,163,184,.16)', transition: 'background .2s ease', '&:hover': { bgcolor: '#eef2ff' } }}>
            <Box sx={{ position: 'relative' }}><Avatar sx={{ width: 40, height: 40, color: 'white', fontWeight: 850, background: 'linear-gradient(135deg,#6366f1,#0891b2)', boxShadow: '0 6px 14px rgba(79,70,229,.22)' }}>{user.name.charAt(0).toUpperCase()}</Avatar><Box sx={{ position: 'absolute', right: -1, bottom: 1, width: 10, height: 10, borderRadius: '50%', bgcolor: '#22c55e', border: '2px solid white' }} /></Box>
            <Box sx={{ display: { xs: 'none', sm: 'block' }, minWidth: 0 }}><Typography variant="body2" sx={{ fontWeight: 800, lineHeight: 1.25, maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</Typography><Typography variant="caption" color="text.secondary" sx={{ display: 'block', maxWidth: 170, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</Typography></Box>
          </Stack>
          <Tooltip title="Log out"><IconButton onClick={onLogout} aria-label="Log out" sx={{ width: 42, height: 42, color: 'text.secondary', border: '1px solid', borderColor: 'divider', bgcolor: 'white', '&:hover': { color: 'error.main', bgcolor: '#fff1f2', borderColor: '#fecdd3', transform: 'translateY(-1px)' } }}><LogoutRounded fontSize="small" /></IconButton></Tooltip>
        </Stack>
      </Toolbar>

    </AppBar>
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}><Stack spacing={3}>
      {activeTab === 'overview' && <>
      <Box sx={{ position: 'relative', overflow: 'hidden', p: { xs: 3, md: 4 }, borderRadius: 5, color: 'white', background: 'linear-gradient(125deg, #312e81 0%, #4f46e5 48%, #0891b2 115%)', boxShadow: '0 24px 60px rgba(49,46,129,.24)', '&::before': { content: '""', position: 'absolute', width: 220, height: 220, borderRadius: '50%', bgcolor: 'rgba(255,255,255,.09)', top: -120, right: 90 }, '&::after': { content: '""', position: 'absolute', width: 130, height: 130, borderRadius: '50%', border: '28px solid rgba(255,255,255,.07)', bottom: -70, right: -25 } }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ position: 'relative', zIndex: 1, justifyContent: 'space-between', alignItems: { sm: 'end' } }}>
          <Box><Chip label="FINANCIAL OVERVIEW" size="small" sx={{ mb: 1.5, bgcolor: 'rgba(255,255,255,.16)', color: 'white', border: '1px solid rgba(255,255,255,.18)' }} /><Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: '-.035em' }}>Welcome back, {user.name.trim().split(' ')[0]} 👋</Typography><Typography sx={{ color: 'rgba(255,255,255,.76)', mt: .75 }}>Your money story, beautifully organized in one place.</Typography></Box>
          
        </Stack>
      </Box>
      <Grid container spacing={2.5}>{cards.map((card) => <Grid key={card.label} size={{ xs: 12, md: 4 }}><Card variant="outlined" sx={{ position: 'relative', overflow: 'hidden', background: `linear-gradient(145deg, ${card.bg}, #ffffff 62%)`, transition: 'transform .22s ease, box-shadow .22s ease', '&:hover': { transform: 'translateY(-5px)', boxShadow: `0 18px 42px ${card.color}20` }, '&::after': { content: '""', position: 'absolute', width: 90, height: 90, borderRadius: '50%', bgcolor: `${card.color}0b`, right: -28, bottom: -35 } }}><CardContent sx={{ p: 3 }}><Stack direction="row" sx={{ justifyContent: 'space-between' }}><Box><Typography color="text.secondary" variant="body2" sx={{ fontWeight: 650 }}>{card.label}</Typography><Typography variant="h4" sx={{ mt: 2, fontWeight: 850 }}>{card.value}</Typography><Typography variant="caption" color="text.secondary">Current month</Typography></Box><Box sx={{ width: 48, height: 48, display: 'grid', placeItems: 'center', borderRadius: 2.5, color: card.color, bgcolor: card.bg }}>{card.icon}</Box></Stack></CardContent></Card></Grid>)}</Grid>
      </>}
      {activeTab === 'budgets' && <BudgetSection token={token} transactionRevision={transactions.map(item => item.updatedAt).join(',')} onNotice={setNotice} />}
      {activeTab === 'reports' && <ReportSection token={token} transactionRevision={transactions.map(item => item.updatedAt).join(',')} onNotice={setNotice} />}
      {activeTab === 'overview' && <AiInsightsSection token={token} transactionRevision={transactions.map(item => item.updatedAt).join(',')} onNotice={setNotice} />}
      {activeTab === 'transactions' && <Card variant="outlined" sx={{ background: 'linear-gradient(155deg, rgba(248,250,252,.9), #fff 24%)' }}><CardContent sx={{ p: { xs: 2, md: 3 } }}>
        <Stack direction={{ xs: 'column', md: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { md: 'center' }, gap: 2, mb: 2.5 }}><Box><Typography variant="h6" sx={{ fontWeight: 800 }}>Transactions</Typography><Typography variant="body2" color="text.secondary">{visible.length} of {transactions.length} records</Typography></Box><Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}><Button size="small" onClick={resetFilters}>Clear filters</Button><Button variant="outlined" startIcon={<UploadFileRounded />} onClick={() => setImportOpen(true)}>Import CSV</Button><Button variant="contained" startIcon={<AddRounded />} onClick={openCreate}>Add transaction</Button></Stack></Stack>
        <Grid container spacing={1.5} sx={{ mb: 2.5 }}>
          <Grid size={{ xs: 12, md: 4 }}><TextField size="small" placeholder="Search description or category" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0) }} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded /></InputAdornment> } }} /></Grid>
          <Grid size={{ xs: 6, md: 2 }}><TextField select size="small" label="Type" value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(0) }}><MenuItem value="ALL">All types</MenuItem><MenuItem value="INCOME">Income</MenuItem><MenuItem value="EXPENSE">Expense</MenuItem></TextField></Grid>
          <Grid size={{ xs: 6, md: 2 }}><TextField select size="small" label="Category" value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(0) }}><MenuItem value="ALL">All categories</MenuItem>{usedCategories.map((value) => <MenuItem key={value} value={value}>{value}</MenuItem>)}</TextField></Grid>
          <Grid size={{ xs: 6, md: 2 }}><TextField size="small" type="date" label="From" value={from} onChange={(e) => { setFrom(e.target.value); setPage(0) }} slotProps={{ inputLabel: { shrink: true } }} /></Grid>
          <Grid size={{ xs: 6, md: 2 }}><TextField size="small" type="date" label="To" value={to} onChange={(e) => { setTo(e.target.value); setPage(0) }} slotProps={{ inputLabel: { shrink: true } }} /></Grid>
        </Grid>
        {loading ? <Box sx={{ py: 8, textAlign: 'center' }}><CircularProgress size={30} /></Box> : visible.length === 0 ? <Box sx={{ py: 8, textAlign: 'center' }}><ReceiptLongRounded sx={{ fontSize: 48, color: 'text.disabled' }} /><Typography sx={{ fontWeight: 750, mt: 1 }}>{transactions.length ? 'No matching transactions' : 'No transactions yet'}</Typography><Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>{transactions.length ? 'Try adjusting your search or filters.' : 'Add your first income or expense to get started.'}</Typography>{!transactions.length && <Button onClick={openCreate} startIcon={<AddRounded />}>Add transaction</Button>}</Box> :
          <TableContainer><Table sx={{ minWidth: 760 }}><TableHead><TableRow><TableCell>Date</TableCell><TableCell>Description</TableCell><TableCell>Category</TableCell><TableCell>Type</TableCell><TableCell align="right">Amount</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead><TableBody>{paginatedTransactions.map((item) => <TableRow key={item.id} hover><TableCell>{new Date(`${item.date}T00:00:00`).toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' })}</TableCell><TableCell sx={{ fontWeight: 650 }}>{item.description}</TableCell><TableCell><Chip label={item.category} size="small" variant="outlined" /></TableCell><TableCell><Chip label={item.type === 'INCOME' ? 'Income' : 'Expense'} size="small" sx={{ color: item.type === 'INCOME' ? '#15803d' : '#dc2626', bgcolor: item.type === 'INCOME' ? '#ecfdf3' : '#fff1f2', fontWeight: 700 }} /></TableCell><TableCell align="right" sx={{ fontWeight: 800, color: item.type === 'INCOME' ? '#15803d' : '#dc2626' }}>{item.type === 'INCOME' ? '+' : '-'}{money.format(Number(item.amount))}</TableCell><TableCell align="right"><Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(item)}><EditOutlined fontSize="small" /></IconButton></Tooltip><Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => setDeleting(item)}><DeleteOutlineRounded fontSize="small" /></IconButton></Tooltip></TableCell></TableRow>)}</TableBody></Table><TablePagination component="div" count={visible.length} page={safePage} onPageChange={(_event, nextPage) => setPage(nextPage)} rowsPerPage={pageSize} rowsPerPageOptions={[10]} labelRowsPerPage="Rows per page" /></TableContainer>}
      </CardContent></Card>}
    </Stack></Container>
    <CsvImportDialog open={importOpen} token={token} onClose={() => setImportOpen(false)} onImported={(count) => { setNotice(`${count} transactions imported.`); void loadTransactions() }} />
    <Dialog open={editorOpen} onClose={() => !saving && setEditorOpen(false)} fullWidth maxWidth="sm"><DialogTitle sx={{ fontWeight: 800 }}>{editing ? 'Edit transaction' : 'Add transaction'}</DialogTitle><DialogContent><Grid container spacing={2} sx={{ mt: .25 }}><Grid size={{ xs: 12, sm: 6 }}><TextField select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as TransactionType })}><MenuItem value="EXPENSE">Expense</MenuItem><MenuItem value="INCOME">Income</MenuItem></TextField></Grid><Grid size={{ xs: 12, sm: 6 }}><TextField label="Amount (RM)" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} slotProps={{ htmlInput: { min: .01, step: .01 } }} /></Grid><Grid size={{ xs: 12, sm: 6 }}><TextField select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((value) => <MenuItem key={value} value={value}>{value}</MenuItem>)}</TextField></Grid><Grid size={{ xs: 12, sm: 6 }}><TextField label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} slotProps={{ inputLabel: { shrink: true } }} /></Grid><Grid size={12}><TextField label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} slotProps={{ htmlInput: { maxLength: 160 } }} /></Grid>{formError && <Grid size={12}><Typography color="error" variant="body2">{formError}</Typography></Grid>}</Grid></DialogContent><DialogActions sx={{ px: 3, pb: 3 }}><Button onClick={() => setEditorOpen(false)} disabled={saving}>Cancel</Button><Button variant="contained" onClick={save} disabled={saving}>{saving ? 'Saving�' : editing ? 'Save changes' : 'Add transaction'}</Button></DialogActions></Dialog>
    <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)} maxWidth="xs" fullWidth><DialogTitle sx={{ fontWeight: 800 }}>Delete transaction?</DialogTitle><DialogContent><Typography color="text.secondary">This permanently removes �{deleting?.description}�.</Typography></DialogContent><DialogActions sx={{ px: 3, pb: 3 }}><Button onClick={() => setDeleting(null)}>Cancel</Button><Button color="error" variant="contained" onClick={remove}>Delete</Button></DialogActions></Dialog>
    <Snackbar open={Boolean(notice)} autoHideDuration={3500} onClose={() => setNotice('')} message={notice} />
  </Box>
}
