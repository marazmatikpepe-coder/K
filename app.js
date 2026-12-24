const V='https://www.gstatic.com/firebasejs/10.12.0/firebase-';
const [A,U,F,M]=await Promise.all(['app','auth','firestore','messaging'].map(n=>import(V+n+'.js')));
const API='https://tiny-brook-b0a2.rimekekea2.workers.dev';
const VAPID='BDF2oV3pnJaRV75czC_9W4NRS89wTwyQFHOnLZJNpY9zfPIts7SNE0vsC5R6GPjFutqkBFi3NrPXzFEG5IAQMgA';
const api=async(path,body)=>{const r=await fetch(API+path,{method:'POST',body,headers:{Authorization:'Bearer '+await auth.currentUser.getIdToken()}});if(!r.ok)throw Error('Сервер: '+r.status);return r.json()};
const push=(body)=>api('/push',JSON.stringify({chat,to:peer.uid,body})).catch(console.warn);
const app=A.initializeApp({apiKey:"AIzaSyCLB6XlkVlm2EehMnMxTtrI8iRl8IqonIo",authDomain:"k-messs.firebaseapp.com",projectId:"k-messs",messagingSenderId:"71144575831",appId:"1:71144575831:web:80014f192ae8c14dcb2412"});
const auth=U.getAuth(app);auth.languageCode='ru';
const db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
const {doc,collection:col,setDoc,getDoc,getDocs,addDoc,updateDoc,onSnapshot:on,query:q,where,orderBy,limitToLast,serverTimestamp:now}=F;
const $=id=>document.getElementById(id),el=(t,c,x)=>{const e=document.createElement(t);e.className=c||'';if(x)e.textContent=x;return e};
const fail=e=>alert('Ошибка: '+(e.code||e.message));addEventListener('unhandledrejection',e=>fail(e.reason));
let me,chat,peer,subs=[],unMsg,rec;
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
function tab(id){for(const s of['login','home','settings','chat'])$(s).hidden=s!=id;$('nav').hidden=id=='login'||id=='chat'}
document.querySelectorAll('#nav button').forEach((b,i)=>b.onclick=()=>{$('drop').style.translate=i*96+'px';$('drop').style.scale='1.25';setTimeout(()=>$('drop').style.scale='1',250);tab(b.dataset.t);if(b.id=='people')$('find').focus()});
$('google').onclick=()=>U.signInWithPopup(auth,new U.GoogleAuthProvider());
$('link').onclick=async()=>{const m=$('mail').value.trim();await U.sendSignInLinkToEmail(auth,m,{url:location.origin+location.pathname,handleCodeInApp:true});localStorage.mail=m;alert('Ссылка отправлена. Проверьте почту и «Спам».')};
if(U.isSignInWithEmailLink(auth,location.href)){const m=localStorage.mail||prompt('Введите вашу почту ещё раз');U.signInWithEmailLink(auth,m,location.href).then(()=>history.replaceState(0,'',location.pathname)).catch(fail)}
$('out').onclick=async()=>{await U.signOut(auth);location.reload()};
const note=(t,b)=>{if(document.hidden&&self.Notification?.permission=='granted')navigator.serviceWorker.ready.then(r=>r.showNotification(t,{body:b,tag:t,icon:'icons/192.png',vibrate:[200,100,200]}))};
async function token(){if(self.Notification?.permission!='granted')return;const t=await M.getToken(M.getMessaging(app),{vapidKey:VAPID,serviceWorkerRegistration:await navigator.serviceWorker.ready});await setDoc(doc(db,'tokens',me.id),{t:F.arrayUnion(t)},{merge:true})}
$('notif').onclick=async()=>{await Notification.requestPermission();await token();alert(Notification.permission=='granted'?'Уведомления включены':'Уведомления запрещены в настройках браузера')};
let w=+localStorage.wp||0;const dark=matchMedia('(prefers-color-scheme:dark)');
const wall=()=>{const l=WP[dark.matches?'dark':'light'];$('chat').style.backgroundImage=`url(${l[w%l.length]})`};
dark.onchange=wall;wall();$('wall').onclick=()=>{localStorage.wp=++w;wall();alert('Обои изменены')};
U.onAuthStateChanged(auth,async u=>{if(!u)return tab('login');
 const ref=doc(db,'users',u.uid),s=await getDoc(ref);
 me=s.exists()?s.data():{name:u.displayName||'Пользователь',username:'id'+u.uid.slice(0,6).toLowerCase()};
 if(!s.exists())await setDoc(ref,me);me.id=u.uid;show();tab('home');token().catch(console.warn);
 let first=true;
 on(q(col(db,'chats'),where('members','array-contains',u.uid)),s=>{
  $('chats').replaceChildren(...s.docs.sort((a,b)=>(b.data().at?.seconds||0)-(a.data().at?.seconds||0)).map(d=>{const c=d.data(),id=c.members.find(x=>x!=me.id)||me.id,n=c.names[id],b=el('button','glass item');b.append(el('b','',n),el('div','',c.last||''));b.onclick=()=>open(d.id,id,n);return b}));
  if(!first)s.docChanges().forEach(x=>{const c=x.doc.data();if(c.by&&c.by!=me.id&&!x.doc.metadata.hasPendingWrites)note(c.names[c.by],c.last)});first=false});
 on(q(col(db,'calls'),where('to','==',u.uid)),s=>s.docChanges().forEach(x=>{const c=x.doc.data();if(x.type=='added'&&c.status=='ring'&&Date.now()-c.ts<45000&&!pc)incoming(x.doc.ref,c)}));
});
const show=()=>{$('myName').textContent=me.name;$('myUser').textContent='@'+me.username};
const taken=async n=>(await getDocs(q(col(db,'users'),where('username','==',n)))).docs[0];
$('save').onclick=async()=>{const n=$('uname').value.trim().toLowerCase();if(!/^[a-z0-9_]{4,32}$/.test(n))return alert('4–32 символа: a-z, 0-9, _');if(await taken(n))return alert('Занят');await updateDoc(doc(db,'users',me.id),{username:n});me.username=n;show()};
$('go').onclick=async()=>{const d=await taken($('find').value.replace('@','').trim().toLowerCase());if(!d)return alert('Не найден');
 const m=[me.id,d.id].sort(),id=m.join('_');await setDoc(doc(db,'chats',id),{members:m,names:{[me.id]:me.name,[d.id]:d.data().name}},{merge:true});open(id,d.id,d.data().name)};
