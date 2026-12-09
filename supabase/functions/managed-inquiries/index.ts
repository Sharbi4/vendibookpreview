import { createClient } from 'npm:@supabase/supabase-js@2';
import * as React from 'npm:react@18.3.1';
import { renderAsync } from 'npm:@react-email/components@0.0.22';
import { template as notice } from '../_shared/transactional-email-templates/generic-notice.tsx';
import { invokeTransactionalEmail } from '../_shared/invokeTransactionalEmail.ts';
import { maskContactDetails } from '../_shared/contactPatterns.ts';
import { relayDisplayName, relayVisible, relayBody, relayEmailContent, autoRelayEligible } from '../_shared/managedRelayPolicy.ts';
import { isCronCaller } from '../_shared/callerGuard.ts';
import { moderateMessage, REASON_LABELS } from '../_shared/messageModeration.ts';
import { adminAlertEmails, adminNoticeKey } from '../_shared/adminRecipients.ts';

const cors = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Content-Type':'application/json'};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const sha=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(x=>x.toString(16).padStart(2,'0')).join('');
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x=>x.toString(16).padStart(2,'0')).join('');
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,'Cache-Control':'no-store'}});
function checked<T>(r:{data:T;error:unknown}):T {if(r.error)throw r.error;return r.data;}


