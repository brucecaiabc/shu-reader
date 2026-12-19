const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('reader.js','utf8').trim();
const link='javascript:'+encodeURIComponent(src);
let tick,time=0,buttons=[{},{},{}],p={},speed={value:40},root={querySelector:s=>s==='p'?p:speed,querySelectorAll:()=>buttons},sc={scrollHeight:600,clientHeight:500,scrollTop:0},next=0,done=false;
const row=(n,active)=>({innerText:'1.1 title',classList:{contains:()=>active},querySelector:()=>({textContent:String(n)+"个待完成任务点",click:()=>next++})});
let v={isConnected:true,paused:true,play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true}},f={className:'insertdoc',matches:()=>false,scrollIntoView(){},contentDocument:{querySelector:s=>s==="#panView"&&({contentDocument:{body:{},scrollingElement:sc,readyState:'complete',querySelector:s=>null}})}};
f.getAttribute=()=>null;let job={scrollIntoView(){},getAttribute:()=>null,classList:{contains:()=>done},querySelector:s=>s.includes("已完成")?null:f},doc={querySelector:()=>null,readyState:'complete',body:{},querySelectorAll:()=>[job]},document={getElementById:()=>null,createElement:()=>({style:{},attachShadow:()=>root}),body:{append(){}},querySelectorAll:()=>[row(1,true),row(0,false),row(3,false)],querySelector:()=>({contentDocument:doc})};
vm.runInNewContext(src,{document,URLSearchParams,location:{hostname:'mooc1.shu.edu.cn',pathname:'/mycourse/studentstudy',search:'?courseId=demo'},sessionStorage:{getItem(){},setItem(){},removeItem(){}},performance:{now:()=>time},setInterval:fn=>tick=fn,clearInterval:()=>tick=null});
function advance(n){while(n--&&tick){time+=250;tick()}}
buttons[0].onclick();advance(22);assert(sc.scrollTop>=100);assert(!next);buttons[1].onclick();assert(!tick);f.className='ans-insertaudio-online';f.contentDocument.querySelector=s=>s==='video,audio'?v:null;buttons[0].onclick();advance(10);assert(!v.paused);done=true;advance(3);assert(!next);v.ended=true;advance(3);assert.equal(next,1);console.log('passed',link.length)

done=false;
for(const [type,label] of Object.entries({work:'測驗',topic:'討論',survey:'問卷',vote:'投票',signin:'簽到',live:'直播',link:'外部',unknown:'其他'})){
 f.className=type;buttons[0].onclick();advance(12);assert(!tick);assert(p.textContent.includes(label),p.textContent)
}
assert(fs.readFileSync('bookmarklet.html','utf8').includes(link));console.log('manual cases passed')

let saved='',active=0,media=0;
let list=[1,0,14,2].map((n,k)=>({innerText:'2.'+k+' name',classList:{contains:()=>active===k},querySelector:s=>s==='.posCatalog_name'?{textContent:'2.'+k+' name',click:()=>active=k}:{textContent:n+'个待完成任务点'}}));
document.querySelectorAll=()=>list;
done=true;f.className='insertvideo';doc.querySelector=s=>s==='.ans-attach-ct'?job:null;
buttons[0].onclick();advance(12);assert.equal(active,2);advance(8);assert.equal(active,2);
let original=job;
job={...job};done=false;v.paused=true;v.ended=false;advance(14);assert(!v.paused);
v.ended=true;done=true;doc.querySelectorAll=()=>Array(14).fill(job);advance(4);assert.equal(active,3);
console.log('in-place chapter change passed');
let store={getItem:()=>JSON.stringify([Date.now(),68,'2.3 name']),removeItem(){},setItem(){}};
document.querySelector=s=>s===".posCatalog_active"?list[active]:{contentDocument:doc};const box3={style:{},isConnected:true,attachShadow:()=>root};document.createElement=()=>box3;buttons[0].disabled=false;
done=false;v.ended=false;v.paused=true;
vm.runInNewContext(src,{document,URLSearchParams,location:{hostname:'mooc1.shu.edu.cn',pathname:'/mycourse/studentstudy',search:'?courseId=demo'},sessionStorage:store,performance:{now:()=>time},setInterval:fn=>tick=fn,clearInterval:()=>tick=null});
advance(15);assert(!v.paused);assert.equal(speed.value,68);console.log('reload resume passed');
buttons[1].onclick();sc.scrollTop=0;f.className='insertdoc-online-ppt';f.contentDocument={body:{},readyState:'interactive',querySelector:()=>null,querySelectorAll:()=>[sc]};
buttons[0].onclick();advance(16);assert(sc.scrollTop>0);console.log('nested scroll passed');


buttons[1].onclick();
let route=[], chapters=['2.2','2.2.1','2.3','3.1','4.1','5.1','6.1.1','7.1','8.1','9.1','9.2','9.3'],nums=[4,0,1,4,3,4,14,3,5,3,2,2];
active=0;done=true;
list=chapters.map((id,k)=>({innerText:id+' name',classList:{contains:()=>active===k},querySelector:s=>s==='.posCatalog_name'?{textContent:id+' name',click:()=>{route.push(id);active=k;job={...job}}}:{textContent:nums[k]+'个待完成任务点'}}));
doc.querySelectorAll=()=>Array(nums[active]).fill(job);
buttons[0].onclick();advance(190);assert.deepEqual(route,chapters.slice(2));assert(!tick);assert(p.textContent.includes('末尾'));console.log('full course pending route',route);

active=0;done=false;sc.scrollTop=0;f.className='ans-insertbook-online';doc.querySelectorAll=()=>[job];route=[];
buttons[0].onclick();advance(25);assert(sc.scrollTop>=99);assert(!route.length);assert(p.textContent.includes('等待平台'));done=true;list[0]=row(1,true);advance(3);assert.equal(route[0],'2.3');console.log('reading confirmation and onward navigation passed');
buttons[1].onclick();active=0;done=false;sc.scrollTop=0;
job={...job,className:'ans-job reading',querySelector:q=>q==='iframe'||q.includes('已完成')?null:true,querySelectorAll:()=>[sc]};
sc.ownerDocument={defaultView:{getComputedStyle:()=>({overflowY:'scroll'})}};
buttons[0].onclick();advance(15);assert(sc.scrollTop>0);console.log('inline article passed');