function open(id,uid,name){chat=id;peer={uid,name};tab('chat');$('title').textContent=name;unMsg?.();
 unMsg=on(q(col(db,'chats',id,'m'),orderBy('ts'),limitToLast(60)),s=>{$('msgs').replaceChildren(...s.docs.map(d=>{const m=d.data(),e=el('div','msg'+(m.from==me.id?' me':''));
  if(m.fid)fileView(e,m);else if(m.url){const x=el(m.type=='video'?'video':'img');x.src=m.url;x.controls=true;x.playsInline=true;e.append(x)}else e.append(m.text);
  e.append(el('small','',new Date(m.ts).toTimeString().slice(0,5)+(d.metadata.hasPendingWrites?' 🕓':' ✓')));if(m.like)e.append(' ❤️');e.ondblclick=()=>updateDoc(d.ref,{like:!m.like});
  e.oncontextmenu=x=>{if(m.from==me.id){x.preventDefault();if(window.confirm('Удалить сообщение у всех?'))F.deleteDoc(d.ref)}};return e}));$('msgs').scrollTop=1e9},fail)}
$('back').onclick=()=>{rec&&rec.stop();chat=null;unMsg?.();tab('home')};
function post(data,last){const id=chat;addDoc(col(db,'chats',id,'m'),{...data,from:me.id,ts:Date.now()}).catch(fail);updateDoc(doc(db,'chats',id),{last,by:me.id,at:now()}).catch(fail);push(last)}
$('send').onclick=()=>{const t=$('text').value.trim();if(t){post({text:t},t.slice(0,80));$('text').value=''}};
$('text').onkeydown=e=>{if(e.key=='Enter')$('send').click()};
async function shrink(f){if($('raw').checked||!/jpeg|png|bmp/.test(f.type))return f;const i=await createImageBitmap(f),k=Math.min(1,1600/Math.max(i.width,i.height)),c=el('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return new File([await new Promise(r=>c.toBlob(r,'image/webp',.82))],'p.webp',{type:'image/webp'})}
const part=(c,f,i)=>doc(db,'chats',c,'f',f+'_'+i),SIZE=9e5;
async function chunks(f){if(f.size>5e6)throw Error('Аудио и документы пока до 5 МБ');const id=chat,fid=crypto.randomUUID(),n=Math.ceil(f.size/SIZE)||1;
 for(let i=0;i<n;i++)await setDoc(part(id,fid,i),{d:F.Bytes.fromUint8Array(new Uint8Array(await f.slice(i*SIZE,(i+1)*SIZE).arrayBuffer()))});
 if(chat==id)post({fid,n,name:f.name,mime:f.type,size:f.size},f.type.startsWith('audio')?'🎤 Аудио':'📄 '+f.name)}
function fileView(e,m){const audio=m.mime?.startsWith('audio'),b=el('button','',(audio?'▶ Слушать ':'⬇ ')+m.name),c=chat;e.append(b);
 b.onclick=async()=>{const p=[];for(let i=0;i<m.n;i++)p.push((await getDoc(part(c,m.fid,i))).data().d.toUint8Array());
  const url=URL.createObjectURL(new Blob(p,{type:audio?m.mime:'application/octet-stream'}));
  if(audio){const a=el('audio');a.src=url;a.controls=a.autoplay=true;b.replaceWith(a)}else{const a=el('a');a.href=url;a.download=m.name;a.click()}}}
async function send(f){const id=chat,video=f.type.startsWith('video');$('title').textContent='Загрузка…';
 try{if(/^(image\/(jpeg|png|webp|gif|bmp|avif)|video\/(mp4|webm|quicktime))$/.test(f.type)){if(f.size>95e6)throw Error('Через сервер пока до 95 МБ');
   const d=new FormData();d.append('source',await shrink(f));const url=(await api('/upload',d)).image?.url;if(!url)throw Error('нет ссылки');if(chat==id)post({url,type:video?'video':'image'},video?'Видео':'Фото')}
  else await chunks(f)}catch(x){fail(x)}$('title').textContent=peer.name}
$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)send(f)};
$('mic').onclick=async()=>{if(rec)return rec.stop();const s=await navigator.mediaDevices.getUserMedia({audio:true}),p=[],id=chat;rec=new MediaRecorder(s);rec.ondataavailable=e=>p.push(e.data);
 rec.onstop=()=>{s.getTracks().forEach(t=>t.stop());const type=rec.mimeType;rec=null;$('mic').textContent='🎤';if(chat==id)send(new File(p,'voice',{type}))};rec.start();$('mic').textContent='⏹'};
