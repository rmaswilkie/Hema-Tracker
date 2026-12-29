(()=>{
const $=id=>document.getElementById(id),today=()=>new Date().toISOString().slice(0,10);
const blank=()=>({weapon:'German Longsword',sessions:[],sparring:[],fitness:[],goals:[],tournaments:[],skills:[['Distance management',2],['Timing',2],['Footwork',2],['Cutting mechanics',2],['Thrusting',2],['Bind work',2],['Winding',2],['Defence',2],['Counter-attacking',2],['Tactical decision-making',2],['Pressure management',2],['Afterblow management',2],['Initiative (Vor)',2],['Indes / reaction',2]],tab:'dashboard'});
let data=blank();try{const saved=JSON.parse(localStorage.getItem('hema-performance-v1'));if(saved)data={...data,...saved}}catch(e){}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const v=id=>$(id)?.value?.trim()||'',n=id=>Number(v(id))||0;
const field=(label,id,type='text',placeholder='',full=false)=>`<div class="field ${full?'full':''}"><label for="${id}">${label}</label><input id="${id}" type="${type}" placeholder="${placeholder}" ${type==='date'?'':type==='number'?'min="0"':''}></div>`;
const area=(label,id,placeholder='')=>`<div class="field full"><label for="${id}">${label}</label><textarea id="${id}" placeholder="${placeholder}"></textarea></div>`;
const sel=(label,id,opts)=>`<div class="field"><label for="${id}">${label}</label><select id="${id}" style="max-width:none;width:100%">${opts.map(x=>`<option>${esc(x)}</option>`).join('')}</select></div>`;
const card=(title,body)=>`<section class="card"><h2>${title}</h2>${body}</section>`;
const metric=(l,x,s)=>`<div class="card"><div class="muted">${l}</div><div class="metric">${x}</div><div class="muted">${s}</div></div>`;
const list=(arr,fn)=>arr.length?[...arr].reverse().map(fn).join(''):'<div class="muted">No records yet. Add your first entry to get started.</div>';
const save=()=>localStorage.setItem('hema-performance-v1',JSON.stringify(data));
const add=(key,obj)=>{data[key].push({id:Date.now()+Math.random(),...obj});save();render()};
function render(){
 $('weapon').value=data.weapon;$('nav').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.tab===data.tab));
 const ss=data.sessions,sp=data.sparring,win=sp.filter(x=>x.result==='Win').length,mins=ss.reduce((a,x)=>a+x.duration,0);
 let h='';
 if(data.tab==='dashboard'){
 h=`<div class="metrics">${metric('Training sessions',ss.length,'Logged sessions')}${metric('Training hours',(mins/60).toFixed(1),'Total time')}${metric('Sparring bouts',sp.length,'Recorded bouts')}${metric('Win rate',sp.length?Math.round(win/sp.length*100)+'%':'—',`${win} wins`)}</div>`;
 h+=card('Training mix',`<div class="fields"><div><b>${ss.filter(x=>x.type==='Technical').length}</b><div class="muted">Technical</div></div><div><b>${ss.filter(x=>x.type==='Sparring').length}</b><div class="muted">Sparring</div></div><div><b>${ss.filter(x=>x.type==='Physical').length}</b><div class="muted">Physical</div></div><div><b>${ss.filter(x=>x.type==='Tactical').length}</b><div class="muted">Tactical</div></div></div>`);
 h+=card('Recent training',list(ss,x=>`<div class="item"><div class="itemtop"><b>${esc(x.focus)}</b><span class="pill">${x.duration} min</span></div><div class="muted">${esc(x.date)} · ${esc(x.type)} · intensity ${x.intensity}/10</div><div class="muted">${esc(x.good||'')}</div></div>`));
 h+=card('Current goals',list(data.goals,x=>`<div class="item"><b>${esc(x.name)}</b><div class="bar"><span style="width:${x.progress}%"></span></div><div class="muted">${x.progress}% · ${esc(x.deadline||'No target date')}</div></div>`));
 h+=`<button class="primary" data-goto="training">＋ Log a training session</button>`;
 }
 if(data.tab==='training'){
 h=card('Log training session',`<div class="fields">${field('Date','t-date','date')}${sel('Session type','t-type',['Technical','Sparring','Physical','Tactical','Open fencing','Competition'])}${field('Duration (minutes)','t-duration','number','90')}${field('Intensity (1–10)','t-intensity','number','7')}${field('Training focus','t-focus','text','e.g. Distance and counter-attacks',true)}${area('What went well?','t-good')}${area('Weaknesses / mistakes','t-bad')}${area('Next session focus','t-next')}</div><button class="primary fullbtn" id="add-session">Save session</button>`);
 h+=card('Training history',list(ss,x=>`<div class="item"><div class="itemtop"><b>${esc(x.focus)}</b><span class="pill">${x.duration} min</span></div><div class="muted">${esc(x.date)} · ${esc(x.type)} · ${x.intensity}/10</div><div class="muted">Went well: ${esc(x.good||'—')}<br>Improve: ${esc(x.bad||'—')}<br>Next: ${esc(x.next||'—')}</div><button class="secondary" data-del="sessions" data-id="${x.id}">Delete</button></div>`));
 }
 if(data.tab==='skills'){
 h=card('Skill assessment',`<p class="muted">Rate 1 (beginner) to 5 (competition ready). Reassess every 4–6 weeks.</p>`+data.skills.map((x,i)=>`<div class="item"><div class="itemtop"><b>${esc(x[0])}</b><b>${x[1]}/5</b></div><input class="range" data-skill="${i}" type="range" min="1" max="5" value="${x[1]}"></div>`).join('')+`<button class="primary fullbtn" id="save-skills">Save assessment</button>`);
 h+=card('Skill profile',data.skills.map(x=>`<div class="item"><div class="itemtop"><span>${esc(x[0])}</span><b>${x[1]}/5</b></div><div class="bar"><span style="width:${x[1]*20}%"></span></div></div>`).join(''));
 }
 if(data.tab==='sparring'){
 h=card('Record a sparring bout',`<div class="fields">${field('Date','s-date','date')}${field('Opponent','s-opponent','text','Opponent name')}${sel('Opponent style','s-style',['Aggressive','Defensive','Counter-attacker','Technical / bind focused','Fast / mobile','Unknown'])}${sel('Result','s-result',['Win','Loss','Draw'])}${field('Points scored','s-for','number','0')}${field('Points conceded','s-against','number','0')}${field('Afterblows received','s-after','number','0')}${field('Clean hits scored','s-clean','number','0')}${area('Tactical observations','s-notes','What worked? What failed?')}</div><button class="primary fullbtn" id="add-spar">Save bout</button>`);
 h+=card('Bout history',list(sp,x=>`<div class="item"><div class="itemtop"><b>${esc(x.opponent)}</b><span class="pill">${esc(x.result)}</span></div><div class="muted">${esc(x.date)} · ${esc(x.style)}</div><div>Score ${x.for}–${x.against} · Afterblows ${x.after} · Clean hits ${x.clean}</div><div class="muted">${esc(x.notes)}</div><button class="secondary" data-del="sparring" data-id="${x.id}">Delete</button></div>`));
 }
 if(data.tab==='fitness'){
 h=card('Fitness assessment',`<div class="fields">${field('Date','f-date','date')}${sel('Test type','f-type',['Explosive lunge (reps)','Pull-ups (reps)','Plank (seconds)','Skipping (seconds)','3-minute round output','Grip strength (kg)','Mobility score (1–10)','Other'])}${field('Result','f-result','number','Enter result')}${field('Unit','f-unit','text','reps / seconds / kg')}${area('Notes','f-notes','Test conditions and observations')}</div><button class="primary fullbtn" id="add-fitness">Save assessment</button>`);
 h+=card('Fitness history',list(data.fitness,x=>`<div class="item"><b>${esc(x.type)}: ${x.result} ${esc(x.unit)}</b><div class="muted">${esc(x.date)} · ${esc(x.notes)}</div><button class="secondary" data-del="fitness" data-id="${x.id}">Delete</button></div>`));
 }
 if(data.tab==='tournaments'){
 h=card('Record tournament',`<div class="fields">${field('Event name','c-name','text','Tournament')}${field('Date','c-date','date')}${field('Placement / result','c-place','text','e.g. 3rd place')}${field('Fights won','c-wins','number','0')}${field('Fights lost','c-losses','number','0')}${field('Weapon','c-weapon','text',data.weapon)}${area('Tournament review','c-notes','Performance, tactical observations and lessons learned')}</div><button class="primary fullbtn" id="add-comp">Save tournament</button>`);
 h+=card('Competition history',list(data.tournaments,x=>`<div class="item"><b>${esc(x.name)}</b><div class="muted">${esc(x.date)} · ${esc(x.weapon)}</div><div>${esc(x.place)} · ${x.wins} wins / ${x.losses} losses</div><div class="muted">${esc(x.notes)}</div><button class="secondary" data-del="tournaments" data-id="${x.id}">Delete</button></div>`));
 }
 if(data.tab==='goals'){
 h=card('Create development goal',`<div class="fields">${field('Goal','g-name','text','e.g. Improve counter-attacking')}${sel('Priority','g-priority',['High','Medium','Low'])}${field('Target date','g-date','date')}${field('Progress (%)','g-progress','number','0')}${area('Plan / success criteria','g-plan','Drills, sparring targets and assessment criteria')}</div><button class="primary fullbtn" id="add-goal">Add goal</button>`);
 h+=card('Development goals',list(data.goals,x=>`<div class="item"><div class="itemtop"><b>${esc(x.name)}</b><span class="pill">${esc(x.priority)}</span></div><div class="bar"><span style="width:${x.progress}%"></span></div><div class="muted">${x.progress}% · Target ${esc(x.deadline||'Not set')}</div><div class="muted">${esc(x.plan)}</div><button class="secondary" data-progress="${x.id}">+10% progress</button> <button class="secondary" data-del="goals" data-id="${x.id}">Delete</button></div>`));
 }
 $('content').innerHTML=h;
}
$('weapon').addEventListener('change',()=>{data.weapon=$('weapon').value;save()});
$('nav').addEventListener('click',e=>{let b=e.target.closest('[data-tab]');if(b){data.tab=b.dataset.tab;save();render()}});
$('content').addEventListener('input',e=>{if(e.target.dataset.skill!==undefined)data.skills[+e.target.dataset.skill][1]=+e.target.value});
$('content').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.goto){data.tab=b.dataset.goto;render();return}
 if(b.dataset.del){data[b.dataset.del]=data[b.dataset.del].filter(x=>String(x.id)!==b.dataset.id);save();render();return}
 if(b.dataset.progress){let g=data.goals.find(x=>String(x.id)===b.dataset.progress);g.progress=Math.min(100,g.progress+10);save();render();return}
 if(b.id==='save-skills'){save();render();return}
 if(b.id==='add-session'){if(!v('t-focus')||!n('t-duration'))return alert('Enter a focus and duration.');add('sessions',{date:v('t-date')||today(),type:v('t-type'),duration:n('t-duration'),intensity:n('t-intensity'),focus:v('t-focus'),good:v('t-good'),bad:v('t-bad'),next:v('t-next')})}
 if(b.id==='add-spar'){if(!v('s-opponent'))return alert('Enter an opponent.');add('sparring',{date:v('s-date')||today(),opponent:v('s-opponent'),style:v('s-style'),result:v('s-result'),for:n('s-for'),against:n('s-against'),after:n('s-after'),clean:n('s-clean'),notes:v('s-notes')})}
 if(b.id==='add-fitness'){if(!v('f-result'))return alert('Enter a result.');add('fitness',{date:v('f-date')||today(),type:v('f-type'),result:n('f-result'),unit:v('f-unit'),notes:v('f-notes')})}
 if(b.id==='add-comp'){if(!v('c-name'))return alert('Enter an event name.');add('tournaments',{name:v('c-name'),date:v('c-date')||today(),place:v('c-place'),wins:n('c-wins'),losses:n('c-losses'),weapon:v('c-weapon'),notes:v('c-notes')})}
 if(b.id==='add-goal'){if(!v('g-name'))return alert('Enter a goal.');add('goals',{name:v('g-name'),priority:v('g-priority'),deadline:v('g-date'),progress:Math.min(100,n('g-progress')),plan:v('g-plan')})}
});
const download=(name,content,type)=>{let a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
const tools=document.createElement('section');tools.className='card';tools.innerHTML='<h2>Data management</h2><p class="muted">Export a spreadsheet or save a full backup file. Keep backups somewhere safe.</p><div class="fields"><button class="primary" id="csv">Export CSV</button><button class="secondary" id="backup">Backup JSON</button><label class="field full">Restore from JSON backup<input id="restore" type="file" accept=".json,application/json"></label></div>';
$('content').after(tools);
$('csv').onclick=()=>{let rows=[['Category','Date','Name / Focus','Type / Result','Details']];for(let x of data.sessions)rows.push(['Training',x.date,x.focus,x.type,`${x.duration} min; intensity ${x.intensity}; good: ${x.good}; weaknesses: ${x.bad}; next: ${x.next}`]);for(let x of data.sparring)rows.push(['Sparring',x.date,x.opponent,x.result,`style ${x.style}; score ${x.for}-${x.against}; afterblows ${x.after}; clean hits ${x.clean}; ${x.notes}`]);for(let x of data.fitness)rows.push(['Fitness',x.date,x.type,x.result,`${x.unit}; ${x.notes}`]);for(let x of data.tournaments)rows.push(['Tournament',x.date,x.name,x.place,`${x.weapon}; ${x.wins} wins; ${x.losses} losses; ${x.notes}`]);for(let x of data.goals)rows.push(['Goal',x.deadline,x.name,x.priority,`${x.progress}%; ${x.plan}`]);for(let x of data.skills)rows.push(['Skill',today(),x[0],x[1]+'/5','']);download('HEMA-performance.csv',rows.map(r=>r.map(y=>'"'+String(y??'').replace(/"/g,'""')+'"').join(',')).join('\n'),'text/csv')};
$('backup').onclick=()=>download('HEMA-performance-backup.json',JSON.stringify(data,null,2),'application/json');
$('restore').onchange=async e=>{try{let x=JSON.parse(await e.target.files[0].text());if(!x.sessions||!x.skills)throw Error();data={...blank(),...x};save();render();alert('Backup restored.')}catch(err){alert('Could not read that backup file.')}};
render();
})();