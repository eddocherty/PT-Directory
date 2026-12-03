// Batch-31 contact scan runner: scans the current page, then moves the tab on to its next site.
export default async function(step){
  const q=await (await fetch('https://cdn.jsdelivr.net/gh/eddocherty/pt-directory@6214e59/tools/b31-queue.json')).json();
  const m=/^b31:(\d+)$/.exec(window.name||'');
  let i=m?+m[1]:-1;
  if(i<0){const h=location.host.replace(/^www\./,'');i=q.findIndex(u=>{try{return new URL(u).host.replace(/^www\./,'')===h}catch(e){return false}})}
  let r;try{r=await (await import('https://cdn.jsdelivr.net/gh/eddocherty/pt-directory@ba32ee0/tools/site-contact-scan.js')).default('')}catch(e){r='ERR'}
  const n=i>=0?i+step:-1;
  if(n>=0&&n<q.length){window.name='b31:'+n;setTimeout(()=>{location.href=q[n]},50)}
  return 'SCN '+i+' '+r;
}