type Out={status:number;body:Record<string,unknown>};
async function dispatchRelay(db:any,thread:any,m:any,rawBody:string,label:string,reviewer:string|null):Promise<Out>{
 const key=Deno.env.get('RESEND_API_KEY');if(!key)return {status:503,body:{error:'Relay sending is not configured.'}};
 const profile=checked(await db.from('profiles').select('email,full_name').eq('id',thread.host_id).single()) as any;
 const recipient=m.recipient_role==='guest'?thread.email:profile?.email;
 if(!recipient)return {status:409,body:{error:'Recipient unavailable'}};
 const screened=maskContactDetails(rawBody).trim();
 const sender=m.sender_role==='guest'?relayDisplayName(thread.guest_name):m.sender_role==='seller'?relayDisplayName(profile.full_name??'','Seller'):'Vendibook support';
 const subject=`New message from ${sender} [VB-${thread.id}]`;
 const replyKey=m.recipient_role==='guest'?thread.guest_reply_key:thread.seller_reply_key;
 const email=relayEmailContent(m.recipient_role,sender,screened,thread.id,replyKey);
 const html=await renderAsync(React.createElement(notice.component,email.props));
 const plain=email.text;
 const reservation=checked(await db.rpc('reserve_managed_relay',{p_message:m.id,p_body:screened,p_review_label:label,p_reviewer:reviewer})) as any;
 if(reservation.status==='already_sent')return {status:200,body:{ok:true,status:'already_sent'}};
 if(reservation.status!=='reserved')return {status:409,body:{error:'This message is already being sent.'}};
 // Same idempotency key on every attempt: the provider returns the original email instead of sending twice.
 for(let attempt=0;attempt<3;attempt++){
  let sent:Response|null=null;
  try{sent=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json','Idempotency-Key':`managed-relay-${m.id}`},body:JSON.stringify({from:'Vendibook Concierge <hello@updates.vendibook.com>',to:[recipient],reply_to:email.replyTo,subject,html,text:plain})});}catch{sent=null;}
  const result=sent?await sent.json().catch(()=>({})):{};
  if(sent?.ok&&result.id){checked(await db.rpc('complete_managed_relay',{p_message:m.id,p_email_id:result.id}));return {status:200,body:{ok:true,status:'sent',email_id:result.id}};}
  if(sent&&sent.status>=400&&sent.status<500&&sent.status!==409&&sent.status!==429){
   console.error(`Relay rejected [${sent.status}]`,JSON.stringify(result).slice(0,300));
   checked(await db.rpc('abort_managed_relay',{p_message:m.id}));
   return {status:502,body:{error:'The email service rejected this message. It was not delivered and can be retried.'}};
  }
  await new Promise(r=>setTimeout(r,800*(attempt+1)));
 }
 // Outcome unknown: keep the reservation so automation cannot double-send; staff check provider records.
 return {status:502,body:{error:'Delivery could not be confirmed yet. It will not be sent twice; check delivery before retrying.'}};
}

Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 if(req.method!=='POST')return json({error:'Method not allowed'},405);
 try{
  const text=await req.text();if(text.length>14000)return json({error:'Request too large'},413);
  const p=JSON.parse(text);
  const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  let actor:string|null=null;let admin=false;
  const bearer=req.headers.get('authorization')?.replace(/^Bearer /i,'');
  if(bearer){const result=await db.auth.getUser(bearer);actor=result.data.user?.id??null;}
  if(actor){
   if(!checked(await db.rpc('message_account_active',{actor})))return json({error:'Account unavailable'},403);
   admin=!!checked(await db.rpc('has_role',{_user_id:actor,_role:'admin'}));
  }
  const reviewAlert=async(id:string,key:string,reason='Delivery needs attention',preview='',heldAt:string=new Date().toISOString())=>Promise.all(adminAlertEmails().map(to=>invokeTransactionalEmail({templateName:'generic-notice',recipientEmail:to,idempotencyKey:adminNoticeKey(`managed-review:${key}`,to),templateData:{heading:'A listing message is held for review',paragraphs:[`Reason: ${reason}.`,`Held at ${new Date(heldAt).toUTCString()}. Please review within 15 minutes; it is overdue after 60 minutes.`,...(preview?[`Masked preview: “${preview}”`]:[]),'Nothing has been delivered to the other participant. Review the original, remove private contact details, then release it.'],ctaLabel:'Review conversation',ctaUrl:`https://vendibook.com/inquiries/${id}`}})));
  if(p.action==='create'){
   if(!uuid.test(p.listing_id)||!uuid.test(p.request_key)||typeof p.email!=='string'||typeof p.name!=='string'||typeof p.message!=='string')return json({error:'Enter your name, email and message.'},400);
   const secret=token();
   const ip=req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
   if(!ip)return json({error:'Unable to verify request. Please try again.'},503);
   const id=checked(await db.rpc('create_managed_inquiry',{p_listing:p.listing_id,p_email:p.email,p_name:p.name,p_body:p.message,p_token_hash:await sha(secret),p_request:p.request_key,p_ip_hash:await sha(`${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}:${ip}`)}));
   const result=await invokeTransactionalEmail({templateName:'generic-notice',recipientEmail:p.email.trim().toLowerCase(),idempotencyKey:`managed-access:${id}`,templateData:{kicker:'Your private conversation',heading:'Confirm your email for your listing inquiry',paragraphs:['Your message has been sent to the seller. Open your secure conversation to see replies and keep chatting.','Neither participant receives the other’s email or phone number.'],ctaLabel:'Open my conversation',ctaUrl:`https://vendibook.com/inquiries/${id}#access=${secret}`,footnote:'This private link expires in seven days. Do not forward it. No marketing subscription was created.'}});
   if(result.error)return json({error:'Inquiry saved, but the access email failed. Contact support to request your secure link.'},502);
   return json({ok:true,verification_required:true});
  }
  if(p.action==='inbox'){
   if(!actor)return json({error:'Sign in to view your inbox'},401);
   let query=db.from('managed_inquiries').select('id,listing_id,host_id,guest_name,email,created_at,last_activity_at,verified_at,released_at,closed_at,listing:listings(title)').order('last_activity_at',{ascending:false}).limit(100);
   if(!admin)query=query.eq('host_id',actor).not('released_at','is',null);
   const rows=checked(await query);
   return json({threads:rows.map(r=>({id:r.id,listing_id:r.listing_id,title:maskContactDetails((r.listing as any)?.title||'Listing inquiry'),name:relayDisplayName(r.guest_name),last_activity_at:r.last_activity_at,verified:!!r.verified_at,released:!!r.released_at,closed:!!r.closed_at,...(admin?{email:r.email}: {})})),admin});
  }
  if(p.action==='auto_dispatch'){
   if(!(await isCronCaller(req)))return json({error:'Forbidden'},403);
   if(!uuid.test(p.message_id))return json({error:'Invalid message'},400);
   const m=checked(await db.from('managed_inquiry_messages').select('*').eq('id',p.message_id).maybeSingle()) as any;
   if(!m||m.sent_at||m.send_started_at||!['guest','seller'].includes(m.sender_role))return json({ok:true,status:'skipped'});
   const t=checked(await db.from('managed_inquiries').select('*').eq('id',m.inquiry_id).single()) as any;
   const prior=(checked(await db.from('managed_inquiry_messages').select('body').eq('inquiry_id',m.inquiry_id).eq('sender_role',m.sender_role).neq('id',m.id).order('created_at',{ascending:false}).limit(5)) as any[]).map(r=>r.body).reverse();
   const mod=moderateMessage(m.body,{priorSameSender:prior});
   if(t.closed_at||maskContactDetails(m.body)!==m.body||mod.decision==='hold'){await reviewAlert(t.id,String(m.id),mod.reasons.map(r=>REASON_LABELS[r]).join(', ')||'Needs review',mod.maskedPreview,m.created_at);return json({ok:true,status:'held_for_review'});}
   const out=await dispatchRelay(db,t,m,m.body,'Automatic screening',null);
   if(out.status!==200)await reviewAlert(t.id,String(m.id));
   return json(out.body,out.status);
  }
  if(!uuid.test(p.id))return json({error:'Conversation unavailable'},404);
  const thread=checked(await db.from('managed_inquiries').select('*').eq('id',p.id).maybeSingle());
  if(!thread)return json({error:'Conversation unavailable'},404);
  if(p.action==='request_access'){
   if(typeof p.email==='string'&&p.email.trim().toLowerCase()===thread.email){
    const secret=token();
    const changed=checked(await db.from('managed_inquiries').update({token_hash:await sha(secret),token_expires_at:new Date(Date.now()+7*86400000).toISOString(),access_sent_at:new Date().toISOString()}).eq('id',thread.id).lt('access_sent_at',new Date(Date.now()-15*60000).toISOString()).select('id'));
    if(changed.length)await invokeTransactionalEmail({templateName:'generic-notice',recipientEmail:thread.email,idempotencyKey:`managed-access:${thread.id}:${await sha(secret)}`,templateData:{heading:'Your secure Vendibook conversation',paragraphs:['Use this private link to read and send replies. Do not forward it.'],ctaLabel:'Open conversation',ctaUrl:`https://vendibook.com/inquiries/${thread.id}#access=${secret}`,footnote:'Expires in seven days. No marketing subscription was created.'}});
   }
   return json({ok:true});
  }
  const guest=typeof p.token==='string'&&/^[a-f0-9]{64}$/.test(p.token)&&Date.parse(thread.token_expires_at)>Date.now()&&await sha(p.token)===thread.token_hash;
  const seller=actor===thread.host_id;
  if(!guest&&!seller&&!admin)return json({error:'Open the secure email link, or sign in as the listing owner.'},403);
  if(seller&&!admin&&!thread.released_at)return json({error:'Conversation unavailable'},404);
  const role=admin?'support':seller?'seller':'guest';
  if(p.action==='read'){
   if(guest&&!thread.verified_at)checked(await db.from('managed_inquiries').update({verified_at:new Date().toISOString()}).eq('id',thread.id));
   let q=db.from('managed_inquiry_messages').select('*').eq('inquiry_id',thread.id).order('created_at',{ascending:false}).limit(100);
   if(!admin)q=q.or(`sent_at.not.is.null,sender_role.eq.${role}`);
   if(p.before&&typeof p.before==='string')q=q.lt('created_at',p.before);
   const messages=checked(await q).reverse().filter(m=>relayVisible(m,role)).map(m=>({id:m.id,sender_role:m.sender_role,body:relayBody(m,admin),held:!m.sent_at,created_at:m.created_at,sent_at:m.sent_at,hold_reason:admin?m.hold_reason:null,...(admin?{released_body:m.released_body,send_started_at:m.send_started_at,provider_email_id:m.provider_email_id}: {})}));
   const profile=checked(await db.from('profiles').select('full_name').eq('id',thread.host_id).maybeSingle());
   return json({messages,role,name:relayDisplayName(thread.guest_name),seller_name:relayDisplayName(profile?.full_name??'','Seller'),listing_id:thread.listing_id,closed:!!thread.closed_at,...(admin?{email:thread.email}: {})});
  }
  if(p.action==='reply'){
   if(!uuid.test(p.request_key)||typeof p.message!=='string')return json({error:'Enter a message'},400);
   const id=checked(await db.rpc('append_managed_inquiry_message',{p_inquiry:thread.id,p_role:role,p_actor:admin||seller?actor:null,p_body:p.message,p_request:p.request_key}));
   if(admin)checked(await db.from('managed_inquiry_messages').update({recipient_role:p.recipient_role==='guest'?'guest':'seller'}).eq('id',id).is('send_started_at',null));
   return json({ok:true,id,status:'sending'});
  }
  if(p.action==='review'&&admin){
   if(!uuid.test(p.message_id)||p.decision!=='release')return json({error:'Invalid review'},400);
   const m=checked(await db.from('managed_inquiry_messages').select('*').eq('id',p.message_id).eq('inquiry_id',thread.id).single());
   if(m.sent_at)return json({ok:true,status:'already_sent'});
   if(m.send_started_at)return json({error:'Dispatch already started. Check Resend delivery evidence before retrying to avoid duplicate email.'},409);
   const out=await dispatchRelay(db,thread,m,typeof p.message==='string'?p.message:m.body,'Vendibook administrator',actor);
   return json(out.body,out.status);
  }
  return json({error:'Unsupported action'},400);
 }catch(error){console.error('Managed inquiry failed',error instanceof Error?error.message:'request failed');return json({error:'Could not complete this request. Please retry later or contact support.'},400);}
});
