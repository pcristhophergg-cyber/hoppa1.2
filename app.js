const roles = {
  'Paul': {tipo:'Jefatura', responsabilidad:'Modifica prioridades, aprueba aumentos y revisa sobreconsumos.', permisos:['Programar','Modificar horarios','Aprobar aumentos','Ver reportes','Ver stock crítico']},
  'Cristóbal': {tipo:'Jefatura', responsabilidad:'Prioriza la logística diaria y aprueba aumentos de material.', permisos:['Modificar horarios','Aprobar aumentos','Ver reportes','Ver stock crítico']},
  'Gonzalo': {tipo:'Jefatura', responsabilidad:'Ordena prioridades de terminaciones y libera cambios de horario.', permisos:['Modificar horarios','Aprobar aumentos','Ver reportes','Ver stock crítico']},
  'Felipe': {tipo:'Oficina Técnica', responsabilidad:'Asigna cantidades máximas por partida, piso y departamento.', permisos:['Asignar cantidades','Ver consumos','Ver stock crítico']},
  'Luis': {tipo:'Jefe de Bodega', responsabilidad:'Carga stock disponible, entradas, camiones y despachos.', permisos:['Cargar stock','Registrar despacho','Ver agenda','Ver stock crítico']},
  'Luciano': {tipo:'Supervisor de reparto', responsabilidad:'Distribuye material, confirma entregas y descuenta stock automáticamente.', permisos:['Registrar despacho','Confirmar entrega','Registrar adicional','Ver stock crítico']},
  'José': {tipo:'Supervisor', responsabilidad:'Programa y recibe materiales de sus partidas.', permisos:['Crear solicitud','Confirmar recepción','Ver stock crítico']},
  'Paulina': {tipo:'Supervisora', responsabilidad:'Programa y recibe materiales de sus partidas.', permisos:['Crear solicitud','Confirmar recepción','Ver stock crítico']},
  'Nicol': {tipo:'Supervisora', responsabilidad:'Programa y recibe materiales de sus partidas.', permisos:['Crear solicitud','Confirmar recepción','Ver stock crítico']}
};
const state = {
  tab:'inicio', user:'Paul', selectedSlot:null,
  stock:[
    {mat:'Cemento',stock:850,min:120,unit:'bolsas'},
    {mat:'Acero A63',stock:620,min:100,unit:'unidades'},
    {mat:'Perfil 90CA',stock:210,min:70,unit:'unidades'},
    {mat:'Yeso Cartón',stock:80,min:100,unit:'planchas'},
    {mat:'Pintura Blanca',stock:45,min:60,unit:'galones'},
    {mat:'Cerámica Baño',stock:20,min:30,unit:'cajas'},
    {mat:'Adhesivo Cerámico',stock:12,min:20,unit:'sacos'}
  ],
  authorizations:[
    {sup:'Nicol',partida:'Cerámicos',destino:'Depto 804',mat:'Cerámica Baño',asignado:20,entregado:20,extra:3,estado:'Pendiente aprobación'},
    {sup:'José',partida:'Tabiquería',destino:'Piso 9',mat:'Perfil 90CA',asignado:35,entregado:28,extra:0,estado:'Dentro de rango'},
    {sup:'Paulina',partida:'Rasgos',destino:'Depto 706',mat:'Yeso Cartón',asignado:12,entregado:10,extra:0,estado:'Dentro de rango'}
  ],
  events:[
    {day:'LUN',slot:'09:00 - 10:00',type:'sol',txt:'Hormigón - José',by:'José'},
    {day:'MAR',slot:'11:00 - 12:00',type:'sol',txt:'Acero - Paulina',by:'Paulina'},
    {day:'MAR',slot:'12:00 - 13:00',type:'dispatch',txt:'Despacho perfiles - Luis',by:'Luis'},
    {day:'MIÉ',slot:'14:00 - 15:00',type:'sol',txt:'Inst. Sanitarias - Nicol',by:'Nicol'},
    {day:'MAR',slot:'16:00 - 17:00',type:'blocked',txt:'ASEO'},
    {day:'MAR',slot:'17:00 - 18:00',type:'blocked',txt:'ASEO'},
    {day:'JUE',slot:'16:00 - 17:00',type:'blocked',txt:'ASEO'},
    {day:'JUE',slot:'17:00 - 18:00',type:'blocked',txt:'ASEO'}
  ]
};
const slots=['09:00 - 10:00','11:00 - 12:00','12:00 - 13:00','14:00 - 15:00','15:00 - 16:00','16:00 - 17:00','17:00 - 18:00'];
const days=['LUN','MAR','MIÉ','JUE','VIE'];
const supervisors=['José','Paulina','Nicol'];
function nav(tab){state.tab=tab;render()}
function setUser(u){state.user=u;render()}
function stockStatus(s){if(s.stock<=s.min) return 'critico'; if(s.stock<=s.min*1.5) return 'bajo'; return 'normal'}
function allowed(day, slot){return !((day==='MAR'||day==='JUE')&&(slot==='16:00 - 17:00'||slot==='17:00 - 18:00'))}
function getEvent(day,slot){return state.events.find(e=>e.day===day&&e.slot===slot)}
function nextFree(day, slot){let dIndex=days.indexOf(day), sIndex=slots.indexOf(slot); for(let d=dIndex; d<days.length; d++){for(let s=(d===dIndex?sIndex+1:0); s<slots.length; s++){if(allowed(days[d],slots[s])&&!getEvent(days[d],slots[s])) return {day:days[d],slot:slots[s]}}} return null}
function selectCell(day,slot){if(!allowed(day,slot)) return alert('Horario bloqueado por aseo. Martes y jueves de 16:00 a 18:00 no se puede programar.'); state.selectedSlot={day,slot}; state.tab='calendario'; render(); setTimeout(()=>document.getElementById('quickForm')?.scrollIntoView({behavior:'smooth'}),50)}
function createRequest(){const sup=val('sup'), partida=val('partida'), material=val('material'), qty=Number(val('qty')), dest=val('dest'), day=val('day'), slot=val('slot'); if(!allowed(day,slot)) return alert('Ese bloque está restringido por aseo.'); const existing=getEvent(day,slot); if(existing && existing.type!=='blocked') return alert('Ese bloque está ocupado. Selecciona otro horario o registra despacho si eres Luis/Luciano.'); state.events.push({day,slot,type:'sol',txt:`${partida} - ${sup}`,by:sup,detail:`${qty} ${material} a ${dest}`}); alert('Solicitud agendada. Se validará contra cantidades de Oficina Técnica y stock disponible.'); render()}
function addDispatch(){const who=val('dispatchBy'), day=val('dispatchDay'), slot=val('dispatchSlot'), mat=val('dispatchMat'); if(!['Luis','Luciano'].includes(who)) return alert('Solo Luis o Luciano pueden registrar despachos.'); if(!allowed(day,slot)) return alert('Ese bloque está restringido por aseo.'); const existing=getEvent(day,slot); if(existing && existing.type==='sol'){const nxt=nextFree(day,slot); if(nxt){existing.day=nxt.day; existing.slot=nxt.slot; existing.txt+=' (desplazado)';} else {existing.slot='SIN BLOQUE';}}
  state.events.push({day,slot,type:'dispatch',txt:`Despacho ${mat} - ${who}`,by:who}); alert('Despacho registrado. Las solicitudes afectadas fueron desplazadas automáticamente.'); render();}
