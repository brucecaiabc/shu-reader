(()=>{
const params=new URLSearchParams(location.search.toLowerCase()),course=params.get('courseid');
if(!/^mooc[12](-ans)?\.shu\.edu\.cn$/.test(location.hostname)||!course||!location.pathname.includes('/studentstudy'))return alert('請先進入上海大學學習通的章節詳情頁');
if(document.getElementById('shuReader3'))return;
const key='shu-reader3-'+course+'-'+(params.get('clazzid')||''), $=s=>document.querySelector(s), box=document.createElement('div');
box.id="shuReader3";box.style.cssText='position:fixed;right:16px;bottom:16px;z-index:2147483647';
document.body.append(box);
const root=box.attachShadow({mode:'closed'});
root.innerHTML=`<style>section{font:14px/1.7 system-ui;background:#123747;color:white;padding:15px;border-radius:14px;width:252px;box-shadow:0 4px 24px #0003}button,select{border:none;padding:6px;margin:4px 3px;border-radius:5px;cursor:pointer}button{background:#a7f3dc;color:#123747}p{margin:6px 0;color:#def}</style><section><b>上大連讀 3.1　</b>文件<select><option value="22">慢速</option><option value="40" selected>中速</option><option value="68">快速</option></select><div id="summary"></div><p>從本節開始，跨章連續處理後續待辦</p><button>開始 / 繼續全課</button><button>暫停</button><button>關閉</button></section>`;
const msg=t=>root.querySelector('p').textContent=t, speed=root.querySelector('select'),[go,pause,close]=root.querySelectorAll('button');
let current, lastDoc, resume, timer,video,oldDoc,waiting=0,stamp=0,elapsed=0,previous=-1,still=0,lastTime=0;
function stop(t){clearInterval(resume);clearInterval(timer);sessionStorage.removeItem(key);video?.pause();video=null;go.disabled=false;msg(t)}
pause.onclick=()=>stop('已暫停');close.onclick=()=>{stop('');box.remove()};
let target='',beforeJob,scrollNode;
function left(row){
 const badge=row.querySelector('.catalog_points_yi');
 if(!badge)return 0;
 const m=badge.textContent.match(/(\d+)\s*(?:个|個)?\s*(?:待完成|未完成)/)||badge.textContent.match(/\d+/);
 return m?Number(m[1]||m[0]):NaN
}
function name(row){
 const n=row?.querySelector('.posCatalog_name');
 return (n?.textContent?.trim()||n?.title||'').replace(/\s+/g,' ')
}
function reader(f,job){
 if(!f){const block=[job,...job.querySelectorAll('article,main,section,div')].find(n=>n.clientHeight>60&&n.scrollHeight>n.clientHeight+1&&/auto|scroll/.test(n.ownerDocument.defaultView.getComputedStyle(n).overflowY));return block||'正文沒有獨立捲軸，請手動閱讀'}
 let d=f.contentDocument;
 for(let i=0;i<4;i++){
  if(!d)return '無法存取內嵌閱讀器，請手動閱讀';
  const nested=d.querySelector('#panView')||d.querySelector('iframe[src*="/screen/file"],iframe[src*="viewer"],iframe[src*="/read"],iframe[src*="/book"]');
  if(nested){d=nested.contentDocument;continue}
  if(!d.body)return '文件頁面載入中';
  const nodes=[d.querySelector('#viewerContainer,.pdfViewerContainer'),d.scrollingElement,d.documentElement,d.body];
  const usable=n=>n&&n.clientHeight>60&&n.scrollHeight>n.clientHeight+1;
  const sc=nodes.find(usable)||[...d.querySelectorAll('div,main,section,ul')].filter(usable).sort((a,b)=>b.clientHeight-a.clientHeight)[0];
  if(sc)return sc;
  return d.querySelector('img,canvas,li[id^="anchor"]')?'目前無可捲動區域，請檢查單頁或翻頁模式':'未找到文件預覽，請確認閱讀器已開啟'
 }
 return '內嵌層數超出支援範圍'
}
function wait(t,max=35){msg(t);if(++waiting>max*4)stop(t+'，請手動確認後再繼續')}
function typeOfTask(job){
 const f=job.querySelector('iframe');
 const hint=[job.className,job.title,f?.className,f?.title,f?.getAttribute('src')?.split('?')[0],job.getAttribute('aria-label')].join(' ').toLowerCase();
 for(const [re,name] of [[/work|exam|quiz|测验|作业|考试/,'測驗或作業'],[/discuss|topic|讨论/,'討論'],[/survey|questionnaire|vote|投票|问卷/,'問卷或投票'],[/sign-in|signin|签到/,'簽到'],[/live|直播/,'直播'],[/insertvideo|insertaudio|modules\/(video|audio)\/|音频|视频/,'影音'],[/insertdoc|modules\/(pdf|ppt|word|doc)\/|文档|课件/,'文件'],[/read|book|阅读|閱讀|图书|文章/,'閱讀'],[/link|url|链接/,'外部連結']])if(re.test(hint))return name;
 return '其他任務'
}
function run(){
 const now=performance.now(),dt=Math.min(.5,(now-stamp)/1000);stamp=now;
 const rows=[...document.querySelectorAll('.posCatalog_select')],i=rows.findIndex(r=>r.classList.contains('posCatalog_active'));
 const doc=$('#iframe')?.contentDocument;
 if(!doc||doc.readyState==='loading'||i<0||!doc.body)return wait('等待章節載入');
 if(oldDoc){
  if(name(rows[i])!==target)return wait('等待切換到 '+target.slice(0,12));
  if(doc===oldDoc&&beforeJob===doc.querySelector('.ans-attach-ct'))return wait('已切換目錄，等待新內容');
  sessionStorage.removeItem(key);oldDoc=null;waiting=elapsed=0;current=null
 }
 if(doc!==lastDoc){lastDoc=doc;elapsed=0;current=null}
 if((elapsed+=dt)<2)return;
 const prefix=rows[i].innerText.trim().split(/\s/)[0]+' · ';
 const jobs=[...doc.querySelectorAll('.ans-attach-ct')];
 const pending=jobs.filter(j=>!j.classList.contains('ans-job-finished')&&!j.querySelector('[aria-label="任务点已完成"]')&&(j.querySelector('[aria-label*="未完成"],.ans-job-icon')||j.classList.contains('ans-job')||['影音','文件'].includes(typeOfTask(j))));
 const job=pending[0],kind=job?typeOfTask(job):'';
 const queue=rows.slice(i+1).map(row=>({row,count:left(row)})).filter(x=>x.count>0);
 const total=queue.reduce((sum,x)=>sum+x.count,0);
 root.querySelector('#summary').textContent=prefix+'本節 '+pending.length+' 項 '+kind+' ｜ 後續 '+queue.length+' 節 / '+total+' 項'+(queue.length?' ｜ 下一站 '+name(queue[0].row).split(' ')[0]:'');
 if(current!==job){scrollNode=null;current=job;previous=-1;waiting=still=0}
  if(video&&!video.ended){
 if(!video.isConnected||video.paused&&video.ownerDocument&&video.ownerDocument!==job?.querySelector('iframe')?.contentDocument){video=null;waiting=0;return}
 if(video.paused)return wait(prefix+'影音暫停，請按播放或處理提示',120);
 if(video.currentTime===lastTime)return wait(prefix+'等待影音緩衝',60);
 lastTime=video.currentTime;waiting=0;msg(prefix+'影音播放中 · '+Math.floor(video.currentTime/60)+' 分 '+Math.floor(video.currentTime%60)+' 秒');return
 }
 if(video){video=null;waiting=0}
 if(!job){
 if(doc.querySelector('[aria-label*="未完成"]:not(.ans-attach-ct *)'))return stop('另有待辦，請手動核對');
 if(rows.slice(i).some(r=>Number.isNaN(left(r))))return wait('目錄待辦數無法辨識，請核對');
 if(left(rows[i])>jobs.filter(j=>j.classList.contains('ans-job-finished')).length)return wait(prefix+'仍有未辨識任務，請核對');
 const next=queue[0]?.row;
 if(next&&!name(next))return stop('請手動選擇下一節');
 if(!next)return stop('已走到課程目錄末尾，請返回課程核對進度及前面略過的章節');
 target=name(next);beforeJob=doc.querySelector('.ans-attach-ct');oldDoc=doc;waiting=0;previous=-1;still=0;
 sessionStorage.setItem(key,JSON.stringify([Date.now(),speed.value,target]));
 msg('切換至 '+target.slice(0,15));next.querySelector('.posCatalog_name').click();return
 }
 const f=job.querySelector('iframe');
 if((!f&&kind!=='閱讀')||!['影音','文件','閱讀'].includes(kind)){job.scrollIntoView({block:'center'});return stop(prefix+kind+'，請自行完成後按繼續')}
 if(kind==='影音'){
 const v=f.contentDocument?.querySelector('video,audio');
 if(!v)return wait('等待影音載入');
 if(v.ended)return wait('影音已結束，等待平台確認');
 video=v;waiting=0;f.scrollIntoView({block:'center'});
 const b=f.contentDocument.querySelector('.vjs-big-play-button');
 if(v.paused){if(b?.getClientRects().length)b.click();else v.play().catch(()=>{})}
 return
 }
 
 if(document.hidden){stamp=now;return msg('回到此分頁後繼續閱讀')}
 if(previous<0&&waiting===0)(f||job).scrollIntoView({block:'center'});
 const sc=reader(f,job);
 if(typeof sc==='string')return wait(sc);
 if(scrollNode!==sc){scrollNode=sc;previous=-1;still=waiting=0}
 const end=sc.scrollHeight-sc.clientHeight;
 if(sc.scrollTop>=end-1){previous=-1;return wait(prefix+'已捲到底，等待平台確認閱讀完成')}
 waiting=0;
 if(previous===sc.scrollTop&&++still>40)return stop('文件無法捲動，請手動翻頁');
 if(previous!==sc.scrollTop)still=0;
 previous=sc.scrollTop;sc.scrollTop+=Math.max(1,dt*Number(speed.value));
 msg(prefix+kind+'進度 '+Math.round(sc.scrollTop/end*100)+'% · 本節待辦 '+pending.length)
}
function start(){clearInterval(resume);clearInterval(timer);current=scrollNode=null;go.disabled=true;waiting=elapsed=still=0;previous=-1;oldDoc=null;stamp=performance.now();msg('正在讀取目錄');timer=setInterval(()=>{try{run()}catch{stop('閱讀器不相容，請手動確認')}},250)}
go.onclick=start;
const saved=JSON.parse(sessionStorage.getItem(key)||'null');sessionStorage.removeItem(key);
if(saved&&Date.now()-saved[0]<30000&&saved[2]){let tries=0;resume=setInterval(()=>{if(++tries>110||go.disabled||!box.isConnected){clearInterval(resume);return}if(saved[2]===name($('.posCatalog_active'))){clearInterval(resume);speed.value=saved[1];start()}},250)}
})();