let pc,stream,cref;
async function setup(video){const ice=await api('/turn').catch(()=>[{urls:'stun:stun.l.google.com:19302'}]);stream=await navigator.mediaDevices.getUserMedia({audio:true,video});pc=new RTCPeerConnection({iceServers:ice});stream.getTracks().forEach(t=>pc.addTrack(t,stream));$('local').srcObject=stream;pc.ontrack=e=>$('remote').srcObject=e.streams[0]}
const ice=(mine,theirs)=>{pc.onicecandidate=e=>e.candidate&&addDoc(col(cref,mine),e.candidate.toJSON());subs.push(on(col(cref,theirs),s=>s.docChanges().forEach(x=>pc?.addIceCandidate(x.doc.data()))))};
function screen(name,inc){$('callName').textContent=name;$('call').hidden=false;$('accept').hidden=!inc}
function end(send){if(send&&cref)updateDoc(cref,{status:'end'});subs.forEach(f=>f());subs=[];stream?.getTracks().forEach(t=>t.stop());pc?.close();pc=stream=cref=null;$('call').hidden=true}
async function start(video){await setup(video);cref=doc(col(db,'calls'));screen(peer.name);const o=await pc.createOffer();
 await setDoc(cref,{from:me.id,to:peer.uid,name:me.name,video,status:'ring',ts:Date.now(),offer:o.toJSON()});ice('a','b');await pc.setLocalDescription(o);push('📞 Входящий звонок');
 subs.push(on(cref,s=>{const c=s.data();if(c?.status=='end')end();else if(c?.answer&&!pc.remoteDescription)pc.setRemoteDescription(c.answer)}))}
function incoming(ref,c){cref=ref;screen(c.name,true);note(c.name,'Входящий звонок');subs.push(on(ref,s=>s.data()?.status=='end'&&end()));
 $('accept').onclick=async()=>{$('accept').hidden=true;await setup(c.video);await pc.setRemoteDescription(c.offer);ice('b','a');const a=await pc.createAnswer();await pc.setLocalDescription(a);await updateDoc(ref,{answer:a.toJSON(),status:'on'})}}
$('audio').onclick=()=>start(false);$('video').onclick=()=>start(true);$('hang').onclick=()=>end(true);
$('mute').onclick=()=>stream?.getAudioTracks().forEach(t=>t.enabled=!t.enabled);
