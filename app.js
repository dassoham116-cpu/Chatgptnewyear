(() => {
  const $ = id => document.getElementById(id);
  const builder = $('builder'), greeting = $('greeting'), form = $('wishForm');
  const templates = {
    warm: 'May this new year bring you peace in your heart, joy in the little things, and beautiful memories that stay with you forever. Wishing you a wonderful 2027!',
    success: 'A new year means new chances to dream bigger, grow stronger and make things happen. May 2027 take you closer to everything you wish for. Keep shining!',
    friend: 'Life is better with a friend like you in it. Here’s to more laughs, unforgettable memories and exciting adventures. Have the happiest 2027!',
    family: 'Wishing you a year filled with good health, togetherness, warmth and countless reasons to smile. Grateful for you, today and always. Happy 2027!'
  };
  let selectedTheme = 'midnight', currentLink = location.href, audioCtx = null, soundOn = false, musicTimer = null, toastTimer = null, runToken = 0;
  const themes = ['midnight','purple','aurora'];
  function setTheme(theme){ if(!themes.includes(theme)) theme='midnight'; selectedTheme=theme; document.body.dataset.theme=theme; document.querySelectorAll('.theme-choice').forEach(b=>b.classList.toggle('active',b.dataset.themeChoice===theme)); }
  document.querySelectorAll('.theme-choice').forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.themeChoice)));
  $('template').addEventListener('change',e=>{if(e.target.value==='custom'){$('message').focus();return}$('message').value=templates[e.target.value]||'';updateCount();});
  function updateCount(){$('charCount').textContent=`${$('message').value.length} / 500`;}
  $('message').addEventListener('input',updateCount);
  function encode(data){const bytes=new TextEncoder().encode(JSON.stringify(data));let binary='';bytes.forEach(b=>binary+=String.fromCharCode(b));return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
  function decode(value){const base=value.replace(/-/g,'+').replace(/_/g,'/');const padded=base+'='.repeat((4-base.length%4)%4);const binary=atob(padded);const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));return JSON.parse(new TextDecoder().decode(bytes));}
  function makeLink(data){const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('wish',encode(data));return url.toString();}
  function toast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300);}
  function showGreeting(data,link){$('greetingName').textContent=data.recipient;$('greetingMessage').textContent=data.message;$('greetingSender').textContent=`With love, ${data.sender}`;setTheme(data.theme);currentLink=link||location.href;builder.classList.add('hidden');greeting.classList.remove('hidden');runIntro();}
  function runIntro(){const token=++runToken;const count=$('countdown'),content=$('wishContent');content.classList.add('hidden');count.classList.remove('hidden');let n=3;count.textContent=n;const timer=setInterval(()=>{if(token!==runToken){clearInterval(timer);return}n--;if(n>0){count.textContent=n}else{clearInterval(timer);count.classList.add('hidden');content.classList.remove('hidden');launchBurst()}},850);}
  form.addEventListener('submit',e=>{e.preventDefault();const data={recipient:$('recipient').value.trim(),sender:$('sender').value.trim(),message:$('message').value.trim(),theme:selectedTheme};if(!data.recipient||!data.sender||!data.message){toast('Please complete all fields.');return}const link=makeLink(data);if(link.length>8000){toast('That message makes the link too long. Please shorten it.');return}history.pushState({},'',link);showGreeting(data,link);});
  $('replay').addEventListener('click',runIntro);
  $('createAnother').addEventListener('click',()=>{runToken++;stopSound();history.pushState({},'',location.pathname);greeting.classList.add('hidden');builder.classList.remove('hidden');window.scrollTo({top:0,behavior:'smooth'});});
  async function copyLink(){try{await navigator.clipboard.writeText(currentLink);toast('Your greeting link is copied!')}catch{const t=document.createElement('textarea');t.value=currentLink;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();toast('Your greeting link is copied!')}}
  $('copyLink').addEventListener('click',copyLink);
  $('whatsapp').addEventListener('click',()=>{const text=`A little New Year surprise for you ✨\n${currentLink}`;window.open(`https://wa.me/?text=${encodeURIComponent(text)}`,'_blank','noopener,noreferrer');});
  function startSound(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC){toast('Audio is not supported in this browser.');return}if(!audioCtx)audioCtx=new AC();audioCtx.resume();soundOn=true;updateSoundButton();let step=0;const notes=[261.63,329.63,392,523.25,392,329.63];clearInterval(musicTimer);musicTimer=setInterval(()=>{if(!soundOn)return;const now=audioCtx.currentTime;const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='sine';osc.frequency.value=notes[step++%notes.length];gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.035,now+.08);gain.gain.exponentialRampToValueAtTime(.0001,now+1.1);osc.connect(gain);gain.connect(audioCtx.destination);osc.start(now);osc.stop(now+1.15)},520);}
  function stopSound(){soundOn=false;clearInterval(musicTimer);if(audioCtx)audioCtx.suspend();updateSoundButton();}
  function updateSoundButton(){const label=soundOn?'Sound on':'Sound off';$('headerSound').innerHTML=`♫ <span>${label}</span>`;}
  function toggleSound(){if(soundOn)stopSound();else startSound();}
  $('headerSound').addEventListener('click',toggleSound);
  const canvas=$('fireworks'),ctx=canvas.getContext('2d');let W=0,H=0,particles=[],lastAuto=0;
  function resize(){W=canvas.width=Math.floor(innerWidth*devicePixelRatio);H=canvas.height=Math.floor(innerHeight*devicePixelRatio);canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);W=innerWidth;H=innerHeight;}
  addEventListener('resize',resize);resize();
  function burst(x,y){const palette=['#f4d79e','#ffffff','#8fc5ff','#d6a7ff','#91e4d0','#e9a8a8'];const count=innerWidth<600?48:78;for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=1.1+Math.random()*4.1;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:55+Math.random()*35,max:90,size:1+Math.random()*1.8,color:palette[Math.floor(Math.random()*palette.length)]});}}
  function launchBurst(){for(let i=0;i<5;i++)setTimeout(()=>burst(innerWidth*(.18+Math.random()*.64),innerHeight*(.12+Math.random()*.43)),i*260);}
  function frame(t){ctx.clearRect(0,0,W,H);if(t-lastAuto>1250){lastAuto=t;if(Math.random()<.55)burst(innerWidth*(.12+Math.random()*.76),innerHeight*(.12+Math.random()*.5));}particles=particles.filter(p=>p.life>0);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.018;p.vx*=.992;p.life--;ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.shadowBlur=9;ctx.shadowColor=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;ctx.shadowBlur=0;requestAnimationFrame(frame);}requestAnimationFrame(frame);
  // A shared URL opens directly into its personalized greeting.
  const params=new URLSearchParams(location.search);const payload=params.get('wish');if(payload){try{const data=decode(payload);if(typeof data.recipient==='string'&&typeof data.sender==='string'&&typeof data.message==='string'&&data.message.length<=500){showGreeting({recipient:data.recipient.slice(0,50),sender:data.sender.slice(0,50),message:data.message,theme:data.theme},location.href)}else throw new Error('Invalid greeting')}catch{toast('This greeting link looks incomplete or invalid. Create a new one.');}}
})();
