import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
type Entry={id:string;body:string;authorLabel:string;verified?:boolean;createdAt:string};
type Feed={joined:boolean;canContribute?:boolean;posts:(Entry&{comments:Entry[]})[]};
function byline(entry:Entry){return <small>{entry.authorLabel}{entry.verified===true?' · Verified member':''} · {new Date(entry.createdAt).toLocaleDateString()}</small>;}
export function UnionCommunity(){
  const {user}=useAuth();const [sort,setSort]=useState('recent');
  const [feed,setFeed]=useState<Feed|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[revision,refresh]=useState(0);
  const [idea,setIdea]=useState(''),[replies,setReplies]=useState<Record<string,string>>({});
  const lock=useRef(false);
  useEffect(()=>{
    let active=true;setFeed(null);setNotice('');
    if(user)supabase.functions.invoke('owner-university-community',{body:{action:'feed',sort}}).then(({data,error})=>{
      if(!active)return;
      if(error||!Array.isArray(data?.posts))setNotice('The feed could not load. Try again.');
      else setFeed(data);
    }).catch(()=>{if(active)setNotice('The feed could not load. Try again.');});
    return ()=>{active=false;};
  },[user?.id,sort,revision]);
  async function send(action:'join'|'post'|'comment',body?:string,postId?:string){
    if(lock.current)return;lock.current=true;setBusy(true);setNotice('');
    try {
      const {data,error}=await supabase.functions.invoke('owner-university-community',{body:{action,sort,body:body?.trim(),postId}});
      if(error||!Array.isArray(data?.posts))throw Error();
      setFeed(data);if(action==='post')setIdea('');if(postId)setReplies(prev=>({...prev,[postId]:''}));
      setNotice(action==='join'?'You joined Food Truck Union.':'Contribution submitted.');
    }catch{setNotice('The request could not be confirmed. Refresh the feed before trying again.');}finally{lock.current=false;setBusy(false);}
  }
  return <section id="community" className="ou-library"><header><h2>Community board</h2></header><p>Share a service experiment, compare menu ideas and learn what other operators have tried.</p>
  {!user?<a className="ou-secondary" href="https://vendibook.com/auth?redirect=/food-truck-union">Sign in to join the community</a>:<>
  <div className="ou-stations">{['recent','trending'].map(s=><Button variant="ghost" key={s} disabled={busy} aria-pressed={s===sort} onClick={()=>setSort(s)}>{s==='recent'?'Latest posts':'Trending ideas'}</Button>)}<Button variant="ghost" disabled={busy} onClick={()=>refresh(x=>x+1)}>Refresh</Button></div>
  {feed&&!feed.joined&&<Button variant="ghost" className="ou-cta" disabled={busy} onClick={()=>send('join')}>Join Food Truck Union</Button>}
  {feed?.joined && (feed.canContribute===true?<form className="ou-writing" onSubmit={e=>{e.preventDefault();void send('post',idea);}}><label>Share an idea<textarea required maxLength={1200} value={idea} onChange={e=>setIdea(e.target.value)}/></label><Button variant="ghost" className="ou-secondary" disabled={busy||!idea.trim()}>Post idea</Button></form>:<p>Posting and commenting are available to identity-verified contributors. <a className="underline" href="/verify-identity">Verify your identity</a></p>)}
  {feed?.posts.length===0&&<p>{sort==='recent'?'No posts yet.':'No trending discussions yet.'}</p>}
  {feed?.posts.map(post=><article className="ou-thread" key={post.id}>{byline(post)}<p>{post.body}</p><details><summary>Comments ({post.comments.length})</summary>{post.comments.map(c=><blockquote key={c.id}>{byline(c)}<p>{c.body}</p></blockquote>)}{feed.joined&&feed.canContribute===true&&<form className="ou-writing" onSubmit={e=>{e.preventDefault();void send('comment',replies[post.id],post.id);}}><label>Your comment<textarea maxLength={600} value={replies[post.id]||''} onChange={e=>setReplies({...replies,[post.id]:e.target.value})}/></label><Button variant="ghost" disabled={busy||!replies[post.id]?.trim()}>Submit comment</Button></form>}</details></article>)}
  <p role="status">{notice||(!feed?'Loading discussions…':'')}</p></>}</section>;
}
