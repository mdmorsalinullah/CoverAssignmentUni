(function(){
var $=function(i){return document.getElementById(i)};
var SRC='<!DOCTYPE html>\n'+document.documentElement.outerHTML;
var PIDS=["code","course","title","num","facName","facIni","desig","batch","sec","dept","uni"];
var AL='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-';
function enc(str){
  var by=new TextEncoder().encode(str),n=1n,B=63n,o='';
  for(var i=0;i<by.length;i++)n=n*256n+BigInt(by[i]);
  while(n>0n){o=AL.charAt(Number(n%B))+o;n=n/B}
  return o;
}
function dec(nm){
  var n=0n,B=63n,by=[];
  for(var i=0;i<nm.length;i++){var k=AL.indexOf(nm.charAt(i));if(k<0)throw new Error('bad');n=n*B+BigInt(k)}
  while(n>1n){by.unshift(Number(n%256n));n=n/256n}
  return new TextDecoder().decode(new Uint8Array(by));
}
function toName(pr){
  var t={lab:'l',assignment:'a',group:'g',term:'t',termgroup:'u',labgroup:'v'}[pr.type]||'l';
  return enc(t+(pr.lbls==='1'?'1':'0')+(pr.sig==='1'?'1':'0')+'\x1f'+PIDS.map(function(i){return pr.f[i]||''}).join('\x1f'));
}
function fromName(nm){
  var parts=dec(nm).split('\x1f'),h=parts[0]||'',tp={l:'lab',a:'assignment',g:'group',t:'term',u:'termgroup',v:'labgroup'}[h.charAt(0)];
  if(!tp)throw new Error('bad');
  var f={};PIDS.forEach(function(i,k){var x=parts[k+1];if(x)f[i]=x});
  return {v:1,type:tp,lbls:h.charAt(1)==='1'?'1':'',sig:h.charAt(2)==='1'?'1':'',f:f};
}
var ARTIFACT_URL='';
var hadSaved=false;
var PRESET=null;
try{
  if(window.PRESET&&typeof window.PRESET==='object')PRESET=window.PRESET;
  else if(/^#ready-/.test(location.hash))PRESET=fromName(location.hash.slice(7));
}catch(e){PRESET=null}
if(PRESET&&(typeof PRESET!=='object'||!PRESET.f||typeof PRESET.f!=='object'))PRESET=null;
var SK='coverpage:v2';
if(PRESET){var hs=0,tx=JSON.stringify(PRESET.f)+PRESET.type;for(var q=0;q<tx.length;q++){hs=(hs*31+tx.charCodeAt(q))|0}SK='coverpage:p:'+hs}
var ids=["code","course","title","num","facName","facIni","desig","name","sid","batch","sec","date","dept","uni"];
var sheet=$("sheet"),stage=$("stage");
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function type(){
  var k=document.querySelector('input[name=type]:checked').value;
  return $('grp').checked?({lab:'labgroup',assignment:'group',term:'termgroup'}[k]||k):k;
}
function kindOf(t){return t==='labgroup'?'lab':t==='group'?'assignment':t==='termgroup'?'term':t}
function isGroupT(t){return t==='labgroup'||t==='group'||t==='termgroup'}
function setType(t){
  var r=document.querySelector('input[name=type][value="'+kindOf(t)+'"]');if(r)r.checked=true;
  $('grp').checked=isGroupT(t);
}
function fileKind(){var t=type();return (isGroupT(t)?'Group-':'')+{lab:'Lab-Report',assignment:'Assignment',term:'Term-Paper'}[kindOf(t)]}
function v(id){return $(id).value.trim()}
function fmtDate(s){
  if(!s)return "";
  var p=s.split("-");if(p.length!==3)return s;
  return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
}
function line(cls,val,ph){
  return val?'<p class="'+cls+'">'+esc(val)+'</p>':'<p class="'+cls+' ph">'+esc(ph)+'</p>';
}
function field(label,val,ph){
  return '<p><b>'+esc(label)+'</b> '+(val?esc(val):'<span class="ph">'+esc(ph)+'</span>')+'</p>';
}
function render(){
  var T=type(),kd=kindOf(T),isA=kd!=="lab",isT=kd==="term",isG=isGroupT(T),lbl=$("lbls").checked;
  var code=v("code"),course=v("course");
  var courseTxt=(code||course)?(code+(code&&course?": ":"")+course):"";
  var fac=v("facName"),ini=v("facIni");
  var facTxt=fac?(fac+(ini?" ("+ini+")":"")):(ini?"("+ini+")":"");
  var num=v("num"),kind={lab:"Lab Report",assignment:"Assignment",term:"Term Paper"}[kd];
  var h=(logo?'<img class="wm" alt="" src="'+logo.url+'">':'')+'<div class="frame">';
  h+='<div class="grp">'+line("course",courseTxt,"Course Code: Course Title")
    +(lbl?'<p class="sub">Submitted to:</p>':'')+line("fac",facTxt,"Faculty Name (Initial)")
    +line("des",v("desig"),"Faculty Designation")+'</div>';
  h+='<div class="grp">'+'<p class="kind">'+kind+'</p>'
    +line("atl",v("title"),isT?"Term Paper Title":isA?"Assignment Title":"Experiment Title")
    
    +(isT?'':(num?'<p class="num">'+kind+' ('+esc(num)+')</p>':'<p class="num ph">'+kind+' (0x)</p>'))+'</div>';
  h+='<div class="grp stu">'+(lbl?'<p class="sub">Submitted by:</p>':'')+(isG?pHtml():line("sn",v("name"),"Your name")+field("ID:",v("sid"),"Your ID")+($("sig").checked?'<p><b>Signature:</b> <span class="sigl"></span></p>':''))
    +'<p><b>Batch:</b> '+(v("batch")?esc(v("batch")):'<span class="ph">Batch</span>')
    +'&nbsp;&nbsp;&nbsp;&nbsp;<b>Section:</b> '+(v("sec")?esc(v("sec")):'<span class="ph">Section</span>')+'</p>'
    +field("Date of Submission:",fmtDate(v("date")),"Date")+'</div>';
  h+='<div class="grp">'+line("dep",v("dept"),"Department of (Department name)")
    +line("uni",v("uni"),"University Name")+'</div>';
  h+='</div>';
  sheet.innerHTML=h;
  $("soloBox").hidden=isG;$("grpBox").hidden=!isG;
  $("titleLbl").textContent=isT?"Term paper title":isA?"Assignment title":"Experiment title (optional)";
  $("numLbl").textContent=isA?"Assignment number (optional)":"Lab report number";
  $("num").closest("label").hidden=isT;
  fit();
}
function fit(){
  var s=Math.min(1,stage.clientWidth/794);
  sheet.style.transform="scale("+s+")";
  stage.style.height=Math.round(1123*s)+"px";
}
function save(){
  try{var o={type:type()};ids.forEach(function(i){o[i]=$(i).value});o.pcount=$('pcount').value;o.parts=parts;o.lbls=$('lbls').checked?'1':'';o.sig=$('sig').checked?'1':'';localStorage.setItem(SK,JSON.stringify(o))}catch(e){}
}
function load(){
  try{
    var o=JSON.parse(localStorage.getItem(SK)||"null");
    if(o){hadSaved=true;ids.forEach(function(i){if(typeof o[i]==="string")$(i).value=o[i]});
      if(Array.isArray(o.parts)){parts=o.parts.map(function(p){return {n:String(p&&p.n||''),i:String(p&&p.i||'')}})}
      if(typeof o.pcount==='string')$('pcount').value=o.pcount;
      $('lbls').checked=o.lbls==='1';
      $('sig').checked=o.sig==='1';
      setType(o.type)}
  }catch(e){}
  if(!$("date").value){
    var d=new Date();
    $("date").value=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);
  }
}
$("f").addEventListener("input",onForm);
$("f").addEventListener("change",function(e){if(e.target&&e.target.id==="pcount"){var n=syncParts();if(String($("pcount").value)!==String(n))$("pcount").value=n;ensureRows()}render();save()});
$("reset").onclick=function(){
  ids.forEach(function(i){$(i).value=""});parts=[{n:'',i:''},{n:'',i:''}];$("pcount").value="2";$("lbls").checked=false;$("sig").checked=false;
  logo=null;$("logoClr").hidden=true;$("logoFile").value="";
  try{localStorage.removeItem(SK)}catch(e){}
  load();syncParts();buildPlist();render();save();
};
var parts=[{n:'',i:''},{n:'',i:''}];
function syncParts(){
  var n=Math.max(2,Math.min(15,parseInt($('pcount').value,10)||2));
  while(parts.length<n)parts.push({n:'',i:''});
  return n;
}
function ensureRows(){if($('plist').children.length!==syncParts())buildPlist()}
function buildPlist(){
  var box=$('plist'),n=syncParts();box.innerHTML='';
  for(var k=0;k<n;k++){
    var d=document.createElement('div');d.className='prow';
    [['n','Participant '+(k+1)+' name','Full name'],['i','ID','Student ID']].forEach(function(c){
      var lb=document.createElement('label'),inp=document.createElement('input');
      lb.appendChild(document.createTextNode(c[1]));
      inp.type='text';inp.placeholder=c[2];inp.value=parts[k][c[0]];
      inp.setAttribute('data-k',k);inp.setAttribute('data-f',c[0]);
      lb.appendChild(inp);d.appendChild(lb);
    });
    box.appendChild(d);
  }
}
function pHtml(){
  var n=syncParts(),sg=$('sig').checked,h='<div class="plist'+(sg?' sig':'')+'">'+(sg?'<span></span><span></span><span>Signature</span>':'');
  for(var k=0;k<n;k++){
    var nm=parts[k].n.trim(),id=parts[k].i.trim();
    h+='<span'+(nm?'':' class="ph"')+'>'+esc(nm||'Participant '+(k+1)+' name')+'</span>'
     +'<span><b>ID:</b> '+(id?esc(id):'<span class="ph">ID</span>')+'</span>'+(sg?'<span class="sigl"></span>':'');
  }
  return h+'</div>';
}
function onForm(e){
  var t=e.target;
  if(t&&t.getAttribute&&t.getAttribute('data-k')!==null){parts[+t.getAttribute('data-k')][t.getAttribute('data-f')]=t.value}
  else if(t&&t.id==='pcount'){ensureRows()}
  render();save();
}
var logo=null;
$('logoBtn').onclick=function(){$('logoFile').click()};
$('logoFile').onchange=function(){
  var f=this.files&&this.files[0];if(!f)return;
  if(!/^image\/(png|jpeg)$/.test(f.type)){setNote('Please choose a PNG or JPG logo.');return}
  var r=new FileReader();
  r.onload=function(){var im=new Image();
    im.onload=function(){
      var s=Math.min(1,1000/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*s)),h=Math.max(1,Math.round(im.height*s));
      var c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);
      var jpg=f.type==='image/jpeg';
      logo={url:c.toDataURL(jpg?'image/jpeg':'image/png',0.9),fmt:jpg?'JPEG':'PNG',w:w,h:h};
      $('logoClr').hidden=false;render();
    };
    im.onerror=function(){setNote('That image could not be read.')};
    im.src=r.result;
  };
  r.readAsDataURL(f);
};
$('logoClr').onclick=function(){logo=null;$('logoFile').value='';this.hidden=true;render()};
var dl=null,K=0.75;
function model(){
  var T=type(),kd=kindOf(T),isA=kd!=='lab',kind={lab:'Lab Report',assignment:'Assignment',term:'Term Paper'}[kd];
  var code=v('code'),course=v('course'),fac=v('facName'),ini=v('facIni');
  var ct=(code||course)?(code+(code&&course?': ':'')+course):'';
  var ft=fac?(fac+(ini?' ('+ini+')':'')):(ini?'('+ini+')':'');
  var g1=[],g2=[],g3=[],g4=[];
  function L(a,t,s,b,mt,bx){if(t)a.push({segs:[{t:t,b:b}],s:s,mt:mt||0,box:bx})}
  function S(a,label,val){if(val)a.push({segs:[{t:label+' ',b:1},{t:val,b:0}],s:18.6667,mt:0})}
  L(g1,ct,21.3333,1);if($('lbls').checked)L(g1,'Submitted to:',18.6667,0);L(g1,ft,18.6667,1,14);L(g1,v('desig'),16,0);
  L(g2,kind,30.6667,1);L(g2,v('title'),21.3333,1,0,1);L(g2,kd==='term'?'':(v('num')?kind+' ('+v('num')+')':''),18.6667,1);
  if($('lbls').checked)L(g3,'Submitted by:',18.6667,0);
  if(isGroupT(T)){var pn_=syncParts();if($('sig').checked)g3.push({segs:[{t:'',b:0}],s:18.6667,mt:0,ptab:1,name:'',id:'',head:1});for(var k=0;k<pn_;k++){var pn=parts[k].n.trim(),pi=parts[k].i.trim();if(pn||pi)g3.push({segs:[{t:pn,b:0}],s:18.6667,mt:0,ptab:1,name:pn,id:pi})}}else{L(g3,v('name'),18.6667,0);S(g3,'ID:',v('sid'));if($('sig').checked)S(g3,'Signature:','________________')}
  var bs=[];if(v('batch')){bs.push({t:'Batch: ',b:1},{t:v('batch'),b:0})}
  if(v('sec')){if(bs.length)bs.push({t:'      ',b:0});bs.push({t:'Section: ',b:1},{t:v('sec'),b:0})}
  if(bs.length)g3.push({segs:bs,s:18.6667,mt:0});
  S(g3,'Date of Submission:',fmtDate(v('date')));
  L(g4,v('dept'),21.3333,1);L(g4,v('uni'),21.3333,1);
  return [g1,g2,g3,g4];
}
function makePdf(){
  var gs=model(),all='';
  gs.forEach(function(g){g.forEach(function(l){l.segs.forEach(function(s){all+=s.t});all+=(l.id||'')})});
  if(/[^\u0000-\u00FF\u2018\u2019\u201C\u201D\u2013\u2014]/.test(all))return 'chars';
  var doc=new window.jspdf.jsPDF({unit:'pt',format:'a4'});
  doc.setLineWidth(0.75);doc.setDrawColor(34,34,34);
  doc.rect(38.5*K,38.5*K,717*K,1046*K);doc.rect(40.5*K,40.5*K,713*K,1042*K);
  if(logo){try{var sc=Math.min(480/logo.w,480/logo.h),ww=logo.w*sc,hh=logo.h*sc;doc.setGState(new doc.GState({opacity:0.12}));doc.addImage(logo.url,logo.fmt,(397-ww/2)*K,(561.5-hh/2)*K,ww*K,hh*K);doc.setGState(new doc.GState({opacity:1}))}catch(e){}}
  var cx=397*K,maxW=600*K,top=111,bot=1018;
  function fnt(b,s){doc.setFont('times',b?'bold':'normal');doc.setFontSize(s*K)}
  gs.forEach(function(g){g.forEach(function(l){
    l.rows=[];
    if(l.ptab)l.rows=[[{t:l.name,b:0}]];
    else if(l.segs.length===1){fnt(l.segs[0].b,l.s);doc.splitTextToSize(l.segs[0].t,l.box?maxW-46*K:maxW).forEach(function(t){l.rows.push([{t:t,b:l.segs[0].b}])})}
    else l.rows=[l.segs];
  })});
  var pts=[];gs.forEach(function(g){g.forEach(function(l){if(l.ptab)pts.push(l)})});
  var tabS=18.6667,nw=0,iw=0,gapPt=48*K;
  function meas(sz){nw=0;iw=0;pts.forEach(function(l){fnt(0,sz);nw=Math.max(nw,doc.getTextWidth(l.name));fnt(1,sz);var w=doc.getTextWidth('ID: ');fnt(0,sz);w+=doc.getTextWidth(l.id);iw=Math.max(iw,w)})}
  var sigOn=$('sig').checked,sw=sigOn?120*K:0,sg2=sigOn?22*K:0;if(sigOn)gapPt=24*K;
  meas(tabS);while(pts.length&&nw+iw+gapPt+sg2+sw>maxW&&tabS>10){tabS-=1;meas(tabS)}
  var tx0=cx-(nw+gapPt+iw+sg2+sw)/2;
  function gh(g){var h=0;g.forEach(function(l,i){h+=l.mt+(i?10:0)+l.rows.length*l.s*1.45+(l.box?23:0)});return h}
  var tot=0,n=0;gs.forEach(function(g){if(g.length){tot+=gh(g);n++}});
  var gap=n>1?Math.max(0,(bot-top-tot)/(n-1)):0,y=top;
  if(n===1)y=top+(bot-top-tot)/2;
  gs.forEach(function(g){
    if(!g.length)return;
    g.forEach(function(l,i){
      y+=l.mt+(i?10:0);
      if(l.box){var mw=0;l.rows.forEach(function(r){fnt(r[0].b,l.s);mw=Math.max(mw,doc.getTextWidth(r[0].t))});
        var bw=mw+44*K,bh=l.rows.length*l.s*1.45+23;doc.setLineWidth(1.1);doc.rect(cx-bw/2,y*K,bw,bh*K);doc.setLineWidth(0.75);y+=11.5}
      l.rows.forEach(function(r){
        if(l.ptab){var bx=(y+l.s*1.04)*K;fnt(0,tabS);if(l.name)doc.text(l.name,tx0,bx);if(l.id){fnt(1,tabS);doc.text('ID: ',tx0+nw+gapPt,bx);var iw0=doc.getTextWidth('ID: ');fnt(0,tabS);doc.text(l.id,tx0+nw+gapPt+iw0,bx)}if(sigOn){var sx=tx0+nw+gapPt+iw+sg2;if(l.head){fnt(0,tabS);doc.text('Signature',sx,bx)}else doc.line(sx,bx+2,sx+sw,bx+2)}y+=l.s*1.45;return}
        var w=0;r.forEach(function(s){fnt(s.b,l.s);w+=doc.getTextWidth(s.t)});
        var x=cx-w/2;
        r.forEach(function(s){fnt(s.b,l.s);doc.text(s.t,x,(y+l.s*1.04)*K);x+=doc.getTextWidth(s.t)});
        y+=l.s*1.45;
      });
      if(l.box)y+=11.5;
    });
    y+=gap;
  });
  return doc.output('blob');
}
function setNote(t){var p=$('note');if(p)p.textContent=t}
function printPage(){try{window.print()}catch(e){setNote('Printing is not available here.')}}
if($('prBtn'))$('prBtn').onclick=printPage;
$('dlBtn').onclick=function(){
  if(!window.jspdf){setNote('The PDF tool could not load (check your internet connection). Opening the print dialog instead: choose Save as PDF.');printPage();return}
  var res;try{res=makePdf()}catch(e){setNote('Could not build the PDF directly. Opening the print dialog instead: choose Save as PDF.');printPage();return}
  if(res==='chars'){setNote('Your text has letters the PDF font cannot draw. Opening the print dialog instead: choose Save as PDF.');printPage();return}
  var kind=fileKind(),code=v('code').replace(/[^\w-]+/g,'-').replace(/^-+|-+$/g,'');
  var name=kind+'-Cover-Page'+(code?'-'+code:'')+'.pdf';
  saveBlob(res,name).then(function(){setNote('PDF saved: '+name)}).catch(function(e){if(e&&e.code==='declined')return;setNote('The PDF could not be saved. Try Print / Save as PDF.')});
};
function makeDoc(){
  var gs=model(),h='',first=true;
  function sp(t){return esc(t).replace(/ {2,}/g,function(m){return new Array(m.length+1).join('&nbsp;')})}
  function fs(l){return 'font-size:'+(l.s*0.75)+'pt'}
  gs.forEach(function(g){
    if(!g.length)return;
    h+='<div style="margin-top:'+(first?0:52)+'pt">';first=false;
    var tab=false;
    g.forEach(function(l,i){
      var mt=(i?7.5:0)+l.mt*0.75;
      if(l.ptab){
        if(!tab){h+='<table align="center" style="border-collapse:collapse;margin-top:'+mt+'pt">';tab=true}
        h+='<tr><td style="padding:3pt 28pt 3pt 0;text-align:left;'+fs(l)+'">'+sp(l.name)+'</td><td style="padding:3pt 0;text-align:left;'+fs(l)+'">'+(l.id?'<b>ID:</b> '+sp(l.id):'')+'</td>'+($('sig').checked?'<td style="padding:3pt 0 3pt 20pt;'+fs(l)+'">'+(l.head?'Signature':'______________')+'</td>':'')+'</tr>';
        return;
      }
      if(tab){h+='</table>';tab=false}
      if(l.box){
        h+='<table align="center" style="border:1.5pt solid #000;border-collapse:collapse;margin-top:'+mt+'pt"><tr><td style="padding:7pt 16pt"><p style="'+fs(l)+';font-weight:bold">'+sp(l.segs[0].t)+'</p></td></tr></table>';
        return;
      }
      h+='<p style="margin-top:'+mt+'pt;'+fs(l)+'">'+l.segs.map(function(sg){return '<span style="font-weight:'+(sg.b?'bold':'normal')+'">'+sp(sg.t)+'</span>'}).join('')+'</p>';
    });
    if(tab)h+='</table>';
    h+='</div>';
  });
  var html='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>Cover page</title>'
   +'<style>@page WordSection1{size:21cm 29.7cm;margin:1.5cm}div.WordSection1{page:WordSection1}body{font-family:"Times New Roman",Times,serif}p{margin:0;text-align:center}td{vertical-align:top}</style></head>'
   +'<body><div class="WordSection1"><table width="100%" style="width:100%;border:4.5pt double #000;border-collapse:collapse"><tr><td style="height:24.4cm;padding:1.8cm 1.4cm 1.2cm 1.4cm;vertical-align:top;text-align:center">'+h+'</td></tr></table></div></body></html>';
  return new Blob(['\ufeff'+html],{type:'application/msword'});
}
function saveBlob(blob,name){
  if(dl)return dl.save({filename:name,data:blob});
  var url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=name;document.body.appendChild(a);a.click();
  setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(url)},1500);
  return Promise.resolve();
}
$('wdBtn').onclick=function(){
  var blob;try{blob=makeDoc()}catch(e){setNote('Could not build the Word file.');return}
  var kind=fileKind(),code=v('code').replace(/[^\w-]+/g,'-').replace(/^-+|-+$/g,'');
  var name=kind+'-Cover-Page'+(code?'-'+code:'')+'.doc';
  saveBlob(blob,name).then(function(){setNote('Word file saved: '+name)}).catch(function(e){if(e&&e.code==='declined')return;setNote('The Word file could not be saved here.')});
};
function collect(){
  var f={};PIDS.forEach(function(i){var t=v(i);if(t)f[i]=t});
  return {v:1,type:type(),lbls:$('lbls').checked?'1':'',sig:$('sig').checked?'1':'',f:f};
}
function shareMsg(t){$('shareNote').textContent=t}
function hasContent(pr){return Object.keys(pr.f).length>0}
function applyPreset(){
  if(!PRESET)return;
  if(!hadSaved){
    setType(PRESET.type);
    $('lbls').checked=PRESET.lbls==='1';
    $('sig').checked=PRESET.sig==='1';
    PIDS.forEach(function(i){var val=typeof PRESET.f[i]==='string'?PRESET.f[i]:'';if(val)$(i).value=val});
    if(PRESET.logo&&typeof PRESET.logo.url==='string'){logo=PRESET.logo;$('logoClr').hidden=false}
  }
  $('shareBox').hidden=true;$('reset').hidden=true;$('banner').hidden=false;
}
$('linkBtn').onclick=function(){
  var pr=collect();
  if(!hasContent(pr)){shareMsg('Fill in the course, faculty, department or university first.');return}
  if(!ARTIFACT_URL&&!/^https?:$/.test(location.protocol)){shareMsg('A link only works after this page is uploaded online (for example on Netlify). Until then, use Download ready-made file and send that file to your students.');return}
  var name='ready-'+toName(pr),base=ARTIFACT_URL||location.href.split('#')[0];
  if(ARTIFACT_URL){try{location.hash=name}catch(e){}}
  $('linkTxt').value=base+'#'+name;$('linkOut').hidden=false;$('linkTxt').select();
  shareMsg(ARTIFACT_URL?'Link ready. Before you send it, use Share on this page and allow anyone with the link, otherwise students cannot open it. Each student gets their own copy: what they type is never shown to anyone else.':(logo?'The link does not include a logo. To include your logo, use Download ready-made file.':'Link ready. Copy it and send it to your students. Each student gets their own copy; what they type is never shown to anyone else.'));
};
$('copyBtn').onclick=function(){
  var t=$('linkTxt');t.select();
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(t.value).then(function(){shareMsg('Link copied.')},function(){shareMsg('Press Ctrl+C (or long-press) to copy the selected link.')});
  }else{var ok=false;try{ok=document.execCommand('copy')}catch(e){}shareMsg(ok?'Link copied.':'Press Ctrl+C (or long-press) to copy the selected link.')}
};
if($('fileBtn'))$('fileBtn').onclick=function(){
  var pr=collect();
  if(!hasContent(pr)){shareMsg('Fill in the course, faculty, department or university first.');return}
  if(logo)pr.logo=logo;
  var json=JSON.stringify(pr).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  function get(u){return fetch(u).then(function(r){if(!r.ok)throw new Error('x');return r.text()})}
  Promise.all([get('style.css'),get('script.js')]).then(function(res){
    var src=SRC.replace(new RegExp('<head>\\n<scr'+'ipt>window\\.PRESET=[\\s\\S]*?<\\/scr'+'ipt>\\s*'),'<head>\n');
    src=src.replace('<link rel="stylesheet" href="style.css">',function(){return '<style>\n'+res[0]+'\n</style>'});
    src=src.replace('<script src="script.js"></scr'+'ipt>',function(){return '<scr'+'ipt>\n'+res[1]+'\n</scr'+'ipt>'});
    src=src.replace('<head>',function(){return '<head>\n<scr'+'ipt>window.PRESET='+json+'</scr'+'ipt>'});
    var nm=(pr.f.code||pr.f.course||'Ready').replace(/[^\w-]+/g,'-').replace(/^-+|-+$/g,'')||'Ready';
    return saveBlob(new Blob([src],{type:'text/html'}),'Cover-Page-Maker-'+nm+'.html');
  }).then(function(){shareMsg('Ready-made file saved. Send it to your students; they open it in Chrome and only enter their name and ID.')}).catch(function(){shareMsg('The ready-made file could not be built. This option works on the hosted website, not when index.html is opened straight from your computer.')});
};
function docsHtml(){
  var gs=model().filter(function(g){return g.length}),F="font-family:'Times New Roman';",h='',plain=[];
  function pt(s){return Math.round(s*7.5)/10}
  function sp(t){return esc(t).replace(/ {2,}/g,function(m){return new Array(m.length+1).join('&nbsp;')})}
  function run(t,b,s){return '<span style="'+F+'font-size:'+pt(s)+'pt;font-weight:'+(b?'bold':'normal')+'">'+sp(t)+'</span>'}
  function para(x){return '<p style="text-align:center;margin:0;line-height:1.5">'+x+'</p>'}
  var blank=para('<span style="'+F+'font-size:14pt">&nbsp;</span>'),gap=blank+blank+blank+blank;
  var none='border:none;padding:2pt 4pt';
  gs.forEach(function(g,gi){
    if(gi){h+=gap;plain.push('')}
    var rows='';
    function flush(){if(rows){h+='<table align="center" style="border-collapse:collapse;border:none;margin-left:auto;margin-right:auto"><colgroup>'+($('sig').checked?'<col width="240"><col width="180"><col width="130">':'<col width="270"><col width="190">')+'</colgroup>'+rows+'</table>';rows=''}}
    g.forEach(function(l){
      if(l.ptab){
        rows+='<tr><td style="'+none+'">'+run(l.name,0,l.s)+'</td><td style="'+none+'">'+(l.id?run('ID: ',1,l.s)+run(l.id,0,l.s):'')+'</td>'+($('sig').checked?'<td style="'+none+'">'+run(l.head?'Signature':'______________',0,l.s)+'</td>':'')+'</tr>';
        plain.push(l.name+'   '+(l.id?'ID: '+l.id:''));return;
      }
      flush();
      var inner=l.segs.map(function(x){return run(x.t,x.b,l.s)}).join('');
      plain.push(l.segs.map(function(x){return x.t}).join(''));
      if(l.box)h+='<table align="center" style="border-collapse:collapse;margin-left:auto;margin-right:auto"><colgroup><col width="460"></colgroup><tr><td style="border:1pt solid #000000;padding:6pt 10pt">'+para(inner)+'</td></tr></table>';
      else h+=para(inner);
    });
    flush();
  });
  return {html:'<meta charset="utf-8"><div>'+h+'</div>',text:plain.join('\n')};
}
function copyRich(html,text){
  var ok=false;
  function onCopy(e){e.clipboardData.setData('text/html',html);e.clipboardData.setData('text/plain',text);e.preventDefault();ok=true}
  document.addEventListener('copy',onCopy);
  try{document.execCommand('copy')}catch(e){}
  document.removeEventListener('copy',onCopy);
  return ok;
}
if($('gdBtn'))$('gdBtn').onclick=function(){
  var d=docsHtml(),note=$('note');
  if(!copyRich(d.html,d.text)){setNote('Could not copy in this browser. Please try Chrome on a computer.');return}
  note.innerHTML='Copied. <a href="https://docs.new" target="_blank" rel="noopener">Open a new Google Doc</a> and press Ctrl+V (Cmd+V on Mac). The page border and logo watermark are not copied.';
};
window.addEventListener("resize",fit);
load();applyPreset();syncParts();buildPlist();render();
})();

