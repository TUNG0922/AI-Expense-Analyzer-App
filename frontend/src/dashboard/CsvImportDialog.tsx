import { useRef, useState } from 'react'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import ErrorOutlineRounded from '@mui/icons-material/ErrorOutlineRounded'
import UploadFileRounded from '@mui/icons-material/UploadFileRounded'
import { Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import axios from 'axios'
import { api, authorization, type ApiError, type CsvPreview, type TransactionInput } from '../api/client'

type Props = { open: boolean; token: string; onClose: () => void; onImported: (count: number) => void }

export default function CsvImportDialog({ open, token, onClose, onImported }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<CsvPreview | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const reset = () => { setPreview(null); setError(''); if (inputRef.current) inputRef.current.value = '' }
  const close = () => { if (!busy) { reset(); onClose() } }
  const choose = async (file?: File) => {
    if (!file) return
    setBusy(true); setError(''); setPreview(null)
    const body = new FormData(); body.append('file', file)
    try { const response = await api.post<CsvPreview>('/transactions/import/preview', body, { headers: authorization(token) }); setPreview(response.data) }
    catch (value) { const message = axios.isAxiosError<ApiError>(value) ? value.response?.data?.message : undefined; setError(message || 'Could not preview this CSV file.') }
    finally { setBusy(false) }
  }
  const importRows = async () => {
    if (!preview?.validRows) return
    const transactions: TransactionInput[] = preview.rows.filter((row) => row.valid).map(({ type, amount, category, description, date }) => ({ type, amount, category, description, date }))
    setBusy(true); setError('')
    try { const response = await api.post<{ imported: number }>('/transactions/import', { transactions }, { headers: authorization(token) }); reset(); onImported(response.data.imported); onClose() }
    catch (value) { const message = axios.isAxiosError<ApiError>(value) ? value.response?.data?.message : undefined; setError(message || 'Could not import the transactions.') }
    finally { setBusy(false) }
  }
  return <Dialog open={open} onClose={close} fullWidth maxWidth="lg">
    <DialogTitle sx={{ fontWeight: 800 }}>Import bank CSV</DialogTitle><DialogContent>
      <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>Required columns: <b>date</b>, <b>description</b>, and <b>amount</b>. Category is automatically detected when omitted; type is optional. Dates can use YYYY-MM-DD or DD/MM/YYYY.</Typography>
      <input ref={inputRef} hidden type="file" accept=".csv,text/csv" onChange={(event) => void choose(event.target.files?.[0])} />
      {!preview && <Box onClick={() => !busy && inputRef.current?.click()} sx={{ border: '2px dashed', borderColor: error ? 'error.light' : 'divider', borderRadius: 3, py: 6, px: 2, textAlign: 'center', cursor: busy ? 'default' : 'pointer', bgcolor: '#f8fafc' }}>{busy ? <CircularProgress /> : <><UploadFileRounded color="primary" sx={{ fontSize: 48 }} /><Typography sx={{ fontWeight: 750, mt: 1 }}>Choose a CSV file</Typography><Typography variant="body2" color="text.secondary">Up to 500 transaction rows</Typography></>}</Box>}
      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      {preview && <Stack spacing={2}><Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1 }}><Box><Typography sx={{ fontWeight: 750 }}>{preview.fileName}</Typography><Typography variant="body2" color="text.secondary">Review these rows before importing.</Typography></Box><Stack direction="row" spacing={1}><Chip color="success" icon={<CheckCircleRounded />} label={`${preview.validRows} valid`} /><Chip color={preview.invalidRows ? 'error' : 'default'} icon={<ErrorOutlineRounded />} label={`${preview.invalidRows} invalid`} /></Stack></Stack>
        <TableContainer sx={{ maxHeight: 390, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}><Table stickyHeader size="small"><TableHead><TableRow><TableCell>Row</TableCell><TableCell>Date</TableCell><TableCell>Description</TableCell><TableCell>Category</TableCell><TableCell>Type</TableCell><TableCell align="right">Amount</TableCell><TableCell>Status</TableCell></TableRow></TableHead><TableBody>{preview.rows.map((row) => <TableRow key={row.rowNumber} sx={{ bgcolor: row.valid ? 'inherit' : '#fff7f7' }}><TableCell>{row.rowNumber}</TableCell><TableCell>{row.date || '—'}</TableCell><TableCell>{row.description || '—'}</TableCell><TableCell>{row.category || '—'}</TableCell><TableCell>{row.type || '—'}</TableCell><TableCell align="right">{row.amount ?? '—'}</TableCell><TableCell>{row.valid ? <Chip size="small" color="success" label="Ready" /> : <Typography variant="caption" color="error">{row.error}</Typography>}</TableCell></TableRow>)}</TableBody></Table></TableContainer>
        {preview.invalidRows > 0 && <Alert severity="warning">Invalid rows will be skipped. Fix the CSV and choose it again if you want to import every row.</Alert>}</Stack>}
    </DialogContent><DialogActions sx={{ px: 3, pb: 3 }}><Button onClick={close} disabled={busy}>Cancel</Button>{preview && <Button onClick={() => inputRef.current?.click()} disabled={busy}>Choose another file</Button>}<Button variant="contained" onClick={importRows} disabled={busy || !preview?.validRows}>{busy ? 'Importing…' : `Import ${preview?.validRows || 0} rows`}</Button></DialogActions>
  </Dialog>
}