function confirmDelivery(){const item=state.stock.find(x=>x.mat==='Cerámica Baño'); item.stock=Math.max(0,item.stock-3); alert('Entrega confirmada por Luciano. Stock descontado automáticamente y sobreconsumo enviado a jefatura.'); render()}
function val(id){return document.getElementById(id)?.value || ''}
function renderCalendar(){let html='<div class="calendar"><div class="cell head">Hora</div>'+days.map(d=>`<div class="cell head">${d}</div>`).join(''); slots.forEach(slot=>{html+=`<div class="cell time">${slot.replace(' - ','<br>')}</div>`; days.forEach(day=>{const ev=getEvent(day,slot); if(!allowed(day,slot)) html+=`<button class="cell blocked" onclick="selectCell('${day}','${slot}')">ASEO</button>`; else if(ev) html+=`<button class="cell used" onclick="selectCell('${day}','${slot}')"><span class="event ${ev.type==='dispatch'?'dispatch':''}">${ev.txt}<small>${ev.detail||''}</small></span></button>`; else html+=`<button class="cell free" onclick="selectCell('${day}','${slot}')">+ Agendar</button>`;})}); return html+'</div>'}
function quickForm(){const ss=state.selectedSlot||{day:'LUN',slot:'09:00 - 10:00'}; return `<div id="quickForm" class="card form-card"><h2>Agendamiento rápido</h2><p class="muted">Selecciona un bloque libre en el calendario o completa directamente. Martes y jueves 16:00–18:00 quedan bloqueados por aseo.</p><div class="form"><label>Supervisor que programa<select id="sup">${supervisors.map(x=>`<option ${x==='José'?'selected':''}>${x}</option>`).join('')}</select></label><label>Partida<select id="partida"><option>Cerámicos</option><option>Tabiquería</option><option>Rasgos</option><option>Inst. Sanitarias</option><option>Yeso Cartón</option></select></label><label>Material<select id="material">${state.stock.map(s=>`<option>${s.mat}</option>`).join('')}</select></label><label>Cantidad solicitada<input id="qty" type="number" value="10"></label><label>Destino<input id="dest" value="Depto 804"></label><label>Día<select id="day">${days.map(d=>`<option ${d===ss.day?'selected':''}>${d}</option>`).join('')}</select></label><label>Horario<select id="slot">${slots.map(s=>`<option ${s===ss.slot?'selected':''}>${s}</option>`).join('')}</select></label><label class="full">Observación<textarea>Solicitud sujeta a cantidad autorizada por Oficina Técnica.</textarea></label><button class="btn full" onclick="createRequest()">+ Agendar solicitud</button></div></div>`}
function dispatchForm(){return `<div class="card form-card"><h2>Registrar despacho</h2><p class="muted">Luis y Luciano registran llegadas de material. El despacho tiene prioridad y desplaza solicitudes.</p><div class="form"><label>Registrado por<select id="dispatchBy"><option>Luis</option><option>Luciano</option></select></label><label>Material/despacho<input id="dispatchMat" value="Perfiles metálicos"></label><label>Día<select id="dispatchDay">${days.map(d=>`<option>${d}</option>`).join('')}</select></label><label>Horario<select id="dispatchSlot">${slots.map(s=>`<option>${s}</option>`).join('')}</select></label><button class="btn warn full" onclick="addDispatch()">+ Registrar despacho y desplazar solicitudes</button></div></div>`}
function profileCards(){return Object.entries(roles).map(([n,r])=>`<div class="profile"><span class="avatar">${n[0]}</span><b>${n}</b><br><span class="muted">${r.tipo}</span><p>${r.responsabilidad}</p><small>${r.permisos.join(' · ')}</small></div>`).join('')}
function stockTable(){return `<table class="table"><tr><th>Material</th><th>Stock</th><th>Mínimo</th><th>Estado</th></tr>${state.stock.map(s=>`<tr><td>${s.mat}</td><td>${s.stock} ${s.unit}</td><td>${s.min}</td><td><span class="status ${stockStatus(s)}">${stockStatus(s)}</span></td></tr>`).join('')}</table>`}
function authTable(){return `<table class="table"><tr><th>Supervisor</th><th>Partida</th><th>Destino</th><th>Material</th><th>Asignado OT</th><th>Entregado</th><th>Extra</th><th>Estado</th></tr>${state.authorizations.map(a=>`<tr><td>${a.sup}</td><td>${a.partida}</td><td>${a.destino}</td><td>${a.mat}</td><td>${a.asignado}</td><td>${a.entregado}</td><td>${a.extra?`<span class="status critico">+${a.extra}</span>`:'0'}</td><td><span class="status ${a.extra?'critico':'normal'}">${a.estado}</span></td></tr>`).join('')}</table>`}

