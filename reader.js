(()=>{
const params=new URLSearchParams(location.search.toLowerCase()),course=params.get('courseid');
if(!/^mooc[12](-ans)?\.shu\.edu\.cn$/.test(location.hostname)||!course||!location.pathname.includes('/studentstudy'))return alert('請先進入上海大學學習通的章節詳情頁');
if(document.getElementById('shuReader3'))return;
const key='shu-reader3-'+course+'-'+(params.get('clazzid')||''), $=s=>document.querySelector(s), box=document.createElement('div');
box.id="shuReader3";box.style.cssText='position:fixed;right:16px;bottom:16px;z-index:2147483647';
document.body.append(box);
const root=box.attachShadow({mode:'closed'});
root.innerHTML=`<style>section{font:14px/1.7 system-ui;background:#123747;color:white;padding:15px;border-radius:14px;width:252px;box-shadow:0 4px 24px #0003}button,select{border:none;padding:6px;margin:4px 3px;border-radius:5px;cursor:pointer}button{background:#a7f3dc;color:#123747}p{margin:6px 0;color:#def}</style><section><b>上大連讀 3　</b>文件<select><option value="22">慢速</option><option value="40" selected>中速</option><option value="68">快速</option></select><div id="summary"></div><p>從本節開始，已完成的會略過</p><button>開始 / 繼續</button><button>暫停</button><button>關閉</button></section>`;
const msg=t=>root.querySelector('p').textContent=t, speed=root.querySelector('select'),[go,pause,close]=root.querySelectorAll('button');
let current, lastDoc, resume, timer,video,oldDoc,waiting=0,stamp=0,elapsed=0,previous=-1,still=0,lastTime=0;
function stop(t){clearInterval(resume);clearInterval(timer);sessionStorage.removeItem(key);video?.pause();video=null;go.disabled=false;msg(t)}
pause.onclick=()=>stop('已暫停');close.onclick=()=>{stop('');box.remove()};
const left=row=>Number(row.querySelector('.catalog_points_yi')?.textContent.trim()||0);
function wait(t,max=35){msg(t);if(++waiting>max*4)stop(t+'，請手動確認後再繼續')}
function typeOfTask(job){
 const f=job.querySelector('iframe');
 const hint=[f?.className,f?.title,f?.getAttribute('src')?.split('?')[0],job.getAttribute('aria-label')].join(' ').toLowerCase();
 for(const [re,name] of [[/work|exam|quiz|测验|作业|考试/,'測驗或作業'],[/discuss|topic|讨论/,'討論'],[/survey|questionnaire|vote|投票|问卷/,'問卷或投票'],[/sign-in|signin|签到/,'簽到'],[/live|直播/,'直播'],[/insertvideo|insertaudio|modules\/(video|audio)\/|音频|视频/,'影音'],[/insertdoc|modules\/(pdf|ppt|word|doc)\/|文档|课件/,'文件'],[/read|book|阅读/,'閱讀'],[/link|url|链接/,'外部連結']])if(re.test(hint))return name;
 return '其他任務'
}
function run(){
 const now=performance.now(),dt=Math.min(.5,(now-stamp)/1000);stamp=now;
 const rows=[...document.querySelectorAll('.posCatalog_select')],i=rows.findIndex(r=>r.classList.contains('posCatalog_active'));
 const doc=$('#iframe')?.contentDocument;
 if(!doc||doc===oldDoc||doc.readyState!=='complete'||i<0||!doc.body)return wait('等待章節載入');
 if(oldDoc){sessionStorage.removeItem(key);oldDoc=null;waiting=elapsed=0}
 if(doc!==lastDoc){lastDoc=doc;elapsed=0;current=null}
 if((elapsed+=dt)<2)return;
 const prefix=rows[i].innerText.trim().split(/\s/)[0]+' · ';
 const jobs=[...doc.querySelectorAll('.ans-attach-ct')];
 const pending=jobs.filter(j=>!j.classList.contains('ans-job-finished')&&!j.querySelector('[aria-label="任务点已完成"]')&&(j.querySelector('[aria-label*="未完成"],.ans-job-icon')||j.classList.contains('ans-job')||['影音','文件'].includes(typeOfTask(j))));
 const job=pending[0],kind=job?typeOfTask(job):'';
 root.querySelector('#summary').textContent=prefix+'本節辨識到 '+pending.length+' 項待辦 '+kind;
 if(current!==job){current=job;previous=-1;waiting=still=0}
  if(video&&!video.ended){
 if(!video.isConnected)return stop('播放器已切換，請重新開始');
 if(video.paused)return wait(prefix+'影音暫停，請按播放或處理提示',120);
 if(video.currentTime===lastTime)return wait(prefix+'等待影音緩衝',60);
 lastTime=video.currentTime;waiting=0;msg(prefix+'影音播放中 · '+Math.floor(video.currentTime/60)+' 分 '+Math.floor(video.currentTime%60)+' 秒');return
 }
 if(video){video=null;waiting=0}
 if(!job){
 if(doc.querySelector('[aria-label*="未完成"]:not(.ans-attach-ct *)'))return stop('另有待辦，請手動核對');
 if(!rows.some(r=>r.querySelector('.catalog_points_yi')))return stop('未找到目錄待辦數，請核對進度');
 if(left(rows[i])>jobs.filter(j=>j.classList.contains('ans-job-finished')).length)return wait(prefix+'仍有未辨識任務，請核對');
 const next=rows.slice(i+1).find(r=>left(r)>0);
 if(next&&!next.querySelector('.posCatalog_name'))return stop('請手動選擇下一節');
 if(!next)return stop('後續目錄無待辦，請返回課程核對總進度');
 oldDoc=doc;waiting=0;previous=-1;still=0;
 sessionStorage.setItem(key,JSON.stringify([Date.now(),speed.value,next.querySelector('.posCatalog_name')?.title]));
 msg('切換至下一個有任務的章節');next.querySelector('.posCatalog_name').click();return
 }
 const f=job.querySelector('iframe');
 if(!f||!['影音','文件'].includes(kind)){job.scrollIntoView({block:'center'});return stop(prefix+kind+'，請自行完成後按繼續')}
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
 const outer=f.contentDocument,pan=outer?.querySelector('#panView'),d=pan?pan.contentDocument:outer,sc=d?.querySelector('#viewerContainer,.pdfViewerContainer')||d?.scrollingElement;
 if(!sc||!sc.clientHeight||d.readyState!=='complete'||!d.querySelector('li[id^="anchor"],img,canvas'))return wait('等待文件，若無預覽請手動開啟');
 if(previous<0)f.scrollIntoView({block:'center'});
 const end=sc.scrollHeight-sc.clientHeight;
 if(sc.scrollTop>=end-1){previous=-1;return wait(prefix+'文件到底，等待平台確認')}
 waiting=0;
 if(previous===sc.scrollTop&&++still>40)return stop('文件無法捲動，請手動翻頁');
 if(previous!==sc.scrollTop)still=0;
 previous=sc.scrollTop;sc.scrollTop+=Math.max(1,dt*Number(speed.value));
 msg(prefix+'文件閱讀 '+Math.round(sc.scrollTop/end*100)+'% · 本節待辦 '+pending.length)
}
function start(){clearInterval(timer);go.disabled=true;waiting=elapsed=still=0;previous=-1;oldDoc=null;stamp=performance.now();msg('正在讀取目錄');timer=setInterval(()=>{try{run()}catch{stop('閱讀器不相容，請手動確認')}},250)}
go.onclick=start;
const saved=JSON.parse(sessionStorage.getItem(key)||'null');sessionStorage.removeItem(key);
if(saved&&Date.now()-saved[0]<30000&&saved[2]){let tries=0;resume=setInterval(()=>{if(++tries>60||go.disabled||!box.isConnected){clearInterval(resume);return}if(saved[2]===$('.posCatalog_active .posCatalog_name')?.title){clearInterval(resume);speed.value=saved[1];start()}},250)}
})();