/* ===== Landing animations (scroll reveal and the "how it works" steps) ===== */
(function(){
  var nav=document.getElementById('nav');
  function onScroll(){if(nav)nav.classList.toggle('scrolled',window.scrollY>24)}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  var reveals=document.querySelectorAll('.reveal');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!('IntersectionObserver' in window)||reduce){
    for(var i=0;i<reveals.length;i++)reveals[i].classList.add('in');
    return;
  }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}});
  },{threshold:.15});
  for(var k=0;k<reveals.length;k++)io.observe(reveals[k]);
  var paper=document.querySelector('.how-paper'),steps=document.querySelectorAll('.how-steps li');
  if(paper&&steps.length){
    var so=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        paper.setAttribute('data-step',e.target.getAttribute('data-step'));
        for(var n=0;n<steps.length;n++)steps[n].classList.toggle('active',steps[n]===e.target);
      });
    },{rootMargin:'-42% 0px -42% 0px'});
    for(var m=0;m<steps.length;m++)so.observe(steps[m]);
  }
})();

/* ===== UX touches: live highlight, download message, mobile bar, progress ===== */
(function(){
  var $=function(i){return document.getElementById(i)};
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Highlight the line on the preview that just changed
  var sheet=$('sheet');
  function lines(){return Array.prototype.slice.call(sheet.querySelectorAll('p,.plist>span'))}
  if(sheet&&window.MutationObserver){
    var before=lines().map(function(e){return e.textContent});
    new MutationObserver(function(){
      var now=lines(),pool=before.slice();
      now.forEach(function(el){
        var k=pool.indexOf(el.textContent);
        if(k>-1){pool.splice(k,1);return}
        if(!el.classList.contains('ph')&&!el.querySelector('.ph'))el.classList.add('flash');
      });
      before=now.map(function(e){return e.textContent});
    }).observe(sheet,{childList:true});
  }

  // Small success message after a download or copy
  var note=$('note'),toast=$('toast'),timer;
  if(note&&toast&&window.MutationObserver){
    new MutationObserver(function(){
      var t=note.textContent,msg=/^PDF saved/.test(t)?'PDF downloaded':/^Word file saved/.test(t)?'Word file downloaded':/^Copied/.test(t)?'Copied for Google Docs':'';
      if(!msg)return;
      $('toastTxt').textContent=msg;toast.classList.add('show');
      clearTimeout(timer);timer=setTimeout(function(){toast.classList.remove('show')},2600);
    }).observe(note,{childList:true});
  }

  // Phone: quick bar for preview and download while using the form
  var mbar=$('mbar'),tool=$('tool'),stage=$('stage'),prev=$('mPrev'),onPreview=false;
  var bar=$('progress'),links=document.querySelectorAll('.navlinks a');
  function onScroll(){
    var h=window.innerHeight,max=document.documentElement.scrollHeight-h;
    if(bar)bar.style.transform='scaleX('+(max>0?Math.min(1,window.scrollY/max):0)+')';
    if(mbar&&tool){
      var r=tool.getBoundingClientRect();
      mbar.classList.toggle('show',r.top<h*0.5&&r.bottom>h*0.6);
      var s=stage.getBoundingClientRect();
      onPreview=s.top<h*0.6&&s.bottom>h*0.4;
      prev.textContent=onPreview?'Edit details':'See preview';
    }
    for(var i=0;i<links.length;i++){
      var sec=document.querySelector(links[i].getAttribute('href'));
      if(!sec)continue;
      var b=sec.getBoundingClientRect();
      links[i].classList.toggle('on',b.top<h*0.45&&b.bottom>h*0.45);
    }
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);onScroll();
  if(prev)prev.onclick=function(){(onPreview?$('f'):stage).scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})};
  if($('mDl'))$('mDl').onclick=function(){$('dlBtn').click()};

  // Hero paper leans toward the mouse
  var art=document.querySelector('.hero-art'),hero=document.querySelector('.hero');
  if(art&&hero&&!reduce&&window.matchMedia&&window.matchMedia('(pointer: fine)').matches){
    hero.addEventListener('pointermove',function(e){
      var r=art.getBoundingClientRect();
      var x=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/r.width));
      var y=Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height/2))/r.height));
      art.style.setProperty('--ry',(x*9).toFixed(2)+'deg');art.style.setProperty('--rx',(-y*7).toFixed(2)+'deg');
    });
    hero.addEventListener('pointerleave',function(){art.style.setProperty('--ry','0deg');art.style.setProperty('--rx','0deg')});
  }
})();

