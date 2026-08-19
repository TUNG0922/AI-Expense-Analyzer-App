import { useEffect, useState } from 'react'
import AutoAwesomeRounded from '@mui/icons-material/AutoAwesomeRounded'
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded'
import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { api, authorization } from '../api/client'

type Insight={type:'INFO'|'SUCCESS'|'WARNING';title:string;message:string;action:string}
type Question='TOTAL_SPENDING'|'TOP_CATEGORY'|'MONTH_COMPARISON'|'BUDGET_STATUS'|'LARGEST_EXPENSE'
type Props={token:string;transactionRevision:string;onNotice:(message:string)=>void}
const questions:{value:Question;label:string}[]=[
 {value:'TOTAL_SPENDING',label:'How much did I spend this month?'},
 {value:'TOP_CATEGORY',label:'What is my top spending category?'},
 {value:'MONTH_COMPARISON',label:'How does this compare with last month?'},
 {value:'BUDGET_STATUS',label:'Am I staying within my budgets?'},
 {value:'LARGEST_EXPENSE',label:'What was my largest expense?'},
]
const currentMonth=()=>new Date().toISOString().slice(0,7)

export default function AiInsightsSection({token,transactionRevision,onNotice}:Props){
 const[month,setMonth]=useState(currentMonth());const[insights,setInsights]=useState<Insight[]>([]);const[loading,setLoading]=useState(true);const[question,setQuestion]=useState<Question>('TOTAL_SPENDING');const[answer,setAnswer]=useState('');const[asking,setAsking]=useState(false)
 useEffect(()=>{let active=true;api.get<Insight[]>('/ai/insights',{params:{month},headers:authorization(token)}).then(r=>{if(active)setInsights(r.data)}).catch(()=>{if(active)onNotice('Could not generate insights.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[month,token,transactionRevision,onNotice])
 const ask=async()=>{setAsking(true);setAnswer('');try{const response=await api.post<{answer:string}>('/ai/ask',{question},{params:{month},headers:authorization(token)});setAnswer(response.data.answer)}catch{onNotice('Could not answer that question.')}finally{setAsking(false)}}
 return <Card variant="outlined" sx={{overflow:'hidden',background:'linear-gradient(145deg, rgba(238,242,255,.95), rgba(236,254,255,.75) 45%, #fff 80%)'}}><CardContent sx={{p:{xs:2,md:3}}}><Stack direction={{xs:'column',sm:'row'}} sx={{justifyContent:'space-between',alignItems:{sm:'center'},gap:2,mb:2.5}}><Box><Stack direction="row" spacing={1} sx={{alignItems:'center'}}><Box sx={{width:38,height:38,borderRadius:2.5,display:'grid',placeItems:'center',color:'white',background:'linear-gradient(135deg,#7c3aed,#2563eb)'}}><AutoAwesomeRounded/></Box><Box><Typography variant="h6" sx={{fontWeight:850}}>AI spending assistant</Typography><Typography variant="body2" color="text.secondary">Grounded only in your transactions and budgets.</Typography></Box></Stack></Box><TextField size="small" type="month" value={month} onChange={e=>{setMonth(e.target.value);setAnswer('')}} sx={{width:165}}/></Stack>
 {loading?<Box sx={{py:5,textAlign:'center'}}><CircularProgress size={30}/></Box>:<Grid container spacing={1.5}>{insights.map((item,index)=>{const tone=item.type==='WARNING'?'warning':item.type==='SUCCESS'?'success':'primary';return <Grid key={`${item.title}-${index}`} size={{xs:12,md:6}}><Box sx={{height:'100%',p:2,bgcolor:'rgba(255,255,255,.75)',border:'1px solid',borderColor:'rgba(148,163,184,.22)',borderRadius:3}}><Stack direction="row" sx={{justifyContent:'space-between',gap:1,mb:1}}><Typography sx={{fontWeight:800}}>{item.title}</Typography><Chip label={item.type==='WARNING'?'Attention':item.type==='SUCCESS'?'Positive':'Insight'} size="small" color={tone}/></Stack><Typography variant="body2" color="text.secondary" sx={{lineHeight:1.6}}>{item.message}</Typography><Typography variant="caption" color={`${tone}.main`} sx={{display:'block',fontWeight:750,mt:1.25}}>{item.action}</Typography></Box></Grid>})}</Grid>}
 <Box sx={{mt:2.5,p:2.25,bgcolor:'rgba(255,255,255,.82)',borderRadius:3,border:'1px solid',borderColor:'rgba(99,102,241,.16)'}}><Stack direction={{xs:'column',md:'row'}} spacing={1.25}><TextField select size="small" label="Ask about your expenses" value={question} onChange={e=>{setQuestion(e.target.value as Question);setAnswer('')}}>{questions.map(item=><MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>)}</TextField><Button variant="contained" startIcon={<ChatBubbleOutlineRounded/>} onClick={()=>void ask()} disabled={asking} sx={{minWidth:120}}>{asking?'Checking…':'Ask'}</Button></Stack>{answer&&<Alert icon={<AutoAwesomeRounded/>} severity="info" sx={{mt:1.5,bgcolor:'#eef2ff',color:'#312e81'}}>{answer}</Alert>}<Typography variant="caption" color="text.secondary" sx={{display:'block',mt:1}}>Questions are intentionally limited to verified expense summaries.</Typography></Box>
 </CardContent></Card>
}
