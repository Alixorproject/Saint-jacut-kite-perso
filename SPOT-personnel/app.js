const $=s=>document.getElementById(s),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;'),today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'}),dirs='N NNE NE ENE E ESE SE SSE S SSO SO OSO O ONO NO NNO'.split(' '),names=spots.map(s=>s[0]),labels=['Date','Début','Fin','Spot','Direction','Aile (m²)','Support','Plan d’eau','Note /10','Remarques','Vent moyen (nd)','Rafale (nd)','Coefficient']
const exportFields=[...labels,'Marée au départ','Niveau estimé (m)'];let rows=JSON.parse(localStorage.getItem('tnt-demo')||'null')||seed,page=0
const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3)),duration=r=>(minutes(r[2])-minutes(r[1])+1440)%1440,hours=m=>Math.floor(m/60)+' h '+(m%60?String(m%60).padStart(2,'0'):''),fmt=d=>new Date(d+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}),opts=a=>a.map(x=>'<option>'+esc(x)+'</option>').join(''),archive='https://avelet.diabox.com/?id=108'
function show(n=0){
page=n

document.querySelectorAll('nav button').forEach((b,i)=>{b.onclick=()=>show(i);b.classList.toggle('active',i===n)})
let done=rows.filter(r=>r[0]<=today)
$('stats').innerHTML=[[done.length,'Sessions passées'],[hours(done.reduce((a,r)=>a+duration(r),0)),'Sur l’eau'],[new Set(done.map(r=>r[3])).size,'Spots explorés']].map(([x,y])=>'<div><b>'+x+'</b>'+y+'</div>').join('')
if(n===1){$('body').innerHTML='<div class="bar"><h2>Diabox · Port de Saint-Cast</h2></div><section class="card"><b>Retrouver le vent d’une session</b><p>Ouvre « Archives Données » sur Diabox et sélectionne la date de ta sortie. Pour récupérer un fichier, choisis « Générateur de fichiers » sur le site de la station.</p><div class="line"><a class="primary" style="margin:0" target="_blank" rel="noopener" href="'+archive+'">Archives Diabox ↗</a><a href="https://data.diabox.com/?data=live&id=108&lang=fr&page=view" target="_blank" rel="noopener">Temps réel ↗</a></div><p>Les relevés du port peuvent différer du vent sur le spot. Reporte manuellement les valeurs en nœuds dans ta fiche. Aucune synchronisation automatique.</p></section><div class="bar"><h2>Relevés à compléter</h2></div><div class="grid">'+done.filter(r=>names.indexOf(r[3])<19&&(!r[10]||!r[11])).map(r=>'<button class="card" onclick="edit('+rows.indexOf(r)+')">'+esc(r[3])+'<small>'+fmt(r[0])+' · '+r[1]+' – '+r[2]+'</small></button>').join('')+'</div>';return}
$('body').innerHTML='<div class="bar"><h2>Mes sessions</h2><select aria-label="Spot" id="spot" onchange="list()"><option value="">Tous les spots</option>'+opts(names)+'</select><select id="board" aria-label="Support" onchange="list()"><option value="">Tous les supports</option>'+opts(boards)+'</select><button onclick="downloadCSV()">↓ Exporter CSV</button></div><section><table><thead><tr><th>Date</th><th>Spot</th><th>Vent</th><th class="desk">Aile</th><th>Support</th><th class="water">Plan d’eau</th><th class="desk">Durée</th><th class="desk">Note</th><th></th></tr></thead><tbody id="list"></tbody></table></section>';list()}
const boards=['Surf / directionnelle','Foil','Twin-tip','Autre']
function filtered(){return rows.filter(r=>(!$('spot').value||$('spot').value===r[3])&&(!$('board').value||$('board').value===r[6])).sort((a,b)=>Number(a[0]>today)-Number(b[0]>today)||(b[0]+b[1]).localeCompare(a[0]+a[1]))}
function list(){$('list').innerHTML=filtered().map(r=>`<tr tabindex="0" onkeydown="if(event.key==='Enter')this.click()" onclick="edit(${rows.indexOf(r)})"><td>${fmt(r[0])}<small>${r[1]} – ${r[2]}</small>${r[0]>today?'<small class="warn">Date à vérifier</small>':''}</td><td><b>${esc(r[3])}</b><small class="mobile">${r[5]?r[5]+' m²':''}</small></td><td>${r[4]?'<i aria-hidden="true" title="Sens du déplacement du vent" style="transform:rotate('+((dirs.indexOf(r[4])*22.5+180)%360)+'deg)">↑</i>'+r[4]:'—'}<small>${r[10]?r[10]+' nd':''}</small></td><td class="desk">${r[5]?r[5]+' m²':'—'}</td><td><span class="pill ${r[6]==='Foil'?'foil':''}">${r[6].split(' /')[0]}</span></td><td class="water">${esc(r[7])||'—'}</td><td class="desk">${hours(duration(r))}</td><td class="desk">${r[8]?r[8]+'/10':'—'}</td><td>›</td></tr>`).join('')||'<tr><td colspan="9">Aucune session pour ces filtres.</td></tr>'}
function save(next){try{localStorage.setItem('tnt-demo',JSON.stringify(next))}catch{alert('Stockage indisponible. Modifications non enregistrées.');return}rows=next;$('modal').close();show(page)}
function openLog(preset){
 if($('modal').open)return
 show();window.scrollTo(0,0)
 if(preset)edit(-1,preset)
}
function edit(i=-1,preset=[]){
let r=rows[i]||[preset[0]||today,preset[1]||'',preset[1]?clock(minutes(preset[1])+90):'',preset[3]||''],types=['date','time','time',names,dirs,'number',boards,['Flat','Clapot léger','Clapot','Vagues','Houle'],'number','textarea','number','number','number']
$('title').textContent=i<0?'Nouvelle session':'Modifier la session'
$('fields').innerHTML=[0,3,1,2,4,5,6,7,10,11,12,8,9].map(j=>{let t=types[j],a=' id="f'+j+'" '+([0,1,2,3,6].includes(j)?'required':'');return '<label>'+labels[j]+(Array.isArray(t)?'<select'+a+'><option value="">—</option>'+opts(t)+'</select>':j===9?'<textarea rows="3"'+a+'></textarea>':'<input type="'+t+'" '+a+(t==='number'?' min="0" step="'+(j===12?1:0.1)+'"':'')+(j===8?' max="10"':'')+'>')+'</label>'}).join('')
types.forEach((_,j)=>$('f'+j).value=r[j]||'')
$('del').hidden=i<0;$('del').style.display=i<0?'none':'inline-block';$('del').onclick=()=>{if(confirm('Supprimer cette session ?'))save(rows.filter((_,k)=>k!==i))}
let values=r.slice(13,15),token=0,auto=''
function display(){
 $('tide').textContent=values.length?'Marée estimée au départ · '+values[0]+' · '+values[1]+' m · coefficient indicatif modifiable':''
}
display()
async function refresh(){
 const id=++token
 values=[];display()
 if($('f12').value===auto)$('f12').value=''
 try{
 const data=await parent.document.getElementById('viewer').contentWindow.tideKite?.(...[0,1,3].map(j=>$('f'+j).value))
 if(id!==token||!data||$('f0').oninput!==bound)return
 if(!$('f12').value)$('f12').value=auto=data[0]
 values=data.slice(1);display()
 }catch{}
}
let suggested=i<0&&!!preset[1]
$('f2').oninput=()=>suggested=false
for(const j of [0,1,3])$('f'+j).oninput=()=>{
 if(j===1&&suggested&&$('f1').value)$('f2').value=clock(minutes($('f1').value)+90)
 return refresh()
}
const bound=$('f0').oninput; if(i<0||!values.length)refresh()
$('form').onsubmit=e=>{e.preventDefault();let next=rows.slice(),v=types.map((_,j)=>$('f'+j).value);if(!duration(v))return alert('Vérifie les heures de début et de fin.');next[i<0?rows.length:i]=v.concat(values);save(next)}
$('modal').showModal()}
function downloadCSV(){const labels=[...exportFields];let csv=[labels,...filtered()].map(r=>labels.map((_,j)=>'"'+String(r[j]||'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download='sessions-spot.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
show()

function clock(m){return [Math.floor(m/60)%24,m%60].map(x=>String(x).padStart(2,'0')).join(':')}