/* ===== Ratings and reviews (Supabase REST; settings are in config.js) ===== */
(function(){
  var $=function(i){return document.getElementById(i)};
  var C=window.CA_CONFIG||{},modal=$('rmodal'),row=$('stars'),msg=$('rmsg'),note=$('note'),close=$('rclose'),text=$('rtext'),send=$('rsend');
  if(!modal||!row||!C.SUPABASE_URL||!C.SUPABASE_KEY)return;
  var PAGE=6,stars=row.querySelectorAll('.star'),ready=false,done=false,asked=false,busy=false,chosen=0,offset=0,timer;
  try{done=!!localStorage.getItem('cv:stars')}catch(e){}

  function call(path,opt){
    opt=opt||{};
    var ac=new AbortController(),t=setTimeout(function(){ac.abort()},9000),headers={apikey:C.SUPABASE_KEY};
    if(/^eyJ/.test(C.SUPABASE_KEY))headers.Authorization='Bearer '+C.SUPABASE_KEY;
    for(var k in (opt.headers||{}))headers[k]=opt.headers[k];
    return fetch(C.SUPABASE_URL.replace(/\/+$/,'')+'/rest/v1'+path,{method:opt.method||'GET',body:opt.body,headers:headers,signal:ac.signal})
      .then(function(r){clearTimeout(t);if(!r.ok)throw new Error('HTTP '+r.status);return r});
  }
  function stats(){
    return call('/rpc/cover_feedback_stats',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})
      .then(function(r){return r.json()})
      .then(function(j){var d=Array.isArray(j)?j[0]:j;show(+d.total||0,+d.average||0)});
  }
  function show(count,avg){
    ready=true;$('reviews').hidden=false;
    var boxes=document.querySelectorAll('.avg');
    for(var i=0;i<boxes.length;i++){
      boxes[i].hidden=false;
      boxes[i].querySelector('.avgnum').textContent=count?avg.toFixed(1):'';
      boxes[i].querySelector('.avgcount').textContent=count?'average · '+count+(count===1?' rating':' ratings'):'No ratings yet · tap to rate';
    }
  }
  function card(r){
    var d=document.createElement('div'),s=document.createElement('div'),p=document.createElement('p'),w=document.createElement('small');
    d.className='rvcard';s.className='rvs';
    s.textContent='★★★★★'.slice(0,r.rating)+'☆☆☆☆☆'.slice(0,5-r.rating);s.setAttribute('aria-label',r.rating+' out of 5 stars');
    p.textContent=r.comment;
    w.textContent='Anonymous · '+new Date(r.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
    d.appendChild(s);d.appendChild(p);d.appendChild(w);$('rvList').appendChild(d);
  }
  function reviews(reset){
    if(reset){offset=0;$('rvList').textContent=''}
    return call('/cover_feedback?select=rating,comment,created_at&comment=not.is.null&order=created_at.desc&limit='+(PAGE+1)+'&offset='+offset)
      .then(function(r){return r.json()})
      .then(function(a){
        a.slice(0,PAGE).forEach(card);offset+=Math.min(a.length,PAGE);
        $('rvMore').hidden=a.length<=PAGE;$('rvEmpty').hidden=offset>0;
      });
  }
  stats().then(function(){return reviews(true)}).catch(function(){});

  function paint(n){for(var i=0;i<stars.length;i++){stars[i].classList.toggle('on',i<n);stars[i].setAttribute('aria-pressed',String(i+1===chosen))}}
  function hide(){modal.hidden=true}
  function open(){
    if(!ready)return;
    modal.hidden=false;
    if(done){msg.textContent='You have already rated. Thank you!';text.hidden=send.hidden=row.hidden=true;close.textContent='Close';return}
    stars[4].focus();
  }
  function ask(){
    if(!ready||done||asked)return;
    clearTimeout(timer);timer=setTimeout(function(){asked=true;open()},900);
  }
  var badges=document.querySelectorAll('.avg');
  for(var b=0;b<badges.length;b++){
    badges[b].setAttribute('role','button');badges[b].setAttribute('tabindex','0');badges[b].onclick=open;
    badges[b].onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};
  }
  $('rvWrite').onclick=open;
  $('rvMore').onclick=function(){reviews(false).catch(function(){})};
  if(note&&window.MutationObserver){
    new MutationObserver(function(){if(/^(PDF saved|Word file saved)/.test(note.textContent))ask()}).observe(note,{childList:true});
  }
  window.addEventListener('afterprint',ask);
  close.onclick=hide;
  modal.addEventListener('click',function(e){if(e.target===modal)hide()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')hide()});
  row.addEventListener('click',function(e){
    var v=+e.target.getAttribute('data-v');
    if(!v||done)return;
    chosen=v;paint(v);msg.textContent=v+' out of 5';
  });
  send.onclick=function(){
    if(busy||done)return;
    if(!chosen){msg.textContent='Please choose a star first.';return}
    busy=true;send.disabled=true;msg.textContent='Sending…';
    call('/cover_feedback',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({rating:chosen,comment:text.value.trim().slice(0,400)||null})})
      .then(function(){
        done=true;try{localStorage.setItem('cv:stars',String(chosen))}catch(x){}
        msg.textContent='Thanks for rating!';text.hidden=send.hidden=true;close.textContent='Close';
        stats().then(function(){return reviews(true)}).catch(function(){});
        setTimeout(hide,1800);
      })
      .catch(function(){msg.textContent='Could not send. Please try again.'})
      .then(function(){busy=false;send.disabled=false});
  };
})();