function supervisorMaterials(user){
  const scopes={
    'José':['Perfil 90CA','Yeso Cartón','Acero A63','Cemento'],
    'Paulina':['Yeso Cartón','Pintura Blanca','Cemento'],
    'Nicol':['Cerámica Baño','Adhesivo Cerámico','Pintura Blanca']
  };
  const mats=scopes[user] || state.stock.map(x=>x.mat);
  return state.stock.filter(x=>mats.includes(x.mat)).map(x=>({
    ...x,
    status:stockStatus(x),
    disponible:x.stock,
    critico:x.min,
    sugerido:Math.max(1,Math.ceil(x.min*0.5))
  }));
}
function supervisorStockTable(){
  const data=supervisorMaterials(state.user);
  return `<div class="responsive-table"><table class="table material-table"><tr><th>Material</th><th>Disponible</th><th>Cantidad crítica</th><th>Stock restante</th><th>Estado</th><th>Acción</th></tr>${data.map(s=>`<tr><td><b>${s.mat}</b><small>${s.unit}</small></td><td>${s.disponible} ${s.unit}</td><td>${s.critico} ${s.unit}</td><td>${Math.max(0,s.stock-s.min)} ${s.unit}</td><td><span class="status ${s.status}">${s.status}</span></td><td><button class="mini-btn" onclick="prefillMaterial('${s.mat}')">Pedir</button></td></tr>`).join('')}</table></div>`
}
function prefillMaterial(mat){
  const el=document.getElementById('homeMaterial');
  if(el) el.value=mat;
  document.getElementById('homeRequest')?.scrollIntoView({behavior:'smooth',block:'start'});
}
function homeRequestForm(){
  const data=supervisorMaterials(state.user);
  return `<div id="homeRequest" class="card col4"><h2>Pedir material a bodega</h2><p class="muted">La solicitud queda visible para Luis/Bodega y Luciano/Reparto.</p><div class="form one"><label>Supervisor<input value="${state.user}" disabled></label><label>Material<select id="homeMaterial">${data.map(s=>`<option>${s.mat}</option>`).join('')}</select></label><label>Cantidad<input id="homeQty" type="number" value="10" min="1"></label><label>Destino<input id="homeDest" value="Depto / Piso"></label><label>Fecha requerida<input id="homeDate" type="date"></label><label>Observación<textarea id="homeObs" placeholder="Ej: urgente para liberar partida, coordinar horario, etc."></textarea></label><button class="btn" onclick="sendHomeRequest()">Enviar solicitud a bodega</button></div></div>`
}
function sendHomeRequest(){
  const mat=val('homeMaterial'), qty=Number(val('homeQty')), dest=val('homeDest'), obs=val('homeObs');
  if(!mat || !qty || !dest) return alert('Completa material, cantidad y destino.');
  const item=state.stock.find(x=>x.mat===mat);
  const alerta=item && qty>item.stock ? ' Stock insuficiente: quedará como solicitud crítica.' : '';
  alert(`Solicitud enviada a bodega: ${qty} ${mat} para ${dest}.${alerta}`);
}
function isSupervisor(){return supervisors.includes(state.user)}

function home(){const r=roles[state.user]; const supervisor=isSupervisor(); return `<div class="grid"><div class="card ${supervisor?'col8':'col8'}"><h2>Inicio · ${state.user}</h2><p><b>${r.tipo}</b> — ${r.responsabilidad}</p><div class="kpis"><div class="kpi bad"><b>${state.stock.filter(s=>stockStatus(s)==='critico').length}</b>Stock crítico</div><div class="kpi warn"><b>8</b>Solicitudes pendientes</div><div class="kpi"><b>2</b>Despachos hoy</div><div class="kpi ok"><b>91%</b>Cumplimiento</div></div><div class="notice"><b>Aviso general:</b> los despachos registrados por Luis o Luciano tienen prioridad y desplazan automáticamente las solicitudes del calendario.</div></div><div class="card col4"><h2>Perfil activo</h2><select class="profile-select" onchange="setUser(this.value)">${Object.keys(roles).map(x=>`<option ${x===state.user?'selected':''}>${x}</option>`).join('')}</select><h3>Acciones disponibles</h3><ul>${r.permisos.map(p=>`<li>${p}</li>`).join('')}</ul></div>${supervisor?`<div class="card col8"><h2>Materiales de mis partidas</h2><p class="muted">Disponible, cantidad crítica y stock restante para decidir qué pedir a bodega.</p>${supervisorStockTable()}</div>${homeRequestForm()}`:`<div class="card col12"><h2>Alertas de sobreconsumo para jefatura</h2>${authTable()}</div>`}</div>`}
function section(){
 if(state.tab==='inicio') return home();
 if(state.tab==='calendario') return `<div class="grid"><div class="card col12"><h2>Calendario de distribución</h2><p class="muted">Presiona un bloque libre para agendar. Martes y jueves de 16:00 a 18:00 bloqueados por aseo.</p><div class="calendar-wrap">${renderCalendar()}</div></div><div class="col6">${quickForm()}</div><div class="col6">${dispatchForm()}</div></div>`;
 if(state.tab==='solicitudes') return quickForm()+`<br><div class="card"><h2>Control de cantidades Oficina Técnica</h2>${authTable()}</div>`;
 if(state.tab==='inventario') return `<div class="grid"><div class="card col8"><h2>Inventario general</h2>${stockTable()}</div><div class="card col4"><h2>Cargar stock - Luis</h2><div class="form one"><label>Material<input value="Cerámica Baño"></label><label>Cantidad entrada<input type="number" value="50"></label><label>Documento<input value="Guía despacho / OC"></label><button class="btn">Actualizar stock</button></div></div></div>`;
 if(state.tab==='entregas') return `<div class="card"><h2>Entrega de material - Luciano</h2><div class="notice"><b>Restricción activa:</b> Depto 804 / Cerámicos ya recibió todo lo autorizado por Oficina Técnica. Una entrega adicional queda marcada como sobreconsumo.</div><button class="btn" onclick="confirmDelivery()">Confirmar entrega adicional registrada</button> <button class="btn secondary">Registrar necesidad adicional</button></div>`;
 if(state.tab==='reportes') return `<div class="card"><h2>Reportes Jefatura</h2><p class="muted">Gonzalo, Cristóbal y Paul modifican horarios, priorizan despachos y aprueban aumentos.</p>${authTable()}</div>`;
 if(state.tab==='perfiles') return `<div class="card"><h2>Perfiles y responsabilidades</h2><div class="profile-list">${profileCards()}</div></div>`;
}
function render(){document.getElementById('app').innerHTML=`<div class="app"><nav class="bar topbar"><div class="brand compact"><img src="assets/aitue-logo.png"><div class="divider"></div><div class="subtitle"><h1>Castellón 227</h1><p>Logística de Materiales</p></div></div><div class="tabs">${['inicio','calendario','solicitudes','inventario','entregas','reportes','perfiles'].map(t=>`<button class="tab ${state.tab===t?'active':''}" onclick="nav('${t}')">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div><div class="name"><span>HOOPPAA</span> · ${state.user}</div></nav><main class="main">${section()}</main><footer class="footer"><img src="assets/aitue-logo.png"><div><b>HOOPPAA</b> · Sistema interno Aitue Castellón 227</div></footer></div>`}
render();
