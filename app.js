/* GI Guidelines
   library.js holds the content, tools.js the calculators, this file the app.
   Sections: helpers, reading the library, search, pieces of a page, pages,
   review, add or replace, routing. */
(function(){
'use strict';

/* ---------- helpers ---------- */
var LIB=window.GI_LIBRARY, TOOLS=window.GI_TOOLS||[];
var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var main=$('#main'), box=$('#q');
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* content text. Keeps dose ranges and number-unit pairs on one line */
function tx(s){return esc(s).replace(/(\d) (mg|mcg|g|kg|mL|L|kPa|cm|mm|units|IU|mEq)\b/g,'$1&nbsp;$2').replace(/(\d[\d.,]*)-(\d[\d.,]*%?)/g,'<span class="nb">$1-$2</span>')}
function norm(s){return String(s==null?'':s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9+]+/g,' ').trim()}
/* the same, for search. Names that people type with or without a gap or hyphen become 1 word */
function words(s){return norm(s).replace(/\bfib 4\b/g,'fib4').replace(/\br value\b/g,'rvalue').replace(/\bli rads\b/g,'lirads').replace(/\blr (\d)/g,'lr$1').replace(/\bh pylori\b/g,'hpylori').replace(/\bhelicobacter( pylori)?\b/g,'hpylori').replace(/\bc (diff|difficile)\b/g,'cdiff').replace(/\b(clostridioides|clostridium) difficile\b/g,'cdiff').replace(/\bibs (d|c|m)\b/g,'ibs$1').replace(/\bca 19 9\b/g,'ca199').replace(/\banti tnf\b/g,'antitnf').replace(/\b(5) asa\b/g,'5asa').replace(/\bchild pugh\b/g,'childpugh').replace(/\bbeta blocker(s?)\b/g,'betablocker')}
function slug(s){return norm(s).replace(/\+/g,'plus').replace(/ +/g,'-').slice(0,48).replace(/-+$/,'')||'x'}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
function plural(n,a,b){return n+' '+(n===1?a:(b||a+'s'))}
function uniq(a){return a.filter(function(x,i){return a.indexOf(x)===i})}
function safeUrl(u){return /^https:\/\//i.test(u)?u:'#'}
function shortDate(iso){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(iso||'');return m?(+m[2])+'/'+(+m[3])+'/'+m[1].slice(2):''}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
var store={get:function(k,d){try{var v=localStorage.getItem('gi.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
           set:function(k,v){try{localStorage.setItem('gi.'+k,JSON.stringify(v));return true}catch(e){return false}},
           del:function(k){try{localStorage.removeItem('gi.'+k)}catch(e){}}};
var I={
 chev:'<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
 q:ic('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.6c-.8.4-1.1.9-1.1 1.7"/><path d="M12 16.9v.1"/>'),
 a:ic('<circle cx="12" cy="12" r="9"/><path d="M8 12.4l2.8 2.8L16 9.6"/>'),
 rec:ic('<path d="M6 4h12v16H6z"/><path d="M9 9h6M9 13h6"/>'),
 book:ic('<path d="M5 5.5C5 4.7 5.7 4 6.5 4H19v14H6.5C5.7 18 5 18.7 5 19.5z"/><path d="M5 19.5c0 .8.7 1.5 1.5 1.5H19v-3"/>'),
 table:ic('<rect x="4" y="5" width="16" height="14" rx="1.5"/><path d="M4 10h16M10 10v9"/>'),
 calc:ic('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7M8.5 12h.1M12 12h.1M15.5 12h.1M8.5 16.5h.1M12 16.5h.1M15.5 16.5h.1"/>'),
 star:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
 copy:ic('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',20),
 share:ic('<path d="M12 15V4M8 7.5L12 3.6l4 3.9"/><path d="M6 11v8h12v-8"/>',20),
 differ:ic('<path d="M12 4v16M7 8l-4 4 4 4M17 8l4 4-4 4"/>'),
 note:ic('<circle cx="12" cy="12" r="9"/><path d="M12 11.2v5M12 7.8v.1"/>')
};
function ic(p,n){return '<svg width="'+(n||24)+'" height="'+(n||24)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}

/* ---------- reading the library ---------- */
var STRENGTH={S:'Strong recommendation',C:'Conditional recommendation',W:'Weak recommendation',NR:'No recommendation made',KC:'Key concept',GS:'Guidance statement',BPA:'Best practice advice',GPS:'Good practice statement',EO:'Expert opinion',CS:'Consensus statement'};
var QUALITY={H:['High',4],M:['Moderate',3],L:['Low',2],VL:['Very low',1],L1:['Level 1',0],L2:['Level 2',0],L3:['Level 3',0],L4:['Level 4',0],L5:['Level 5',0],A:['Grade A',0],B:['Grade B',0],C:['Grade C',0]};
/* short lists on a topic page that search can also find */
var NOTES=[['miss','Easy to miss'],['since','Since publication'],['new','What changed in this version'],['stops','Where the guideline stops']];
var KIND={differ:['Differ','differ'],close:['Small differences','close'],agree:['Agree','agree']};
var TOPIC,GUIDE,REC,BLOCK,USES,ALERT,AREA;

function splitRef(seg){
  var m=/\s@((?:url|[a-z][a-z0-9]*[0-9]{2}[a-z]?)\b.*)$/.exec(seg);
  return m?[seg.slice(0,m.index).trim(),m[1].trim()]:[seg.trim(),null];
}
function parseRefs(r){
  if(!r) return [];
  if(/^url\s/.test(r)) return [{url:r.slice(4).trim()}];
  if(r.indexOf(';')>=0) return [].concat.apply([],r.split(';').map(function(x){return parseRefs(x.trim())}));
  var first=r.split(' ')[0], m=/^([a-z][a-z0-9]*)\s+(p\d+(?:-\d+)?)?\s*(.*)$/.exec(r);
  if(m&&first.indexOf('.')<0){var o={g:m[1]}; if(m[2]) o.p=m[2].slice(1); if(m[3]) o.w=m[3].trim(); return [o]}
  var out=[],cur=null;
  r.split(',').forEach(function(t){
    t=t.trim(); if(!t) return;
    var k=/^([a-z][a-z0-9]*[0-9]{2}[a-z]?)\.(\S+)$/.exec(t);
    if(k){cur=k[1];out.push({g:cur,rec:k[2]})}
    else if(cur===null&&/^[a-z][a-z0-9]*\d{2}[a-z]?$/.test(t)){cur=t;out.push({g:t})}
    else out.push({g:cur,rec:t});
  });
  return out;
}
/* a step can start with when it applies, as in "Grade 2 > Hold the medication" */
function line(s){
  var p=String(s).split(' | ').map(splitRef),t=p[0][0],i=t.indexOf(' > ');
  return {when:i>0?t.slice(0,i):'',text:i>0?t.slice(i+3):t,refs:parseRefs(p[0][1]),notes:p.slice(1).map(function(x){return {text:x[0],refs:parseRefs(x[1])}})};
}
function say(l){return (l.when?l.when+'. ':'')+l.text}
function compile(tap){
  function node(n,slugs,labels){
    var out={q:n.q,opts:[],slugs:slugs,labels:labels},used={};
    (n.o||[]).forEach(function(o){
      var label,spec;
      if(typeof o==='string'){var i=o.indexOf(' > ');label=i<0?o:o.slice(0,i);spec=i<0?'':o.slice(i+3)}
      else{label=Object.keys(o)[0];spec=o[label]}
      var s=slug(split2(label)[0]); if(used[s]) s+='-'+(++used[s]); else used[s]=1;
      var op={label:label,slug:s,slugs:slugs.concat(s),labels:labels.concat(label),q:n.q,kind:'bad'};
      if(typeof spec==='string'){
        var m=/^=(t|tool|topic)\s+(.+)$/.exec(spec.trim());
        if(m){op.kind=m[1];op.arg=m[2].trim()}
        else{op.kind='a';op.raw=[spec];op.lines=[line(spec)]}
      }else if(spec&&spec.a){op.kind='a';op.raw=spec.a;op.lines=spec.a.map(line)}
      else if(spec&&spec.o){op.kind='q';op.node=node(spec,op.slugs,op.labels)}
      out.opts.push(op);
    });
    return out;
  }
  return node(tap,[],[]);
}
function blockTitle(b){return b.table||b.path||b.split||b.list||''}
function blockKind(b){return b.table!=null?'table':b.path!=null?'path':b.split!=null?'split':b.list!=null?'list':'tool'}
function findBlock(t,prefix){prefix=prefix.toLowerCase();return (t.view||[]).filter(function(b){return blockTitle(b).toLowerCase().indexOf(prefix)===0})[0]}
function each(node,f){node.opts.forEach(function(o){f(o);if(o.kind==='q') each(o.node,f)})}
function recParts(r){var p=String(r).split('|').map(function(x){return x.trim()});return {n:p[0],text:p[1],grade:p[2],page:p[3],raw:String(r)}}

function readLibrary(){
  TOPIC={};GUIDE={};REC={};BLOCK={};USES={};ALERT={};AREA={};
  LIB.areas.forEach(function(a){AREA[a[0]]=a[1]});
  LIB.topics.forEach(function(t){
    TOPIC[t.id]=t; t._tree=compile(t.tap);
    /* a document can serve 2 topics. Its home is the one that lists its recommendations */
    Object.keys(t.g).forEach(function(g){var e=t.g[g];if(!GUIDE[g]||t.recs[g]) GUIDE[g]={id:g,topic:t.id,name:e.soc+' '+e.year,e:e}});
    Object.keys(t.recs).forEach(function(g){t.recs[g].forEach(function(r){var p=recParts(r);p.g=g;p.topic=t.id;REC[g+'.'+p.n]=p})});
    (t.view||[]).forEach(function(b){if(blockKind(b)!=='tool') BLOCK[t.id+'/'+slug(blockTitle(b))]=b});
    (t.alert||[]).forEach(function(a){var p=a.split(' | ');ALERT[p[0].trim()]=line(p.slice(1).join(' | '))});
    each(t._tree,function(o){(o.lines||[]).forEach(function(l){l.refs.forEach(function(r){if(r.rec){var k=r.g+'.'+r.rec;(USES[k]=USES[k]||[]);if(USES[k].indexOf(o)<0){o.topic=t.id;USES[k].push(o)}}})})});
  });
}
function hrefOf(id,slugs){return '#/t/'+id+(slugs&&slugs.length?'/'+slugs.join('/'):'')}
function doiUrl(e){return e.doi?'https://doi.org/'+e.doi:e.url?safeUrl(e.url):'#'}
function openUrl(e){return e.pmc?'https://pmc.ncbi.nlm.nih.gov/articles/'+e.pmc+'/':doiUrl(e)}
function socList(t){return uniq(Object.keys(t.g).map(function(g){var k=GUIDE[g].e.type;return GUIDE[g].name+(k&&!/ review /.test(GUIDE[g].name)?' ('+k.toLowerCase()+')':'')}))}
function andList(a){return a.length<2?a.join(''):a.length===2?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a[a.length-1]}

/* grades */
function gradeInfo(g){
  g=String(g||'').trim();
  if(g.charAt(0)==='=') return {label:g.slice(1).trim(),ev:'',n:0,raw:true};
  var p=g.split(/\s+/),q=p[1],o={label:STRENGTH[p[0]]||p[0],code:p[0],ev:'',n:0};
  if(q){var r=q.split('-').map(function(x){return QUALITY[x]||[x,0]});
    if(r.length===2){o.ev=r[0][0]+' to '+r[1][0].toLowerCase();o.lo=Math.min(r[0][1],r[1][1]);o.n=Math.max(r[0][1],r[1][1])}
    else{o.ev=r[0][0];o.n=o.lo=r[0][1]}
    o.ev+=o.n?' quality evidence':/^Level|^Grade/.test(o.ev)?' evidence':'';}
  return o;
}
function gradeHtml(g){
  var o=gradeInfo(g),d='';
  if(o.n){for(var i=1;i<=4;i++) d+='<i'+(i<=o.n?' class="on"':'')+'></i>';d='<span class="ev" aria-hidden="true">'+d+'</span>'}
  return '<span class="grade"><span>'+esc(o.label)+'</span>'+(o.ev?'<span class="evl">'+d+esc(o.ev)+'</span>':'')+'</span>';
}
function gradeText(g){var o=gradeInfo(g);return o.label+(o.ev?', '+o.ev.charAt(0).toLowerCase()+o.ev.slice(1):'')}
function gradesOf(refs){return uniq(refs.filter(function(r){return r.rec&&REC[r.g+'.'+r.rec]}).map(function(r){return REC[r.g+'.'+r.rec].grade}))}

/* citations. A web article has tables and headings where a PDF has pages */
function isWeb(g){var G=GUIDE[g];return !!(G&&G.e.web)}
function place(x){return /^(section|table|figure|box|abstract|bpa|best practice advice|statement|supplement)\b/i.test(x)?x:'under "'+x+'"'}
function spot(g,x){x=String(x||'');return !x?'':isWeb(g)?place(x):'PDF p. '+x}
function kindNote(k){return !k?'':/^Expert/.test(k)?'Expert advice, not a graded guideline.':k==='Quality indicators'?'Quality targets, not treatment advice.':k==='Review article'?'A review, not a society guideline.':'Expert consensus, not a graded guideline.'}
function kindTag(e){return e.type?' <span class="tag kind">'+esc(e.type)+'</span>':''}
function citeParts(refs){
  var by={},order=[],urls=[];
  refs.forEach(function(r){
    if(r.url){urls.push(r.url);return}
    if(!GUIDE[r.g]) return;
    if(!by[r.g]){by[r.g]=[];order.push(r.g)}
    var x=r.rec?(REC[r.g+'.'+r.rec]||{}).page:r.p, w=r.w||'';
    if(x||w){var hit=by[r.g].filter(function(y){return y.p===String(x||'')})[0]; if(hit){if(w&&hit.w.indexOf(w)<0) hit.w.push(w)} else by[r.g].push({p:String(x||''),w:w?[w]:[]})}
  });
  return {g:order.map(function(g){return {g:g,where:by[g].map(function(y){if(isWeb(g)) return uniq((y.p?[y.p]:[]).concat(y.w)).map(place).join(', ');return (y.p?'PDF p. '+y.p:'')+(y.w.length?(y.p?' (':'')+y.w.join(', ')+(y.p?')':''):'')}).filter(Boolean)}}),urls:urls};
}
function citeHtml(refs,plain,bare){
  var c=citeParts(refs),out=c.g.map(function(x){
    var G=GUIDE[x.g],w=x.where.map(function(s,i){return i?s.replace('PDF ',''):s});
    if(bare&&w.length) return '<a href="'+esc(openUrl(G.e))+'" target="_blank" rel="noopener">'+esc(andList(w))+'</a>';
    return (plain?esc(G.name):'<a href="'+esc(openUrl(G.e))+'" target="_blank" rel="noopener">'+esc(G.name)+'</a>')+(w.length?', '+esc(andList(w)):'');
  });
  c.urls.forEach(function(u){var h='';try{h=new URL(u).hostname.replace(/^www\./,'')}catch(e){} out.push('<a href="'+esc(safeUrl(u))+'" target="_blank" rel="noopener">'+esc(h||'Source')+'</a>')});
  return out.join('; ');
}
function citeText(refs){var c=citeParts(refs);return c.g.map(function(x){return GUIDE[x.g].name+(x.where.length?', '+andList(x.where):'')}).join('; ')}
function withCite(l,cls){return tx(l.text)+(l.refs.length?' <span class="cite'+(cls?' '+cls:'')+'">'+citeHtml(l.refs)+'</span>':'')}
function alertsFor(refs){return refs.map(function(r){return r.rec&&ALERT[r.g+'.'+r.rec]}).filter(Boolean)}
function alertHtml(l){return '<p class="warn"><strong>Changed since publication.</strong> '+tx(l.text)+(l.refs.length?' <span class="cite">'+citeHtml(l.refs)+'</span>':'')+'</p>'}

/* ---------- search ---------- */
var DOCS=[],VOC=null,WORDS=[];
var STOP={the:1,a:1,an:1,of:1,for:1,in:1,to:1,with:1,and:1,or:1,on:1,at:1,by:1,is:1,are:1,be:1,do:1,does:1,i:1,my:1,should:1,what:1,when:1,how:1,who:1,which:1,can:1,if:1,it:1,vs:1,versus:1,me:1,need:1,patient:1,patients:1};
var VAR={contraindications:['contraindication','contraindicated'],contraindication:['contraindications','contraindicated'],varices:['variceal','varix'],variceal:['varices','varix'],varix:['varices','variceal'],stenosis:['stricture'],cholestasis:['cholestatic'],cirrhosis:['cirrhotic'],cirrhotic:['cirrhosis'],ulcer:['ulcers'],pancreatic:['pancreas'],pancreas:['pancreatic'],esophagus:['esophageal'],esophageal:['esophagus'],hepatic:['liver'],liver:['hepatic'],celiac:['coeliac'],coeliac:['celiac'],diarrhoea:['diarrhea'],oesophageal:['esophageal'],oesophagus:['esophagus'],ischemic:['ischemia'],ischemia:['ischemic'],malignant:['malignancy'],malignancy:['malignant'],dysplastic:['dysplasia'],infected:['infection'],constipated:['constipation'],pregnant:['pregnancy'],pregnancy:['pregnant'],transplantation:['transplant'],transplanted:['transplant'],prophylactic:['prophylaxis'],anticoagulated:['anticoagulant'],anticoagulation:['anticoagulant','anticoagulate','anticoagulants']};
var SYN={cdi:['cdiff'],postoperative:['surgery','postop'],postop:['postoperative','surgery'],prophylaxis:['prevention','prevent','preventing','preventive'],prevention:['prophylaxis','prevent','preventing'],prevent:['prophylaxis','prevention','preventing'],referral:['refer'],refer:['referral'],contraindications:['avoid'],contraindication:['avoid'],cytomegalovirus:['cmv'],pneumocystis:['pjp'],sbp:['peritonitis'],hrs:['hepatorenal'],he:['encephalopathy'],thinner:['anticoagulant','antithrombotics','antiplatelet'],thinners:['anticoagulant','antithrombotics','antiplatelet'],eliquis:['doac','apixaban'],xarelto:['doac','rivaroxaban'],plavix:['p2y12','antiplatelet'],clopidogrel:['p2y12','antiplatelet'],apixaban:['doac','anticoagulant'],rivaroxaban:['doac','anticoagulant'],dabigatran:['doac','anticoagulant'],doac:['anticoagulant'],doacs:['doac','anticoagulant'],humira:['adalimumab'],remicade:['infliximab'],stelara:['ustekinumab'],skyrizi:['risankizumab'],rinvoq:['upadacitinib'],entyvio:['vedolizumab'],xifaxan:['rifaximin'],protonix:['ppi'],omeprazole:['ppi'],pantoprazole:['ppi'],pylori:['hpylori'],difficile:['cdiff'],bleed:['bleeding','hemorrhage'],bleeding:['bleed','hemorrhage'],hemorrhage:['bleeding'],scope:['endoscopy'],egd:['endoscopy'],endoscopy:['egd'],colonoscopy:['scope','endoscopy'],screening:['screen','surveillance'],surveillance:['interval','screening'],interval:['surveillance'],followup:['surveillance'],steroid:['corticosteroid','prednisone','prednisolone','budesonide'],steroids:['corticosteroid','prednisone','prednisolone'],stones:['stone'],polyps:['polyp','adenoma'],polyp:['adenoma'],adenomas:['adenoma'],nash:['mash'],nafld:['masld'],fibroscan:['elastography','stiffness'],abx:['antibiotic','antibiotics'],antibiotics:['antibiotic'],antibiotic:['antibiotics'],tube:['enteral'],feeding:['enteral','nutrition'],tpn:['parenteral'],paracentesis:['tap'],stent:['sems','stents'],cancer:['malignant','malignancy','carcinoma'],malignant:['cancer','malignancy']};

/* whole search phrases that name a topic, such as "colon cancer screening" */
function aliasKeys(t){var m=Object.create(null);t.also.forEach(function(a){m[words(a).split(' ').filter(function(w){return w&&!STOP[w]}).join(' ')]=1});return m}
function buildIndex(){
  DOCS=[];VOC=Object.create(null);
  function add(d,fields){
    /* a field is [text, weight, borrowed]. Borrowed text belongs to the topic, not to this entry */
    var id=DOCS.push(d)-1,seen=Object.create(null),own=Object.create(null);
    fields.forEach(function(f){words(f[0]).split(' ').forEach(function(w){if(!w) return;if((seen[w]||0)<f[1]) seen[w]=f[1];if(!f[2]) own[w]=1})});
    Object.keys(seen).forEach(function(w){(VOC[w]=VOC[w]||[]).push(id,seen[w],own[w]?1:0)});
    d.nt=words(d.t);
  }
  LIB.topics.forEach(function(t){
    var alias=t.also.join(' '),src=Object.keys(t.g).map(function(g){var e=t.g[g];return e.soc+' '+e.year+' '+e.title}).join(' ');
    add({k:'topic',t:t.title,id:t.id,h:hrefOf(t.id),al:aliasKeys(t)},[[t.title,10],[t.also.slice(0,2).join(' '),10],[alias,8],[t.lead,4],[src,3],[t.area.map(function(a){return AREA[a]}).join(' '),2]]);
    each(t._tree,function(o){
      var generic=isGeneric(o.q),ctx=t.title+' '+o.labels.slice(0,-1).join(' '),body='',later='';
      /* the first line counts a little more than later lines and notes, which often mention a word in passing */
      if(o.kind==='a'){body=say(o.lines[0]);later=o.lines.map(function(l,i){return (i?say(l)+' ':'')+l.notes.map(function(n){return n.text}).join(' ')}).join(' ')}
      else if(o.kind==='q') body=o.node.q+' '+o.node.opts.map(function(x){return x.label}).join(' ');
      else body=o.arg;
      add({k:o.kind==='q'?'q':'a',t:o.label,o:o,id:t.id,h:o.kind==='topic'?'#/t/'+o.arg:hrefOf(t.id,o.slugs),depth:o.slugs.length},[[o.label,10],[generic?'':o.q,7],[ctx,4,1],[body,o.kind==='q'?3:7],[later,6],[alias,2,1]]);
    });
    (t.view||[]).forEach(function(b){
      if(blockKind(b)==='tool') return;
      var txt=(b.r||[]).join(' ')+' '+(b.i||[]).join(' ')+' '+(b.arms||[]).map(function(a){return a.h+' '+a.i.join(' ')}).join(' ')+' '+(b.c||'')+' '+(b.note||'');
      add({k:'table',t:blockTitle(b),id:t.id,h:'#/v/'+t.id+'/'+slug(blockTitle(b))},[[blockTitle(b),10],[t.title,4,1],[txt.replace(/@\S+/g,' '),4],[alias,2,1]]);
    });
    (t.differ||[]).forEach(function(d){add({k:'table',differ:1,t:d.q,id:t.id,h:'#/differ/'+t.id+'/'+slug(d.q)},[[d.q,9],[t.title,4,1],[d.a.join(' ').replace(/@\S+/g,' '),4],['societies differ disagree compare',3],[alias,1.5,1]])});
    NOTES.forEach(function(n){(t[n[0]]||[]).forEach(function(x){var l=line(x),txt=[say(l)].concat(l.notes.map(function(y){return y.text})).join(' ');add({k:'note',note:n[1],t:say(l),id:t.id,h:'#/n/'+t.id+'/'+n[0]},[[txt,6],[t.title,4,1],[alias,1.5,1]])})});
    Object.keys(t.recs).forEach(function(g){t.recs[g].forEach(function(r){var p=recParts(r);add({k:'rec',t:p.text,id:t.id,r:g+'.'+p.n,h:'#/r/'+g+'.'+encodeURIComponent(p.n)},[[p.text,8],[t.title,4,1],[GUIDE[g].name,3,1],[alias,1.5,1]])})});
  });
  TOOLS.forEach(function(x){add({k:'tool',t:x.title,x:x,h:'#/tools/'+x.id},[[x.title,10],[x.use,6],[x.also,6],['calculator score calculate',3]])});
  WORDS=Object.keys(VOC);
}
function isGeneric(q){return !q||/^(what do you need|where are you|where is the patient|which( question| choice| problem| situation)?|what is the (problem|situation|question|goal)|situation|status|who is the patient|what step are you on|how is the patient|which patient|what happened)\b.{0,14}\?*$/i.test(q)}
function near(a,b,max){
  if(Math.abs(a.length-b.length)>max) return false;
  var p=[],i,j; for(j=0;j<=b.length;j++) p[j]=j;
  for(i=1;i<=a.length;i++){var last=p[0],low;p[0]=i;low=i;for(j=1;j<=b.length;j++){var t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,last+(a.charAt(i-1)===b.charAt(j-1)?0:1));last=t;if(p[j]<low) low=p[j]} if(low>max) return false}
  return p[b.length]<=max;
}
function search(query){
  var all=words(query).split(' ').filter(Boolean),toks=all.filter(function(w){return !STOP[w]}); if(!toks.length) toks=all;
  if(!toks.length) return {docs:[],toks:[],close:false};
  var N=DOCS.length,score=new Float64Array(N),hits=new Uint8Array(N),mine=new Uint8Array(N),marks=[],fuzzyUsed=false;
  toks.forEach(function(tk){
    var best=Object.create(null),own=Object.create(null),got=0;
    function take(word,f){var l=VOC[word];if(!l) return;got++;marks.push(word);for(var i=0;i<l.length;i+=3){var v=l[i+1]*f;if(!(best[l[i]]>=v)) best[l[i]]=v;if(l[i+2]) own[l[i]]=1}}
    take(tk,1);
    if(tk.length>=2) WORDS.forEach(function(w){if(w!==tk&&w.indexOf(tk)===0) take(w,w.length-tk.length<=2?.92:.75)});
    if(tk.length>4&&/s$/.test(tk)) take(tk.slice(0,-1),.92);
    (VAR[tk]||[]).forEach(function(w){take(w,.95)});
    (SYN[tk]||[]).forEach(function(w){take(w,.6)});
    if(!got&&tk.length>=4) for(var mx=1;mx<=(tk.length>=6?2:1)&&!got;mx++) WORDS.forEach(function(w){if(w.charAt(0)===tk.charAt(0)&&w.length>=4&&near(tk,w,mx)){fuzzyUsed=true;take(w,.6)}});
    var ids=Object.keys(best),idf=Math.log(1+N/(ids.length+4));
    ids.forEach(function(i){score[i]+=best[i]*idf;hits[i]++;if(own[i]) mine[i]++});
  });
  /* take the entries that match the most words. Notes are weighed apart, so a passing mention in one does not hide the answers */
  function level(note){for(var n=toks.length;n>0;n--){var a=[];for(var i=0;i<N;i++) if(hits[i]>=n&&(DOCS[i].k==='note')===note) a.push(i);if(a.length) return [n,a]}return [0,[]]}
  var A=level(false),B=level(true),out=B[0]>=A[0]?A[1].concat(B[1]):A[1],close=out.length>0&&Math.max(A[0],B[0])<toks.length;
  var nq=toks.join(' ');
  out=out.map(function(i){
    var d=DOCS[i],s=score[i]/toks.length;
    if(d.nt===nq||(d.al&&toks.length>1&&d.al[nq])) s*=1.7; else if(d.nt.indexOf(nq)===0) s*=1.35; else if(d.nt.indexOf(nq)>=0) s*=1.18;
    if(d.k==='q'||d.k==='a') s*=d.depth===1?1.12:d.depth===2?1.03:.97;
    s*=1+.25*mine[i]/toks.length;
    return {d:d,s:s,own:mine[i]};
  }).sort(function(a,b){return b.s-a.s});
  /* entries that match only through their topic step aside when others match by their own words */
  var strong={};out.forEach(function(x){if(x.own) strong[x.d.k]=1});
  out=out.filter(function(x){return x.own||x.d.k==='topic'||!(strong[x.d.k]||(x.d.k==='q'&&strong.a)||(x.d.k==='a'&&strong.q))});
  return {docs:out,toks:toks,close:close||fuzzyUsed,marks:uniq(marks),notesFirst:B[0]>A[0]};
}
function markText(s,marks){
  if(!marks||!marks.length) return tx(s);
  var set={};marks.forEach(function(m){set[m]=1});
  return String(s).split(/(FIB-4|LI-RADS|H\. pylori|C\. difficile|Child-Pugh|anti-TNF|5-ASA|IBS-[CD]|beta-blockers?|R value|[A-Za-z0-9+]+)/i).map(function(p,i){return i%2&&set[words(p)]?'<mark>'+esc(p)+'</mark>':esc(p)}).join('').replace(/(\d[\d.,]*)-(\d[\d.,]*%?)/g,'<span class="nb">$1-$2</span>');
}

/* ---------- pieces of a page ---------- */
function row(o){
  return '<a class="row" href="'+esc(o.h)+'"'+(o.ext?' target="_blank" rel="noopener"':'')+'>'+(o.icon?'<span class="kind">'+o.icon+'</span>':'')+'<span class="t">'+(o.top?'<span class="sub">'+o.top+'</span>':'')+o.t+(o.ans?'<span class="ans">'+o.ans+'</span>':'')+(o.sub?'<span class="sub">'+o.sub+'</span>':'')+'</span>'+I.chev+'</a>';
}
function rows(list){return '<div class="rows">'+list.join('')+'</div>'}
function sec(title,n,html,id,open){return '<details class="sec"'+(id?' id="'+id+'"':'')+(open?' open':'')+'><summary><span class="t">'+esc(title)+'</span>'+(n?'<span class="n">'+n+'</span>':'')+I.chev+'</summary><div class="in">'+html+'</div></details>'}
function pts(list){return '<ul class="pts">'+list.map(function(s){return '<li>'+withCite(line(s),'block')+'</li>'}).join('')+'</ul>'}
function blockHtml(b,full){
  var k=blockKind(b),h=b.ref&&!full?'<p class="where">'+citeHtml(parseRefs(b.ref))+'</p>':'';
  if(k==='table'){
    var c=String(b.c).split('|').map(function(x){return x.trim()});
    h+='<table class="'+(c.length>2?'wide':'two')+'"><thead><tr>'+c.map(function(x){return '<th scope="col">'+esc(x)+'</th>'}).join('')+'</tr></thead><tbody>'+
      b.r.map(function(r){return '<tr>'+String(r).split('|').map(function(x,i){x=x.trim();var s=splitRef(' '+x);return '<td data-h="'+esc(c[i]||'')+'">'+(x&&x!=='""'?'<span>'+tx(s[0])+(s[1]?' <span class="cite">'+citeHtml(parseRefs(s[1]))+'</span>':'')+'</span>':'')+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>';
  }else if(k==='path'||k==='split'){
    var steps=function(a){return '<ul class="path">'+a.map(function(s){
      var p=String(s).split(' | '),l=splitRef(p[0]),act=p[1]!=null?line(p.slice(1).join(' | ')):null;
      if(!act) return '<li><span class="x">'+withCite({text:l[0],refs:parseRefs(l[1])},'block')+'</span></li>';
      return '<li><span class="l">'+tx(l[0])+'</span><span class="x">'+withCite(act,'block')+act.notes.map(function(n){return '<span class="sub quiet small" style="display:block">'+withCite(n)+'</span>'}).join('')+'</span></li>'}).join('')+'</ul>'};
    h+=k==='path'?steps(b.i):(b.q?'<p class="where">'+esc(b.q)+'</p>':'')+'<div class="arms">'+b.arms.map(function(a){return '<div class="arm"><h4>'+esc(a.h)+'</h4>'+steps(a.i)+'</div>'}).join('')+'</div>';
  }else if(k==='list') h+=pts(b.i);
  if(b.note) h+='<p class="small quiet" style="margin-top:10px">'+withCite(line(b.note))+'</p>';
  return h;
}
function diffHtml(d){
  return '<div class="diff"><h4>'+esc(d.q)+' <span class="tag '+KIND[d.k][1]+'">'+KIND[d.k][0]+'</span></h4><dl>'+d.a.map(function(s){
    var i=s.indexOf(' | '),g=s.slice(0,i).trim(),l=line(s.slice(i+3)),x=/^ext\s+/.test(g);
    return '<dt>'+esc(x?g.slice(4):(GUIDE[g]||{name:g}).name)+(x?'<span class="cite block">not in this library</span>':'')+'</dt><dd>'+tx(l.text)+(l.refs.length?' <span class="cite block">'+citeHtml(l.refs,false,true)+'</span>':'')+'</dd>'}).join('')+'</dl></div>';
}
function recLi(key,marks){
  var r=REC[key]; if(!r) return '';
  return '<li><a class="rec" href="#/r/'+esc(r.g)+'.'+encodeURIComponent(r.n)+'">'+markText(r.text,marks)+'</a><div class="g">'+gradeHtml(r.grade)+'<span>'+esc(GUIDE[r.g].name)+', '+esc(numName(r))+', '+esc(spot(r.g,r.page))+'</span></div>'+(ALERT[key]?alertHtml(ALERT[key]):'')+'</li>';
}
function numName(r){return (/^(GS|KC|BPA|GPS)/.test(r.grade)?'statement ':'recommendation ')+r.n}
function newerHtml(t,open){
  var a=t.newer||[]; if(!a.length) return '';
  var names=uniq(a.map(function(n){return n.soc+' '+n.year}));
  return '<details class="warn"'+(open?' open':'')+'><summary><span>'+esc(andList(names))+(names.length>1?' are':' is')+' newer, and not in here yet</span>'+I.chev+'</summary><ul>'+a.map(extLi).join('')+'</ul></details>';
}
function extLi(n){return '<li><a href="'+esc(openUrl(n))+'" target="_blank" rel="noopener">'+esc(n.soc+' '+n.year+', '+n.title)+'</a>'+kindTag(n)+(n.note?'<br>'+esc(n.note):'')+'<span class="cite block">'+esc(n.cite)+(n.pmc?', free full text':'')+'</span></li>'}
function checkLine(t,key,raw){
  var c=reviewOf(t.id,key,raw);
  return c?'<span class="dot ok"></span>Checked against the source'+(c.date?' '+shortDate(c.date):'')+(c.by?' by '+esc(c.by):''):'<span class="dot"></span>Not yet checked by a clinician';
}
function trailHtml(t,steps,tip){
  if(!steps.length) return '';
  return '<ol class="trail">'+steps.map(function(s,i){
    return '<li><span class="shaft" aria-hidden="true"><b>'+(i+1)*10+'</b></span><a class="back-to" href="'+esc(hrefOf(t.id,s.at))+'" aria-label="Change this answer. '+esc(s.q)+' '+esc(s.label)+'">'+(isGeneric(s.q)&&s.q.length>40?'':'<span class="qq">'+tx(split2(s.q)[0])+'</span>')+'<span class="aa">'+tx(s.label)+'</span></a></li>'}).join('')+
    (tip?'<li class="tip"><span class="shaft" aria-hidden="true"></span><span></span></li>':'')+'</ol>';
}
function dyeHtml(op,t){
  var many=op.lines.length>1,h='<section class="dye" aria-label="Answer">',sig=function(l){return uniq(l.refs.map(function(r){return r.g||'url'})).join()+'|'+gradesOf(l.refs).join()},same=many&&op.lines.every(function(l){return sig(l)===sig(op.lines[0])&&l.refs.length&&l.refs[0].g&&l.refs.every(function(r){return r.g===l.refs[0].g})});
  if(same){
    var l0=op.lines[0],G=GUIDE[l0.refs[0].g],g0=gradesOf(l0.refs);
    op.lines.forEach(function(l){var w=citeParts(l.refs).g[0].where.map(function(s,i){return i?s.replace('PDF ',''):s});
      h+='<div class="line">'+whenHtml(l)+'<p class="big">'+tx(l.text)+'</p>'+l.notes.map(function(n){return '<p class="note">'+withCiteDye(n)+'</p>'}).join('')+'<p class="meta">'+esc(andList(w))+'</p></div>'});
    return h+'<div class="line"><p class="meta" style="margin-top:0">'+(g0.length?g0.slice(0,3).map(gradeHtml).join('<br>'):'<span class="grade">'+fromWhere(l0.refs)+'</span>')+'<br><a href="'+esc(openUrl(G.e))+'" target="_blank" rel="noopener">'+esc(G.name)+'</a> for every line above</p></div></section>';
  }
  op.lines.forEach(function(l){
    var gs=gradesOf(l.refs),pageOnly=!gs.length&&l.refs.some(function(r){return !r.url});
    h+='<div class="line">'+whenHtml(l)+'<p class="big'+(l.text.length>95?' long':'')+'">'+tx(l.text)+'</p>'+
       (many?'':l.notes.map(function(n){return '<p class="note">'+withCiteDye(n)+'</p>'}).join(''))+
       '<p class="meta">'+gs.slice(0,3).map(gradeHtml).join('<br>')+(pageOnly?'<span class="grade">'+fromWhere(l.refs)+'</span>':'')+(gs.length||pageOnly?'<br>':'')+citeHtml(l.refs)+'</p>'+
       (many?l.notes.map(function(n){return '<p class="note">'+withCiteDye(n)+'</p>'}).join(''):'')+'</div>';
  });
  return h+'</section>';
}
function whenHtml(l){return l.when?'<p class="when">'+tx(l.when)+'</p>':''}
function withCiteDye(n){return tx(n.text)+(n.refs.length?' <span class="meta">'+citeHtml(n.refs)+'</span>':'')}
function fromWhere(refs){var w=refs.map(function(r){return isWeb(r.g)&&!/^(table|figure|box)\b/i.test(r.w||'')?'':r.w||''}).filter(Boolean)[0];return w?'From '+esc(w.charAt(0).toUpperCase()+w.slice(1))+', not a graded statement':'From the text, not a graded statement'}
function actions(title,sub,text){
  var h=location.hash,on=pins().some(function(p){return p.h===h});
  return '<div class="acts"><button class="act" data-do="copy" data-text="'+esc(text)+'">'+I.copy+'Copy</button><button class="act" data-do="pin" aria-pressed="'+on+'" data-t="'+esc(title)+'" data-s="'+esc(sub)+'">'+I.star.replace(/22/g,'20')+'<span>'+(on?'Saved':'Save')+'</span></button><button class="act" data-do="share" data-t="'+esc(title)+'">'+I.share+'Share</button>'+(ghBase()?'<a class="act" target="_blank" rel="noopener" href="'+esc(ghBase()+'/issues/new?title='+encodeURIComponent('Check: '+title+' ('+sub+')')+'&body='+encodeURIComponent('Page: '+location.href+'\n\nWhat looks wrong:\n\nWhat the guideline says, with the page:\n'))+'">Report an error</a>':'')+'</div>';
}
function ghBase(){var m=/^([^.]+)\.github\.io$/i.exec(location.hostname),r=location.pathname.split('/')[1];return m?'https://github.com/'+m[1]+'/'+(r&&!/\./.test(r)?r:location.hostname):null}
function pins(){return store.get('pins',[])}
function recents(){return store.get('recent',[])}
function remember(t,s){var h=location.hash,r=recents().filter(function(x){return x.h!==h});r.unshift({h:h,t:t,s:s});store.set('recent',r.slice(0,12))}

/* reference sections under the tap-through */
function sections(t,ctx){
  var h='',blocks=(t.view||[]).filter(function(b){return blockKind(b)!=='tool'}),tools=TOOLS.filter(function(x){return x.topics.indexOf(t.id)>=0});
  if(blocks.length||tools.length){
    h+='<p class="group">Tables, pathways, and calculators</p><div class="secs">'+blocks.map(function(b){return sec(blockTitle(b),'',blockHtml(b),'v-'+slug(blockTitle(b)))}).join('')+
      tools.map(function(x){return '<details class="sec link"><summary data-go="#/tools/'+x.id+'"><span class="t">'+esc(x.title)+'</span><span class="n">calculator</span>'+I.chev+'</summary></details>'}).join('')+'</div>';
  }
  h+='<p class="group">Worth knowing</p><div class="secs">';
  if(t.differ) h+=sec('Where societies differ',t.differ.length,t.differ.map(diffHtml).join(''),'differ');
  if(t.miss) h+=sec('Easy to miss',t.miss.length,pts(t.miss),'miss');
  if(t.since) h+=sec('Since publication',t.since.length,pts(t.since),'since');
  if(t['new']) h+=sec('What changed in this version',t['new'].length,pts(t['new']),'new');
  if(t.stops) h+=sec('Where the guideline stops',t.stops.length,pts(t.stops),'stops');
  var nr=Object.keys(t.recs).reduce(function(a,g){return a+t.recs[g].length},0);
  h+=sec('Every step on one page','','<div class="tree">'+treeHtml(t,t._tree)+'</div>','steps');
  h+='</div><p class="group">Sources</p><div class="secs">';
  h+=sec('All recommendations',nr,recList(t),'recs');
  h+=sec('Guidelines and status',Object.keys(t.g).length,sourceHtml(t),'sources');
  if(t.more) h+=sec('Other guidelines to add',t.more.length,'<ul class="lib">'+t.more.map(extLi).join('')+'</ul>','more');
  if(t.rel&&t.rel.length) h+=sec('Related topics',t.rel.length,'<div class="chips">'+t.rel.filter(function(r){return TOPIC[r]}).map(function(r){return '<a class="chip" href="#/t/'+r+'">'+esc(TOPIC[r].title)+'</a>'}).join('')+'</div>','rel');
  return h+'</div>';
}
function treeHtml(t,n){
  return '<ul>'+n.opts.map(function(o){
    var head='<a href="'+esc(o.kind==='topic'?'#/t/'+o.arg:hrefOf(t.id,o.slugs))+'">'+tx(o.label)+'</a>';
    if(o.kind==='q') return '<li>'+head+(isGeneric(o.node.q)?'':'<span class="q">'+esc(o.node.q)+'</span>')+treeHtml(t,o.node)+'</li>';
    if(o.kind==='a') return '<li>'+head+o.lines.map(function(l){return '<span class="r">'+(l.when?'<span class="w">'+tx(l.when)+'.</span> ':'')+tx(l.text)+'</span>'}).join('')+'</li>';
    return '<li>'+head+'<span class="q">'+esc(o.kind==='tool'?'Calculator':o.kind==='topic'?'See '+(TOPIC[o.arg]||{title:o.arg}).title:'Table')+'</span></li>';
  }).join('')+'</ul>';
}
function recList(t){
  var gs=Object.keys(t.recs),h='';
  if(gs.length>1) h+='<div class="scroll-x" role="group" aria-label="Guideline">'+['all'].concat(gs).map(function(g,i){return '<button class="chip" data-do="recs-g" data-g="'+g+'" aria-pressed="'+(!i)+'">'+(g==='all'?'All':esc(GUIDE[g].name)+(gs.filter(function(x){return GUIDE[x].name===GUIDE[g].name}).length>1&&t.g[g].note?', '+esc(t.g[g].note):''))+'</button>'}).join('')+'</div>';
  h+='<label class="vh" for="rf">Filter recommendations</label><input id="rf" class="field" type="search" placeholder="Filter these recommendations" data-do="recs-f" autocomplete="off" style="margin:8px 0 4px">';
  return h+gs.map(function(g){return '<ul class="recs" data-g="'+g+'">'+t.recs[g].map(function(r){return recLi(g+'.'+recParts(r).n)}).join('')+'</ul>'}).join('');
}
function sourceHtml(t){
  var c=reviewCount(t);
  return '<p class="small" style="margin-bottom:6px">'+(c.done===c.all?'<span class="dot ok"></span>Every item was checked against the source.':c.done?'<span class="dot"></span>'+c.done+' of '+c.all+' items checked against the source.':'<span class="dot"></span>Not yet checked against the source by a clinician.')+'</p><ul class="lib">'+Object.keys(t.g).map(function(g){return sourceLi(g,t.g[g])}).join('')+'</ul>'+
   (t.older?'<h3>Replaced versions</h3><ul class="lib">'+t.older.map(extLi).join('')+'</ul>':'')+
   '<div class="btns"><a class="btn alt" href="#/review/'+t.id+'">Check against the source</a><a class="btn alt" href="#/update/'+t.id+'">Edit or replace</a></div>';
}
function sourceLi(g,own){
  var G=GUIDE[g],e=own||G.e;
  return '<li><a class="h" href="'+esc(doiUrl(e))+'" target="_blank" rel="noopener">'+esc(e.title)+'</a><span class="cite block">'+esc(G.name)+(e.note?', '+esc(e.note):'')+'. '+esc(e.cite)+(e.pages?'. '+plural(+e.pages,'page')+' in the PDF':'')+'</span>'+
   (e.type?'<span class="small" style="display:block"><strong>'+esc(e.type)+'.</strong> '+kindNote(e.type)+'</span>':'')+
   (e.web?'<span class="small quiet" style="display:block">'+(e.abs?'Read from the abstract only, which prints the main recommendations. The full guideline has more.':e.tab?'Read from its list of recommendations only. The full guideline has the reasons.':'Read from the '+(e.pmc?'free full text':'journal page')+', so lines cite a table or heading instead of a PDF page.')+'</span>':'')+
   (e.why?'<span class="small" style="display:block;margin-top:4px"><strong>'+(e.status==='older'?'Older document.':'Partly replaced.')+'</strong> '+esc(e.why)+'</span>':'')+
   (e.pmc?'<span class="small" style="display:block"><a href="'+esc(openUrl(e))+'" target="_blank" rel="noopener">Free full text</a></span>':'')+
   (e.fix?'<span class="small" style="display:block">'+e.fix.map(function(d,i){return '<a href="https://doi.org/'+esc(d)+'" target="_blank" rel="noopener">Published correction'+(e.fix.length>1?' '+(i+1):'')+'</a>'}).join(', ')+'</span>':'')+'</li>';
}

/* ---------- pages ---------- */
function countText(){var a=Object.keys(GUIDE),k=a.filter(function(g){return GUIDE[g].e.type}).length;return plural(a.length-k,'society guideline')+(k?' and '+plural(k,'expert review or similar document','expert reviews and similar documents'):'')}
function pageHome(){
  var p=pins(),r=recents().filter(function(x){return !p.some(function(y){return y.h===x.h})}).slice(0,4),h='';
  var link=function(x){return row({h:x.h,t:esc(x.t),sub:esc(x.s||'')})};
  if(p.length) h+='<h2>Saved</h2>'+rows(p.slice(0,6).map(link))+(p.length>6?'<a class="more" href="#/saved">All '+p.length+' saved</a>':'');
  if(r.length) h+='<h2>Recent</h2>'+rows(r.map(link));
  h+='<h2>Common decisions</h2>'+rows((LIB.starts||[]).map(function(s){return row({h:s.h,t:esc(s.t),sub:esc(s.s)})}));
  h+='<h2>By organ</h2><div class="chips">'+LIB.areas.map(function(a){return '<a class="chip" href="#/browse/'+a[0]+'">'+esc(a[1])+'</a>'}).join('')+'</div>';
  var c=libraryCheck();
  h+='<div class="foot"><p>'+countText()+' in '+LIB.topics.length+' topics, updated '+shortDate(LIB.date)+'. '+(c.done?c.done.toLocaleString()+' of '+c.all.toLocaleString()+' items checked against the sources by a clinician.':'Entries have not been checked against the sources by a clinician yet.')+'</p><p>Paraphrased for quick reference. Not affiliated with any society, and not a substitute for judgment. <a href="#/about">About and grades</a></p></div>';
  return {title:'GI Guidelines',html:h,home:true};
}
var FILTER='all';
/* of several steps, show the one that matches the search */
function bestLine(o,m){
  var L=o.lines,set={},b=L[0],n=0;
  (m||[]).forEach(function(x){set[x]=1});
  L.forEach(function(l){var c=uniq(words(say(l)).split(' ')).filter(function(w){return set[w]}).length;if(c>n){n=c;b=l}});
  return b;
}
function resultRow(x,m){
  var d=x.d,t=TOPIC[d.id];
  if(d.k==='topic') return row({icon:I.book,h:d.h,t:markText(d.t,m),sub:esc(andList(socList(t)))});
  if(d.k==='rec'){var r=REC[d.r];return row({icon:I.rec,h:d.h,t:'<span style="font-weight:560">'+markText(r.text,m)+'</span>',sub:esc(GUIDE[r.g].name+', '+gradeText(r.grade).replace(/ recommendation/,'').toLowerCase())})}
  if(d.k==='tool') return row({icon:I.calc,h:d.h,t:markText(d.t,m),sub:esc(d.x.use)});
  if(d.k==='note') return row({icon:I.note,h:d.h,t:'<span style="font-weight:560">'+markText(d.t,m)+'</span>',sub:esc(d.note+', '+t.title)});
  if(d.k==='table') return row({icon:d.differ?I.differ:I.table,h:d.h,t:markText(d.t,m),sub:esc(d.differ?'Societies compared, ':'')+esc(t.title)});
  var o=d.o,crumbs=[t.title].concat(o.labels.slice(0,-1)).join(' / '),ask=isGeneric(o.q)||o.slugs.length<2||o.q.length>70?'':'<span style="font-weight:450">'+tx(o.q)+(/\?$/.test(o.q)?'':',')+'</span> ';
  var ans=o.kind==='a'?say(bestLine(o,m))+(o.lines.length>1?' (and '+(o.lines.length-1)+' more)':''):o.kind==='q'?'':o.kind==='tool'?'Opens a calculator':o.kind==='t'?'Opens a table':'Opens '+(TOPIC[o.arg]||{title:''}).title;
  return row({icon:o.kind==='q'?I.q:I.a,h:d.h,top:esc(crumbs),t:ask+markText(o.label,m),ans:ans?markText(ans,m):'',sub:o.kind==='q'?plural(o.node.opts.length,'choice'):''});
}
function pageSearch(q){
  var R=search(q),g={q:[],rec:[],topic:[],table:[],note:[]};
  R.docs.forEach(function(x){var k=x.d.k;g[k==='a'?'q':k==='tool'?'table':k].push(x)});
  var names={q:'Questions',topic:'Guidelines',rec:'Recommendations',table:'Tables and calculators',note:'Worth knowing'},n=function(k){return g[k].length};
  if(FILTER!=='all'&&!n(FILTER)) FILTER='all';
  var h='<h1 class="vh">Search results for '+esc(q)+'</h1><p class="vh" role="status">'+plural(R.docs.length,'result')+'</p>';
  if(!R.docs.length) return {title:'Search',html:h+'<p style="margin-top:18px;font-weight:650">Nothing matches '+esc('"'+q+'"')+'.</p><p class="quiet" style="margin-top:6px">Try one word, such as the disease, the test, or the medication. Generic names work better than brand names.</p><h2>By organ</h2><div class="chips">'+LIB.areas.map(function(a){return '<a class="chip" href="#/browse/'+a[0]+'">'+esc(a[1])+'</a>'}).join('')+'</div>'};
  h+='<div class="scroll-x" role="group" aria-label="Show">'+['all','q','topic','rec','table','note'].filter(function(k){return k==='all'||n(k)}).map(function(k){return '<button class="chip" data-do="filter" data-k="'+k+'" aria-pressed="'+(FILTER===k)+'">'+(k==='all'?'All':names[k]+' '+n(k))+'</button>'}).join('')+'</div>';
  if(R.close) h+='<p class="quiet small" style="margin-top:10px">No exact match. These are close.</p>';
  if(FILTER!=='all'){h+='<div style="margin-top:12px">'+rows(g[FILTER].slice(0,60).map(function(x){return resultRow(x,R.marks)}))+'</div>';if(n(FILTER)>60) h+='<p class="quiet small" style="margin-top:10px">Showing the best 60. Add a word to narrow it.</p>';return {title:'Search',html:h}}
  /* a topic that carries the search word in its name or synonyms leads, with its opening choices */
  var top=g.topic[0],lead=top&&R.toks.length<5&&namesTopic(TOPIC[top.d.id],R.toks);
  /* questions lead unless another group is clearly the better match */
  var lean={q:1.6,topic:1.15,table:1.2,rec:1,note:.8},peak=function(k){return g[k].length?g[k][0].s*lean[k]:0},order=['q','topic','rec','table','note'].sort(function(a,b){return peak(b)-peak(a)}),lim={q:7,topic:4,rec:5,table:4,note:3};
  if(R.notesFirst) order=['note'].concat(order.filter(function(k){return k!=='note'}));
  var named=g.table.filter(function(x){return x.d.k==='tool'&&R.toks.every(function(k){return starts(words(x.d.t).split(' '),k)})});
  if(named.length){h+='<h2>'+(named.length>1?'Calculators':'Calculator')+'</h2>'+rows(named.slice(0,3).map(function(x){return resultRow(x,R.marks)}));g.table=g.table.filter(function(x){return named.indexOf(x)<0})}
  if(lead){
    var t=TOPIC[top.d.id];
    h+='<h2>Guidelines</h2>'+rows(g.topic.slice(0,3).map(function(x){return resultRow(x,R.marks)}))+(n('topic')>3?'<button class="more" data-do="filter" data-k="topic">All '+n('topic')+' guidelines</button>':'');
    h+='<h3>'+esc(t.title)+', '+esc(t._tree.q.charAt(0).toLowerCase()+t._tree.q.slice(1))+'</h3><div class="chips">'+t._tree.opts.map(function(o){return '<a class="chip" href="'+esc(o.kind==='topic'?'#/t/'+o.arg:hrefOf(t.id,o.slugs))+'">'+tx(split2(o.label)[0])+'</a>'}).join('')+'</div>';
    order=order.filter(function(k){return k!=='topic'});
    /* do not repeat the chips as question rows */
    g.q=g.q.filter(function(x){return !(x.d.id===t.id&&x.d.depth===1&&x.d.o.kind==='q')});
  }
  order.forEach(function(k){if(!n(k)) return;h+='<h2>'+names[k]+'</h2>'+rows(g[k].slice(0,lim[k]).map(function(x){return resultRow(x,R.marks)}));if(n(k)>lim[k]) h+='<button class="more" data-do="filter" data-k="'+k+'">All '+n(k)+' '+names[k].toLowerCase()+'</button>'});
  return {title:'Search',html:h};
}
function starts(words,k){return words.some(function(w){return w===k||(k.length>2&&w.indexOf(k)===0)||(k.length>4&&w.indexOf(k.replace(/s$/,''))===0)||(VAR[k]||[]).indexOf(w)>=0})}
function namesTopic(t,toks){
  var title=words(t.title).split(' ');
  if(toks.every(function(k){return starts(title,k)})) return true;
  /* a synonym counts when no answer in the topic uses it as a word of its own */
  if(!t._own){t._own={};var own=function(s){words(s).split(' ').forEach(function(w){t._own[w]=1})};each(t._tree,function(o){own(o.label+' '+(o.lines||[]).map(function(l){return say(l)+' '+l.notes.map(function(n){return n.text}).join(' ')}).join(' '))});Object.keys(t.recs).forEach(function(g){t.recs[g].forEach(function(r){own(recParts(r).text)})});(t.view||[]).forEach(function(b){own((b.r||[]).concat(b.i||[]).join(' '))})}
  var also=words(t.also.join(' ')).split(' '),first=words(t.also.slice(0,2).join(' ')).split(' ');
  if(toks.every(function(k){return starts(title,k)||first.indexOf(k)>=0})) return true;
  return toks.every(function(k){return starts(title,k)||(starts(also,k)&&!t._own[k])});
}
function resolve(t,slugs){
  var node=t._tree,steps=[],leaf=null;
  for(var i=0;i<slugs.length;i++){
    var o=node.opts.filter(function(x){return x.slug===slugs[i]})[0]; if(!o) break;
    steps.push({q:node.q,label:o.label,at:o.slugs.slice(0,-1),parent:node,o:o});
    if(o.kind==='q') node=o.node; else{leaf=o;break}
  }
  return {node:node,steps:steps,leaf:leaf};
}
/* a long label or question keeps its short part large and moves the bracket under it */
function split2(s){var m=/^(.{2,70}?)\s\((.{12,})\)$/.exec(s);return m?[m[1],m[2].charAt(0).toUpperCase()+m[2].slice(1)]:[s,'']}
function askHtml(q,tag,cls){var a=split2(q);return '<'+tag+' class="ask"'+(tag==='h1'?' tabindex="-1"':'')+'>'+tx(a[0])+'</'+tag+'>'+(a[1]?'<p class="ask-sub">'+tx(a[1])+'</p>':'')}
function labHtml(s){var a=split2(s);return tx(a[0])+(a[1]?'<span class="sub">'+tx(a[1])+'</span>':'')}
function optRow(t,o){return '<a class="row" href="'+esc(o.kind==='topic'?'#/t/'+o.arg:hrefOf(t.id,o.slugs))+'"><span class="t">'+labHtml(o.label)+'</span>'+I.chev+'</a>'}
function pageTopic(id,slugs){
  var t=TOPIC[id]; if(!t) return pageLost();
  var R=resolve(t,slugs),deep=R.steps.length>0,left='',soc=andList(socList(t));
  if(!deep){
    left='<h1 class="page" tabindex="-1">'+esc(t.title)+'</h1><p class="lede">'+tx(t.lead)+'</p><p class="small quiet" style="margin-top:6px">From '+esc(soc)+'</p>'+newerHtml(t)+
      '<div class="start">'+askHtml(t._tree.q,'h2')+'<div class="rows">'+t._tree.opts.map(function(o){return optRow(t,o)}).join('')+'</div></div>';
  }else{
    left='<a class="crumb" href="'+hrefOf(id)+'">'+esc(t.title)+'</a>'+trailHtml(t,R.steps,true);
    if(!R.leaf) left+=askHtml(R.node.q,'h1')+'<div class="rows">'+R.node.opts.map(function(o){return optRow(t,o)}).join('')+'</div>';
    else left+=leafHtml(t,R);
  }
  if(R.leaf||!deep) remember(deep?R.steps[R.steps.length-1].label:t.title,deep?[t.title].concat(R.leaf.labels.slice(0,-1)).join(' / '):soc);
  return {title:(deep?R.steps[R.steps.length-1].label+', ':'')+t.title,html:'<div class="topic-grid go"><div class="left">'+left+'</div><div class="right">'+sections(t,R)+'</div></div>',topic:true,after:function(){
    if(window.matchMedia('(min-width:1000px)').matches) $$('.right details.sec:not(.link)').slice(0,3).forEach(function(d){d.open=true});
  }};
}
function leafHtml(t,R){
  var o=R.leaf,h='<h1 class="vh" tabindex="-1">'+esc(o.label)+'</h1>',refs=[];
  if(o.kind==='a'){
    o.lines.forEach(function(l){refs=refs.concat(l.refs)});
    h+=dyeHtml(o,t);
    alertsFor(refs).forEach(function(a){h+=alertHtml(a)});
    var txt=o.lines.map(function(l){return say(l)+(l.notes.length?'. '+l.notes.map(function(n){return n.text}).join(' '):'')+' ('+uniq([citeText(l.refs)].concat(gradesOf(l.refs).map(function(g){return gradeText(g).toLowerCase()}))).filter(Boolean).join(', ')+')'}).join('\n');
    var links=uniq(refs.filter(function(r){return GUIDE[r.g]}).map(function(r){return doiUrl(GUIDE[r.g].e)}));
    h+=actions(o.label,[t.title].concat(o.labels.slice(0,-1)).join(' / '),[t.title].concat(o.labels).join(', ')+'\n'+txt+'\n'+links.join('\n'));
    h+='<p class="small quiet">'+checkLine(t,'tap:'+o.slugs.join('/'),o.raw.join('\n'))+'</p>'+newerHtml(t);
    var keys=uniq(refs.filter(function(r){return r.rec}).map(function(r){return r.g+'.'+r.rec})),df=(t.differ||[]).filter(function(d){return d.a.some(function(s){return line(s.slice(s.indexOf(' | ')+3)).refs.some(function(r){return r.rec&&keys.indexOf(r.g+'.'+r.rec)>=0})})});
    if(df.length) h+='<h3>Where societies differ</h3>'+df.map(diffHtml).join('');
    if(keys.length) h+='<div class="secs">'+sec(keys.length===1?'The recommendation':'The recommendations',keys.length>1?keys.length:'','<ul class="recs">'+keys.map(function(k){return recLi(k)}).join('')+'</ul>','said')+'</div>';
  }else if(o.kind==='t'){
    var b=findBlock(t,o.arg);
    h+='<h2 style="margin-top:12px">'+esc(b?blockTitle(b):o.arg)+'</h2>'+(b?blockHtml(b):'<p>This table is missing from the topic file.</p>')+(b?actions(blockTitle(b),t.title,blockText(b)):'')+newerHtml(t);
  }else if(o.kind==='tool') h+=toolHtml(o.arg);
  var sib=R.steps[R.steps.length-1].parent;
  if(sib.opts.length>1) h+='<h3>'+tx(split2(sib.q)[0])+'</h3><div class="chips">'+sib.opts.map(function(x){return '<a class="chip" href="'+esc(x.kind==='topic'?'#/t/'+x.arg:hrefOf(t.id,x.slugs))+'"'+(x===o?' aria-current="true"':'')+'>'+tx(split2(x.label)[0])+'</a>'}).join('')+'</div>';
  return h;
}
function blockText(b){
  var ref=b.ref?' ('+citeText(parseRefs(b.ref))+')':'',out=[blockTitle(b)+ref],clean=function(s){return String(s).split(' | ').map(function(x){return splitRef(x)[0]}).join(', ')};
  if(b.r){var c=b.c.split('|').map(function(x){return x.trim()});b.r.forEach(function(r){out.push(String(r).split('|').map(function(x,i){return i?c[i]+' '+x.trim():x.trim()}).join(', '))})}
  (b.i||[]).forEach(function(s){out.push(clean(s))});(b.arms||[]).forEach(function(a){out.push(a.h);a.i.forEach(function(s){out.push(clean(s))})});
  return out.join('\n');
}
function pageBlock(id,s){
  var t=TOPIC[id],b=BLOCK[id+'/'+s]; if(!t||!b) return pageLost();
  remember(blockTitle(b),t.title);
  return {title:blockTitle(b),html:'<a class="crumb" href="#/t/'+id+'">'+esc(t.title)+'</a><h1 class="page" tabindex="-1">'+esc(blockTitle(b))+'</h1><div style="margin-top:12px">'+blockHtml(b)+'</div>'+actions(blockTitle(b),t.title,blockText(b))+'<p class="small quiet">'+checkLine(t,'view:'+s,JSON.stringify(b))+'</p>'+newerHtml(t)};
}
function pageRec(key){
  var r=REC[key]; if(!r) return pageLost();
  var t=TOPIC[r.topic],G=GUIDE[r.g],list=t.recs[r.g].map(function(x){return recParts(x).n}),i=list.indexOf(r.n),uses=USES[key]||[];
  remember(r.text,G.name+', '+t.title);
  var h='<a class="crumb" href="#/t/'+t.id+'">'+esc(t.title)+'</a><h1 class="vh" tabindex="-1">'+esc(G.name+' '+numName(r))+'</h1><section class="dye"><p class="big'+(r.text.length>95?' long':'')+'">'+tx(r.text)+'</p><p class="meta">'+gradeHtml(r.grade)+'<br><a href="'+esc(openUrl(G.e))+'" target="_blank" rel="noopener">'+esc(G.name)+'</a>, '+esc(numName(r))+', '+esc(spot(r.g,r.page))+'</p></section>';
  if(ALERT[key]) h+=alertHtml(ALERT[key]);
  h+=actions(r.text.slice(0,70),G.name+', '+t.title,r.text+' ('+G.name+', '+numName(r)+', '+spot(r.g,r.page)+', '+gradeText(r.grade).toLowerCase()+')\n'+doiUrl(G.e));
  h+='<p class="small quiet">'+checkLine(t,key,r.raw)+'</p>'+newerHtml(t);
  if(uses.length) h+='<h2>Where this fits</h2>'+rows(uses.map(function(o){return row({icon:I.a,h:hrefOf(o.topic,o.slugs),top:esc([TOPIC[o.topic].title].concat(o.labels.slice(0,-1)).join(' / ')),t:esc(o.label)})}));
  h+='<h2>In '+esc(G.name)+'</h2>'+rows([list[i-1],list[i+1]].filter(function(x){return x!=null}).map(function(n){var x=REC[r.g+'.'+n];return row({h:'#/r/'+r.g+'.'+encodeURIComponent(n),t:'<span style="font-weight:560">'+esc(x.text)+'</span>',sub:esc(numName(x))})}).concat(row({h:'#/g/'+r.g,t:'All '+list.length+' from this guideline'})));
  return {title:G.name+' '+numName(r),html:h};
}
function pageGuide(g){
  var G=GUIDE[g]; if(!G) return pageLost();
  var t=TOPIC[G.topic],also=LIB.topics.filter(function(x){return x!==t&&x.g[g]});
  return {title:G.name+', '+t.title,html:'<a class="crumb" href="#/t/'+t.id+'">'+esc(t.title)+'</a><h1 class="page" tabindex="-1">'+esc(G.name)+'</h1><ul class="lib" style="margin-top:6px">'+sourceLi(g)+'</ul>'+newerHtml(t)+(also.length?'<p class="small">Also used in '+also.map(function(x){return '<a href="#/t/'+x.id+'">'+esc(x.title)+'</a>'}).join(', ')+'.</p>':'')+'<h2>Recommendations <span class="n">'+t.recs[g].length+'</span></h2><ul class="recs">'+t.recs[g].map(function(r){return recLi(g+'.'+recParts(r).n)}).join('')+'</ul>'};
}
function pageBrowse(a){
  var nd=LIB.topics.reduce(function(s,t){return s+(t.differ||[]).length},0);
  if(!a) return {title:'Browse',html:'<h1 class="page" tabindex="-1">Browse</h1><div style="margin-top:16px">'+rows(LIB.areas.map(function(x){var n=LIB.topics.filter(function(t){return t.area.indexOf(x[0])>=0});return row({h:'#/browse/'+x[0],t:esc(x[1]),sub:plural(n.length,'topic')})}))+'</div><h2>Across topics</h2>'+rows([row({h:'#/differ',t:'Where societies differ',sub:plural(nd,'comparison')}),row({h:'#/browse/all',t:'All topics, A to Z',sub:plural(LIB.topics.length,'topic')})]),tab:'browse'};
  var all=a==='all',list=LIB.topics.filter(function(t){return all||t.area.indexOf(a)>=0}).slice().sort(function(x,y){return x.title.toLowerCase()<y.title.toLowerCase()?-1:1});
  if(!list.length) return pageLost();
  return {title:all?'All topics':AREA[a],tab:'browse',html:'<a class="crumb" href="#/browse">Browse</a><h1 class="page" tabindex="-1">'+esc(all?'All topics':AREA[a])+'</h1><div style="margin-top:14px">'+rows(list.map(function(t){return row({h:hrefOf(t.id),t:esc(t.title),sub:esc(andList(socList(t)))})}))+'</div>'};
}
function pageNote(id,k){
  var t=TOPIC[id],n=NOTES.filter(function(x){return x[0]===k})[0]; if(!t||!n||!t[k]) return pageLost();
  remember(n[1],t.title);
  return {title:n[1]+', '+t.title,html:'<a class="crumb" href="#/t/'+id+'">'+esc(t.title)+'</a><h1 class="page" tabindex="-1">'+esc(n[1])+'</h1><div style="margin-top:12px">'+pts(t[k])+'</div>'+newerHtml(t)};
}
function pageDiffer(id,s){
  if(id&&s){
    var t=TOPIC[id],d=t&&(t.differ||[]).filter(function(x){return slug(x.q)===s})[0]; if(!d) return pageLost();
    remember(d.q,'Societies compared, '+t.title);
    return {title:d.q,html:'<a class="crumb" href="#/t/'+id+'">'+esc(t.title)+'</a>'+diffHtml(d)+'<div class="btns"><a class="btn alt" href="#/differ">All comparisons</a></div>',tab:'browse'};
  }
  return {title:'Where societies differ',tab:'browse',html:'<a class="crumb" href="#/browse">Browse</a><h1 class="page" tabindex="-1">Where societies differ</h1><p class="lede">Only questions that at least 2 documents answer.</p>'+LIB.topics.filter(function(t){return t.differ}).map(function(t){return '<h2><a href="#/t/'+t.id+'" style="color:inherit">'+esc(t.title)+'</a></h2>'+t.differ.map(diffHtml).join('')}).join('')};
}

/* calculators */
function pageTools(){return {title:'Calculators',tab:'tools',html:'<h1 class="page" tabindex="-1">Calculators</h1><div style="margin-top:16px">'+rows(TOOLS.map(function(x){return row({h:'#/tools/'+x.id,t:esc(x.title),sub:esc(x.use)})}))+'</div>'}}
function toolHtml(id){
  var x=TOOLS.filter(function(y){return y.id===id})[0]; if(!x) return '<p>This calculator is not in tools.js.</p>';
  var f=x.fields.map(function(q){
    var n='c-'+q.id;
    if(q.t==='num') return '<div class="f" data-f="'+q.id+'"><label for="'+n+'">'+esc(q.label)+(q.hint?' <span class="hint">'+esc(q.hint)+'</span>':'')+'</label><div class="num"><input id="'+n+'" data-id="'+q.id+'" inputmode="decimal" autocomplete="off" type="text">'+(q.unit?'<span>'+esc(q.unit)+'</span>':'')+'</div></div>';
    if(q.t==='seg') return '<fieldset class="f" data-f="'+q.id+'"><legend class="lab">'+esc(q.label)+'</legend><div class="seg">'+q.opts.map(function(o){return '<label><input type="radio" name="'+n+'" data-id="'+q.id+'" value="'+esc(o[0])+'"'+(q.def===o[0]?' checked':'')+'><span>'+esc(o[1])+'</span></label>'}).join('')+'</div></fieldset>';
    return '<fieldset class="f" data-f="'+q.id+'"><legend class="lab">'+esc(q.label)+'</legend><div class="checks">'+q.opts.map(function(o){return '<label><input type="checkbox" data-id="'+q.id+'" value="'+esc(o[0])+'"><span>'+esc(o[1])+'</span>'+(o[2]?'<span class="pt">'+plural(o[2],'point')+'</span>':'')+'</label>'}).join('')+'</div></fieldset>';
  }).join('');
  return '<h2 style="margin-top:12px">'+esc(x.title)+'</h2><p class="quiet">'+esc(x.use)+'</p><form class="calc" data-tool="'+x.id+'" onsubmit="return false">'+f+'<div class="result" role="status"></div></form><p class="small quiet" style="margin-top:16px">'+(x.ref?'Source, '+citeHtml(parseRefs(x.ref))+'. ':'')+(x.src||[]).map(function(s){return '<a href="'+esc(safeUrl(s[1]))+'" target="_blank" rel="noopener">'+esc(s[0])+'</a>'}).join(', ')+'</p>'+
   '<div class="chips" style="margin-top:12px">'+x.topics.filter(function(i){return TOPIC[i]}).map(function(i){return '<a class="chip" href="#/t/'+i+'">'+esc(TOPIC[i].title)+'</a>'}).join('')+'</div>';
}
function readTool(form){
  var v={};
  $$('[data-id]',form).forEach(function(e){var k=e.getAttribute('data-id');
    if(e.type==='radio'){if(e.checked) v[k]=e.value;else if(!(k in v)) v[k]=null}
    else if(e.type==='checkbox'){v[k]=v[k]||{};if(e.checked) v[k][e.value]=1}
    else v[k]=e.value});
  return v;
}
function runTool(form){
  var x=TOOLS.filter(function(y){return y.id===form.getAttribute('data-tool')})[0],v=readTool(form),out=$('.result',form);
  x.fields.forEach(function(q){if(q.when) $('[data-f="'+q.id+'"]',form).hidden=!q.when(v)});
  var r=x.calc(v),box=out;
  if(!r){box.className='result';box.innerHTML='';return}
  var refs=parseRefs(r.cite||''),gs=gradesOf(refs);
  box.className='dye result';
  box.innerHTML='<p class="big">'+tx(r.big)+'</p>'+r.lines.map(function(l){return '<p class="note">'+tx(l)+'</p>'}).join('')+(refs.length?'<p class="meta">'+gs.slice(0,2).map(gradeHtml).join('<br>')+(gs.length?'<br>':'')+citeHtml(refs)+'</p>':'');
  box.style.position=box.offsetHeight>window.innerHeight*.42?'static':'';
}
function pageTool(id){
  var x=TOOLS.filter(function(y){return y.id===id})[0]; if(!x) return pageLost();
  remember(x.title,x.use);
  return {title:x.title,tab:'tools',html:'<a class="crumb" href="#/tools">Calculators</a>'+toolHtml(id)};
}

/* library */
function pageLibrary(){
  var c=libraryCheck(),nn=todo().length,d=draftCount();
  return {title:'Library',tab:'library',html:'<h1 class="page" tabindex="-1">Library</h1><p class="lede">'+countText().replace(/^./,function(c){return c.toUpperCase()})+' in '+LIB.topics.length+' topics. Updated '+shortDate(LIB.date)+'.</p><div style="margin-top:16px">'+rows([
    row({h:'#/library/included',t:'Guidelines included',sub:'By society, with links and status'}),
    row({h:'#/library/todo',t:'Guidelines to add',sub:nn+' newer or missing documents'}),
    row({h:'#/update',t:'Add or replace a guideline',sub:d?plural(d,'unsaved change')+' on this device':'Paste a topic file, check it, and save'}),
    row({h:'#/review',t:'Check entries against the sources',sub:c.done.toLocaleString()+' of '+c.all.toLocaleString()+' items checked'}),
    row({h:'#/saved',t:'Saved on this device',sub:plural(pins().length,'item')}),
    row({h:'#/about',t:'About and grades'})])+'</div>'+saveBar()};
}
var SOC='all';
function pageIncluded(){
  var gs=Object.keys(GUIDE).map(function(g){return GUIDE[g]}),socs={};
  gs.forEach(function(G){G.e.soc.split('/').forEach(function(s){socs[s]=(socs[s]||0)+1})});
  var names=Object.keys(socs).sort(function(a,b){return socs[b]-socs[a]||(a<b?-1:1)});
  var nk=gs.filter(function(G){return G.e.type}).length;
  var list=gs.filter(function(G){return SOC==='all'||(SOC==='~'?!!G.e.type:G.e.soc.split('/').indexOf(SOC)>=0)}).sort(function(a,b){return b.e.year-a.e.year||(TOPIC[a.topic].title<TOPIC[b.topic].title?-1:1)});
  return {title:'Guidelines included',tab:'library',html:'<a class="crumb" href="#/library">Library</a><h1 class="page" tabindex="-1">Guidelines included</h1><div class="scroll-x" style="margin-top:12px">'+['all'].concat(nk?['~']:[],names).map(function(s){return '<button class="chip" data-do="soc" data-s="'+esc(s)+'" aria-pressed="'+(SOC===s)+'">'+(s==='all'?'All '+gs.length:s==='~'?'Not guidelines '+nk:esc(s)+' '+socs[s])+'</button>'}).join('')+'</div><div style="margin-top:10px">'+rows(list.map(function(G){return row({h:'#/g/'+G.id,t:esc(TOPIC[G.topic].title)+(G.e.note?'<span class="sub">'+esc(G.e.note)+'</span>':''),sub:esc(G.name)+(G.e.type?', '+esc(G.e.type.toLowerCase()):'')+(G.e.status?', '+(G.e.status==='older'?'older document':'partly replaced'):'')+(TOPIC[G.topic].newer?', newer document listed':'')})}))+'</div>'};
}
function todo(){
  var seen={},out=[];
  LIB.topics.forEach(function(t){(t.newer||[]).forEach(function(n){push(n,t,'newer')});(t.more||[]).forEach(function(n){push(n,t,'more')})});
  (LIB.missing||[]).forEach(function(n){push(n,null,'missing')});
  function push(n,t,k){var id=n.doi||n.title;if(seen[id]){if(t) seen[id].topics.push(t);return}seen[id]={n:n,k:k,topics:t?[t]:[]};out.push(seen[id])}
  return out;
}
var TODO='all';
function pageTodo(){
  var A=todo(),n=function(f){return A.filter(function(x){return f==='all'||(f==='x')===!!x.n.type}).length};
  var L=A.filter(function(x){return TODO==='all'||(TODO==='x')===!!x.n.type}),by=function(k){return L.filter(function(x){return x.k===k})};
  var li=function(x){return '<li><a class="h" href="'+esc(openUrl(x.n))+'" target="_blank" rel="noopener">'+esc(x.n.soc+' '+x.n.year+', '+x.n.title)+'</a>'+kindTag(x.n)+(x.n.note?'<span class="small" style="display:block">'+esc(x.n.note)+'</span>':'')+'<span class="cite block">'+esc(x.n.cite)+(x.n.pmc?', free full text':'')+(x.topics.length?'. For '+x.topics.map(function(t){return '<a href="#/t/'+t.id+'">'+esc(t.title)+'</a>'}).join(', '):'')+'</span></li>'};
  var ul=function(a){return '<ul class="lib">'+a.map(li).join('')+'</ul>'},miss=by('missing'),more=by('more'),groups=uniq(miss.map(function(x){return x.n.group})).sort(function(a,b){return a.toLowerCase()<b.toLowerCase()?-1:1});
  var h='<a class="crumb" href="#/library">Library</a><h1 class="page" tabindex="-1">Guidelines to add</h1><p class="lede">None of these are in the answers yet. Newer ones come first, since they may change an answer.</p><div class="scroll-x" role="group" aria-label="Show" style="margin-top:12px">'+[['all','All'],['g','Guidelines'],['x','Expert reviews and similar']].map(function(f){return '<button class="chip" data-do="todo-f" data-f="'+f[0]+'" aria-pressed="'+(TODO===f[0])+'">'+f[1]+' '+n(f[0])+'</button>'}).join('')+'</div><div class="secs">';
  if(by('newer').length) h+=sec('Newer than an entry here',by('newer').length,ul(by('newer')),'newer',true);
  if(miss.length) h+=sec('Topics with no entry yet',groups.length+(groups.length===1?' topic':' topics')+', '+miss.length,groups.map(function(g){return '<h3>'+esc(g)+'</h3>'+ul(miss.filter(function(x){return x.n.group===g}))}).join(''),'missing',true);
  if(more.length) h+=sec('Other documents on topics here',more.length,LIB.areas.map(function(a){var m=more.filter(function(x){return x.topics[0].area[0]===a[0]});return m.length?'<h3>'+esc(a[1])+'</h3>'+ul(m):''}).join(''),'other');
  return {title:'Guidelines to add',tab:'library',html:h+'</div><p class="small quiet" style="margin-top:14px">This list covers ACG, AGA, AASLD, ASGE, and the US Multi-Society Task Force through December 2026. European and other societies are listed only in part.</p>'};
}
function pageSaved(){
  var p=pins();
  return {title:'Saved',tab:'library',html:'<a class="crumb" href="#/library">Library</a><h1 class="page" tabindex="-1">Saved on this device</h1>'+(p.length?'<div style="margin-top:14px">'+rows(p.map(function(x){return row({h:x.h,t:esc(x.t),sub:esc(x.s||'')})}))+'</div><div class="btns"><button class="btn alt" data-do="clear-pins">Clear saved</button></div>':'<p class="lede">Nothing saved yet. Tap Save under any answer and it shows up here and on the search page.</p>')};
}
function pageAbout(){
  return {title:'About',tab:'library',html:'<a class="crumb" href="#/library">Library</a><h1 class="page" tabindex="-1">About and grades</h1><div class="stack" style="margin-top:12px"><p>This is a quick reference to published GI and hepatology guidelines. Every line is paraphrased and carries the document and the place in it that it came from. Tap the society name to open the source.</p><p>It is not affiliated with, reviewed by, or endorsed by any society. Read the source before acting on anything unusual, and use your own judgment for the patient in front of you.</p><p>Page numbers count from the first page of the PDF, not the journal page. Entries read from an online article cite a table or heading instead.</p></div><h2>How it was made</h2><div class="stack"><p>AI wrote these entries from the guideline PDFs and the articles online, and separate AI checks then compared them with the places they cite. The check catches many errors but not all of them, and it does not replace a clinician reading the source. The status line on each answer shows whether one has.</p></div><h2>Documents that are not guidelines</h2><dl class="diff"><dt>Expert review or commentary</dt><dd>AGA clinical practice updates. They give expert advice with no formal grade. They are here where no guideline covers the topic, or where they add to one.</dd><dt>Quality indicators</dt><dd>Targets for measuring a practice, not advice for 1 patient.</dd><dt>Position statement, consensus, topical review, or review article</dt><dd>Expert agreement or a summary, without the full guideline process.</dd></dl><h2>Grades</h2><dl class="diff"><dt>Strong</dt><dd>Most patients should receive it.</dd><dt>Conditional or weak</dt><dd>Reasonable for many patients. Values, cost, and circumstances matter more. Each line uses the word its society printed.</dd><dt>Evidence dots</dt><dd>'+gradeHtml('S H')+'<br>One dot is very low, 2 is low, 3 is moderate, and 4 is high.</dd><dt>Guidance statement</dt><dd>AASLD guidance documents are expert statements without a formal grade.</dd><dt>Key concept</dt><dd>ACG statements that were not put through formal grading.</dd><dt>Best practice advice</dt><dd>AGA clinical practice updates, which carry no formal grade.</dd><dt>Level or grade letters</dt><dd>Shown the way that society wrote them.</dd></dl><h2>What the status lines mean</h2><div class="stack"><p>'+'<span class="dot"></span>Not yet checked means no clinician has compared that line with the source.</p><p><span class="dot ok"></span>Checked means someone has, and the line has not changed since.</p></div>'};
}
function pageLost(){return {title:'Not found',html:'<h1 class="page" tabindex="-1">That page is not here</h1><p class="lede">The entry may have been renamed or replaced. Search for it instead.</p><div class="btns"><a class="btn" href="#/">Search</a></div>'}}

/* ---------- review against the sources ---------- */
function reviewItems(t){
  var out=[];
  each(t._tree,function(o){if(o.kind==='a'){var refs=[];o.lines.forEach(function(l){refs=refs.concat(l.refs)});out.push({key:'tap:'+o.slugs.join('/'),raw:o.raw.join('\n'),refs:refs,html:'<strong>'+esc(o.labels.join(' / '))+'</strong><br>'+o.lines.map(function(l){return esc(say(l))+(l.notes.length?' <span class="quiet">'+l.notes.map(function(n){return esc(n.text)}).join(' ')+'</span>':'')}).join('<br>'),kind:'Answer'})}});
  (t.view||[]).forEach(function(b){if(blockKind(b)!=='tool') out.push({key:'view:'+slug(blockTitle(b)),raw:JSON.stringify(b),refs:parseRefs(b.ref)||[],html:'<strong>'+esc(blockTitle(b))+'</strong> <a href="#/v/'+t.id+'/'+slug(blockTitle(b))+'">Open</a>',kind:'Table or pathway'})});
  Object.keys(t.recs).forEach(function(g){t.recs[g].forEach(function(r){var p=recParts(r);out.push({key:g+'.'+p.n,raw:p.raw,refs:[{g:g,rec:p.n}],html:esc(p.text)+'<br><span class="quiet small">'+esc(numName(p)+', '+gradeText(p.grade))+'</span>',kind:'Recommendation'})})});
  return out;
}
function localReviews(){return store.get('review',{})}
function reviewOf(id,key,raw){
  var h=hash(raw),a=(localReviews()[id]||{})[key],b=((LIB.reviews||{})[id]||{})[key];
  if(a!==undefined) return a&&a.h===h?a:null;
  return b&&b.h===h?b:null;
}
function reviewCount(t){var it=reviewItems(t),d=it.filter(function(i){return reviewOf(t.id,i.key,i.raw)}).length;return {all:it.length,done:d}}
var LC=null;
function libraryCheck(){if(!LC){LC={all:0,done:0};LIB.topics.forEach(function(t){var c=reviewCount(t);LC.all+=c.all;LC.done+=c.done})}return LC}
function setReview(id,keys,on){
  var R=localReviews(),who=store.get('who','');R[id]=R[id]||{};
  keys.forEach(function(k){R[id][k.key]=on?{h:hash(k.raw),by:who,date:today()}:null});
  store.set('review',R);LC=null;
}
function pageReview(id){
  if(!id){
    var c=libraryCheck();
    return {title:'Check entries',tab:'library',html:'<a class="crumb" href="#/library">Library</a><h1 class="page" tabindex="-1">Check entries against the sources</h1><p class="lede">Open a topic, keep the guideline beside you, and tick each line that matches. Items are in page order, so 1 pass is enough.</p><p class="small" style="margin-top:12px">'+c.done.toLocaleString()+' of '+c.all.toLocaleString()+' items checked</p><div class="meter"><i style="width:'+(100*c.done/c.all)+'%"></i></div>'+saveBar()+'<div style="margin-top:14px">'+rows(LIB.topics.slice().sort(function(a,b){return a.title.toLowerCase()<b.title.toLowerCase()?-1:1}).map(function(t){var n=reviewCount(t);return row({h:'#/review/'+t.id,t:esc(t.title),sub:n.done===n.all?'<span class="dot ok"></span>All '+n.all+' checked':n.done+' of '+n.all+' checked'})}))+'</div>'};
  }
  var t=TOPIC[id]; if(!t) return pageLost();
  var items=reviewItems(t),by={},order=[];
  items.forEach(function(it){
    var r=it.refs.filter(function(x){return GUIDE[x.g]})[0],g=r?r.g:'other',web=isWeb(g),pg=!r?0:web?String(r.rec?(REC[r.g+'.'+r.rec]||{}).page:r.w||''):parseInt(r.rec?(REC[r.g+'.'+r.rec]||{}).page:r.p,10)||0;
    if(!by[g]){by[g]=[];order.push(g)} by[g].push({it:it,p:pg});
  });
  var n=reviewCount(t),h='<a class="crumb" href="#/review">Check entries</a><h1 class="page" tabindex="-1">'+esc(t.title)+'</h1><p class="small" id="rc" style="margin-top:8px">'+n.done+' of '+n.all+' checked</p><div class="meter"><i id="rm" style="width:'+(100*n.done/n.all)+'%"></i></div><label for="who" class="small" style="font-weight:650">Your initials</label><input id="who" class="field" style="max-width:160px;display:block;margin:6px 0 4px" value="'+esc(store.get('who',''))+'" autocomplete="off" maxlength="12">'+saveBar();
  Object.keys(t.g).concat(order.indexOf('other')>=0?['other']:[]).forEach(function(g){
    if(!by[g]) return;
    h+='<h2>'+(g==='other'?'No page given':esc(GUIDE[g].name))+'</h2>'+(g==='other'?'':'<p class="cite">'+esc(GUIDE[g].e.file||'')+'</p>');
    var last=null;
    by[g].sort(function(a,b){return typeof a.p==='string'?a.p.localeCompare(b.p,'en',{numeric:true}):a.p-b.p}).forEach(function(x){
      if(x.p!==last){h+='<h3>'+(typeof x.p==='string'?esc(x.p):'Page '+x.p)+'</h3>';last=x.p}
      h+='<label class="item"><input type="checkbox" data-do="tick" data-t="'+t.id+'" data-k="'+esc(x.it.key)+'"'+(reviewOf(t.id,x.it.key,x.it.raw)?' checked':'')+'><span>'+x.it.html+(uniq(x.it.refs.map(function(r){return r.g})).length>1||x.it.refs.length>1?'<span class="cite block">'+citeHtml(x.it.refs)+'</span>':'')+'</span></label>';
    });
  });
  h+='<div class="btns"><button class="btn alt" data-do="tick-all" data-t="'+t.id+'">Mark all '+items.length+' as checked</button><a class="btn alt" href="#/update/'+t.id+'">Fix something</a></div>';
  return {title:'Check '+t.title,html:h,tab:'library'};
}

/* ---------- add or replace ---------- */
var DRAFT={},REPORT=null;
function draftCount(){return Object.keys(DRAFT).length+(Object.keys(localReviews()).length?1:0)}
function saveBar(){
  var d=Object.keys(DRAFT).length,r=Object.keys(localReviews()).reduce(function(a,k){return a+Object.keys(localReviews()[k]).length},0);
  if(!d&&!r) return '';
  return '<div class="warn"><strong>Not on the site yet.</strong> '+[d?plural(d,'changed topic'):'',r?plural(r,'review mark'):''].filter(Boolean).join(' and ')+' on this device only.<div class="btns"><button class="btn" data-do="save-lib">Save library.js</button><button class="btn alt" data-do="drop">Discard</button></div></div>';
}
function clean(t){var o={};Object.keys(t).forEach(function(k){if(k.charAt(0)!=='_') o[k]=t[k]});return o}
function loadDrafts(){
  var d=store.get('draft',{});
  Object.keys(d).forEach(function(id){
    var cur=LIB.topics.filter(function(t){return t.id===id})[0];
    if(cur&&JSON.stringify(clean(cur))===JSON.stringify(d[id])) return; /* already published */
    DRAFT[id]=d[id]; put(d[id]);
  });
  store.set('draft',DRAFT);
  var R=localReviews(),P=LIB.reviews||{},left={};
  Object.keys(R).forEach(function(id){Object.keys(R[id]).forEach(function(k){var a=R[id][k],b=(P[id]||{})[k];if((a?a.h:null)!==(b?b.h:null)){left[id]=left[id]||{};left[id][k]=a}})});
  store.set('review',left);
}
function put(t){var i=-1;LIB.topics.forEach(function(x,j){if(x.id===t.id) i=j});if(i<0) LIB.topics.push(t);else LIB.topics[i]=t}
function yaml(cb){
  if(window.jsyaml) return cb();
  var s=document.createElement('script');s.src='js-yaml.js';s.onload=function(){cb()};s.onerror=function(){toast('js-yaml.js is missing from the site folder')};document.head.appendChild(s);
}
function toYaml(t){var o=clean(t),y={};Object.keys(o).forEach(function(k){y[k]=['area','also','rel'].indexOf(k)>=0?(o[k]||[]).join(', '):o[k]});return window.jsyaml.dump(y,{lineWidth:-1})}
function listOf(v){return Array.isArray(v)?v.map(String):String(v||'').split(',').map(function(x){return x.trim()}).filter(Boolean)}
function fromYaml(s){
  s=s.replace(/^\s*```[a-z]*\s*\n/i,'').replace(/\n```\s*$/,'');
  var o=window.jsyaml.load(s,{schema:window.jsyaml.FAILSAFE_SCHEMA});
  if(!o||typeof o!=='object'||Array.isArray(o)) throw new Error('This does not look like a topic file. It should start with an id line.');
  ['area','also','rel'].forEach(function(k){o[k]=listOf(o[k])});
  ['tap','g','recs'].forEach(function(k){if(o[k]===''||o[k]==null) delete o[k]});
  Object.keys(o).forEach(function(k){if(o[k]===''||o[k]==null) delete o[k]});
  return o;
}
function checkTopic(t){
  var E=[],W=[],own={},recs={};
  function e(where,msg){E.push([where,msg])} function w(where,msg){W.push([where,msg])}
  ['id','title','lead','g','tap','recs'].forEach(function(k){if(!t[k]) e(k,'This part is missing.')});
  if(E.length) return {E:E,W:W};
  if(!/^[a-z0-9-]+$/.test(t.id)) e('id','Use lowercase letters, numbers, and hyphens only.');
  if(!t.area.length) e('area','Give at least 1 organ code.');
  t.area.forEach(function(a){if(!AREA[a]) e('area','"'+a+'" is not a code. Use '+LIB.areas.map(function(x){return x[0]}).join(', ')+'.')});
  Object.keys(t.g).forEach(function(g){
    var s=t.g[g]; own[g]=s;
    if(!/^[a-z][a-z0-9]*\d{2}[a-z]?$/.test(g)) e('g '+g,'A guideline code is letters, 2 year digits, and an optional letter, such as acg27 or aasld27b.');
    if(!s||typeof s!=='object'){e('g '+g,'Needs soc, year, title, cite, and doi.');return}
    var H=GUIDE[g]&&GUIDE[g].topic!==t.id?GUIDE[g]:null;
    if(H&&(s.doi||s.url)!==(H.e.doi||H.e.url)) e('g '+g,'This code already stands for another document, in '+TOPIC[H.topic].title+'. Pick another letter.');
    else if(H&&t.recs[g]) e('recs '+g,'These are already listed in '+TOPIC[H.topic].title+'. Cite them here with @'+g+'.number, and leave them out of recs.');
    ['soc','year','title','cite'].forEach(function(k){if(!s[k]) e('g '+g,'"'+k+'" is missing.')});
    if(!s.doi&&!s.url) e('g '+g,'Give a doi or a url so readers can open the source.');
    if(s.web&&!s.pmc&&!s.url&&!s.doi) e('g '+g,'A web source needs doi, pmc, or url, so readers can open the page it was read from.');
  });
  Object.keys(t.recs).forEach(function(g){
    if(!own[g]) e('recs '+g,'There is no guideline with this code under g.');
    if(!Array.isArray(t.recs[g])){e('recs '+g,'Should be a list.');return}
    t.recs[g].forEach(function(r){
      var p=recParts(r),at='recs '+g+'.'+p.n;
      if(typeof r!=='string'||String(r).split('|').length!==4){e(at,'Needs 4 parts divided by | (number, text, grade, page).');return}
      if(recs[g+'.'+p.n]) e(at,'This number is used twice.'); recs[g+'.'+p.n]=p;
      if(own[g]&&own[g].web){if(!p.page) e(at,'Give the table or heading it sits under.')}
      else if(!/^\d+(-\d+)?$/.test(p.page)) e(at,'The page should be a PDF page number.');
      else if(own[g]&&own[g].pages&&parseInt(p.page,10)>+own[g].pages) e(at,'Page '+p.page+' is past the end of the PDF.');
      if(p.grade.charAt(0)!=='='){var x=p.grade.split(/\s+/);if(!STRENGTH[x[0]]) e(at,'"'+x[0]+'" is not a grade code.');if(x[1]&&x[1].split('-').some(function(q){return !QUALITY[q]})) e(at,'"'+x[1]+'" is not an evidence code.')}
    });
  });
  function refs(where,r){parseRefs(r).forEach(function(x){
    if(x.url){if(!/^https:\/\//.test(x.url)) e(where,'Links must start with https.');return}
    var G=own[x.g]||(GUIDE[x.g]&&GUIDE[x.g].topic!==t.id?GUIDE[x.g].e:null);
    if(!G){e(where,'No guideline has the code "'+x.g+'".');return}
    var k=x.g+'.'+x.rec; if(x.rec&&!recs[k]&&!(REC[k]&&REC[k].topic!==t.id)) e(where,'Recommendation '+x.g+'.'+x.rec+' does not exist.');
    if(x.p&&G.web) e(where,x.g+' was read from a web page, so name a table or heading instead of page '+x.p+'.');
    if(x.p&&G.pages&&parseInt(x.p,10)>+G.pages) e(where,'Page '+x.p+' is past the end of '+x.g+'.');
  })}
  function str(where,s,need){
    if(typeof s!=='string'){e(where,'Should be a single line of text.');return}
    var any=false; s.split(' | ').forEach(function(p){var x=splitRef(p);if(x[1]){any=true;refs(where,x[1])}else if(/\s@/.test(p)) e(where,'The source after @ could not be read.')});
    if(need&&!any) e(where,'No source. End the line with @code.number or @code p5.');
    if(/[\u2013\u2014]/.test(s)) w(where,'Has a long dash.');
  }
  var titles=(t.view||[]).map(blockTitle),nLeaf=0;
  (function walk(n,path){
    if(!n||!n.q) e(path,'A question (q) is missing.');
    if(!n||!Array.isArray(n.o)||!n.o.length){e(path,'The choices (o) are missing.');return}
    n.o.forEach(function(o){
      if(typeof o==='string'){
        var i=o.indexOf(' > '),lab=i<0?o:o.slice(0,i),a=i<0?'':o.slice(i+3).trim(),at=path+' / '+lab,m=/^=(\w+)\s+(.+)$/.exec(a); nLeaf++;
        if(i<0){e(at,'Needs " > " between the choice and its answer.');return}
        if(m){if(m[1]==='t'){if(!titles.some(function(x){return x.toLowerCase().indexOf(m[2].toLowerCase())===0})) e(at,'No table is called "'+m[2]+'".')}
          else if(m[1]==='tool'){if(!TOOLS.some(function(x){return x.id===m[2]})) e(at,'No calculator is called "'+m[2]+'".')}
          else if(m[1]==='topic'){if(!TOPIC[m[2]]) e(at,'No topic has the id "'+m[2]+'".')} else e(at,'Unknown shortcut "='+m[1]+'".');return}
        str(at,a,true); if(line(a).text.length>170) w(at,'The answer is long for a phone screen.');
      }else{
        var k=Object.keys(o||{});if(k.length!==1){e(path,'Each choice needs exactly 1 label. Check the indentation near "'+k[0]+'".');return}
        var v=o[k[0]],at2=path+' / '+k[0];
        if(v&&v.a){nLeaf++;if(!Array.isArray(v.a)) e(at2,'Answers (a) should be a list.');else v.a.forEach(function(s){str(at2,s,true)})}
        else if(v&&v.o) walk(v,at2); else e(at2,'Needs either a question with choices (q, o) or answers (a).');
      }
    });
  })(t.tap,'tap');
  (t.view||[]).forEach(function(b){
    var k=blockKind(b),at='view '+blockTitle(b);
    if(k==='tool') return;
    if(b.ref) refs(at,b.ref); else if(k==='table'||k==='list') e(at,'No source. Add a ref line.');
    if(k==='table'){if(!b.c||!Array.isArray(b.r)) e(at,'Needs c (columns) and r (rows).');else{var n=b.c.split('|').length;b.r.forEach(function(r){if(String(r).split('|').length!==n) e(at,'This row does not have '+n+' columns. '+String(r).slice(0,60))})}}
    (b.i||[]).forEach(function(s){str(at,s)}); (b.arms||[]).forEach(function(a){(a.i||[]).forEach(function(s){str(at,s)})});
  });
  ['new','since','stops','miss'].forEach(function(k){(t[k]||[]).forEach(function(s){str(k,s,true)})});
  (t.alert||[]).forEach(function(s){var k=s.split(' | ')[0].trim();if(!recs[k]) e('alert',k+' is not a recommendation in this file.')});
  (t.differ||[]).forEach(function(d){if(!KIND[d.k]) e('differ '+d.q,'k should be differ, close, or agree.');(d.a||[]).forEach(function(s){var g=s.split(' | ')[0].trim();if(!/^ext\s/.test(g)&&!own[g]&&!GUIDE[g]) e('differ '+d.q,'No guideline has the code "'+g+'".');str('differ '+d.q,s.split(' | ').slice(1).join(' | '),true)})});
  t.rel.forEach(function(r){if(!TOPIC[r]) w('rel','No topic has the id "'+r+'".')});
  return {E:E,W:W,leaves:nLeaf,recs:Object.keys(recs).length};
}
function flat(t){
  var o={g:{},rec:{},tap:{},view:{}};
  Object.keys(t.g).forEach(function(g){o.g[g]=t.g[g].soc+' '+t.g[g].year});
  Object.keys(t.recs).forEach(function(g){t.recs[g].forEach(function(r){var p=recParts(r);o.rec[g+'.'+p.n]=p.text+' ('+gradeText(p.grade)+', '+(t.g[g]&&t.g[g].web?'':'p. ')+p.page+')'})});
  each(compile(t.tap),function(x){if(x.kind!=='q') o.tap[x.labels.join(' / ')]=x.kind==='a'?x.raw.map(function(s){return s.split(' | ').map(function(y){return splitRef(y)[0].replace(' > ','. ')}).join('. ')}).join('; '):x.kind+' '+x.arg});
  (t.view||[]).forEach(function(b){o.view[blockTitle(b)]=blockText2(b)});
  return o;
}
function blockText2(b){return JSON.stringify(b)}
function compare(a,b){
  var A=flat(a),B=flat(b),out=[],names={g:'Guidelines',rec:'Recommendations',tap:'Answers',view:'Tables and pathways'};
  Object.keys(names).forEach(function(k){
    var add=[],gone=[],chg=[];
    Object.keys(B[k]).forEach(function(x){if(!(x in A[k])) add.push([x,B[k][x]]);else if(A[k][x]!==B[k][x]) chg.push([x,A[k][x],B[k][x]])});
    Object.keys(A[k]).forEach(function(x){if(!(x in B[k])) gone.push([x,A[k][x]])});
    out.push({k:k,name:names[k],add:add,gone:gone,chg:chg});
  });
  return out;
}
function pageUpdate(id){
  var t=id&&TOPIC[id];
  var opts='<option value="">A new topic</option>'+LIB.topics.slice().sort(function(a,b){return a.title.toLowerCase()<b.title.toLowerCase()?-1:1}).map(function(x){return '<option value="'+x.id+'"'+(t&&x.id===t.id?' selected':'')+'>'+esc(x.title)+'</option>'}).join('');
  return {title:'Add or replace',tab:'library',html:'<a class="crumb" href="#/library">Library</a><h1 class="page" tabindex="-1">Add or replace a guideline</h1><p class="lede">Claude turns the PDF into a topic file. This page checks the file, shows it to you, and saves 1 file to upload.</p>'+saveBar()+
   '<ol class="steps" style="margin-top:14px"><li><h2>Get the topic file</h2><label for="ut" class="small" style="font-weight:650">What is the PDF for?</label><select id="ut" class="field" style="margin:6px 0 0">'+opts+'</select><p class="small quiet" style="margin-top:8px">Pick the topic if it is already here. Its current text goes into the instructions, so the older version is updated rather than lost.</p><div class="btns"><button class="btn" data-do="prompt">Copy instructions for Claude</button></div><p class="small quiet" style="margin-top:10px">Start a chat with Claude, attach the guideline PDF, paste, and send. It answers with a topic file.</p></li>'+
   '<li><h2>Paste it here</h2><label class="vh" for="uy">Topic file</label><textarea id="uy" class="code" spellcheck="false" autocapitalize="off" autocorrect="off" placeholder="id: barretts"></textarea><div class="btns"><button class="btn" data-do="check">Check it</button><label class="btn alt" style="cursor:pointer">Choose a file<input type="file" id="uf" accept=".yaml,.yml,.txt,text/plain" class="vh"></label>'+(t?'<button class="btn alt" data-do="current">Load the current text</button>':'')+'</div><div id="ur" role="status"></div></li>'+
   '<li><h2>Save and upload</h2><p class="small quiet">Save library.js, then open your repository on GitHub. Choose Add file, then Upload files, drop in library.js, and press Commit changes. The site updates in a minute or two.</p><div class="btns"><button class="btn" data-do="save-lib">Save library.js</button></div></li></ol>',after:function(){if(t) yaml(function(){})}};
}
function reportHtml(t,rep,old){
  var h='';
  if(rep.E.length) return '<h3>'+plural(rep.E.length,'problem')+' to fix</h3><p class="small quiet">Paste this list back to Claude and ask for a corrected file.</p><ul class="probs">'+rep.E.slice(0,40).map(function(x){return '<li><strong>'+esc(x[0])+'</strong><br>'+esc(x[1])+'</li>'}).join('')+'</ul><div class="btns"><button class="btn alt" data-do="copy" data-text="'+esc('The topic file has these problems. Please fix them and send the whole file again.\n'+rep.E.map(function(x){return '- '+x[0]+'. '+x[1]}).join('\n'))+'">Copy the list</button></div>';
  h+='<h3>'+esc(t.title)+' reads correctly</h3><p class="small">'+plural(rep.leaves,'answer')+', '+plural(rep.recs,'recommendation')+', '+plural(Object.keys(t.g).length,'guideline')+'. '+(old?'It replaces the entry that is here now.':'It is a new topic.')+'</p>';
  if(rep.W.length) h+='<details class="sec"><summary><span class="t">Worth a look</span><span class="n">'+rep.W.length+'</span>'+I.chev+'</summary><div class="in"><ul class="probs">'+rep.W.slice(0,40).map(function(x){return '<li><strong>'+esc(x[0])+'</strong><br>'+esc(x[1])+'</li>'}).join('')+'</ul></div></details>';
  if(old) compare(old,t).forEach(function(c){
    var n=c.add.length+c.gone.length+c.chg.length; if(!n) return;
    h+=sec(c.name,[c.add.length?c.add.length+' new':'',c.chg.length?c.chg.length+' changed':'',c.gone.length?c.gone.length+' removed':''].filter(Boolean).join(', '),'<ul class="probs">'+c.gone.map(function(x){return '<li><strong>Removed</strong> '+esc(x[0])+(c.k==='view'?'':'<br><span class="quiet">'+esc(x[1])+'</span>')+'</li>'}).concat(c.chg.map(function(x){return '<li><strong>Changed</strong> '+esc(x[0])+(c.k==='view'?'':'<br><span class="quiet">Was </span>'+esc(x[1])+'<br><span class="quiet">Now </span>'+esc(x[2]))+'</li>'})).concat(c.add.map(function(x){return '<li><strong>New</strong> '+esc(x[0])+(c.k==='view'?'':'<br>'+esc(x[1]))+'</li>'})).join('')+'</ul>');
  });
  return h+'<div class="btns"><button class="btn" data-do="keep">See it in the app</button></div>';
}
function promptText(id){
  var t=id&&TOPIC[id],P=window.GI_PROMPT||'';
  var codes=LIB.areas.map(function(a){return a[0]+' '+a[1]}).join('; ');
  var tail=t?'THIS IS AN UPDATE to the topic "'+t.id+'". Below is its current file. Work out whether the attached PDF replaces a guideline in it or adds another society.\n- If it replaces one, take the old guideline out of g, recs, and every reference, list it under older (soc, year, title, cite, doi), and fill in "new" with what changed.\n- If it adds a society, keep what is there, add the new guideline, and add differ items wherever the two answer the same question.\n- Remove the attached PDF from "newer" or "more" if it is listed there.\n- Keep the same id. Keep every entry that is still right word for word.\n\nCURRENT FILE\n'+toYaml(t):'THIS IS A NEW TOPIC. Ids already in use, which you may list under rel: '+LIB.topics.map(function(x){return x.id}).join(', ')+'.';
  return P.replace('{{AREAS}}',codes).replace('{{TOOLS}}',TOOLS.map(function(x){return x.id}).join(', '))+'\n\n'+tail;
}
function saveLibrary(){
  var L={};Object.keys(LIB).forEach(function(k){L[k]=LIB[k]});
  L.date=today(); L.topics=LIB.topics.map(clean);
  var R=JSON.parse(JSON.stringify(LIB.reviews||{})),N=localReviews();
  Object.keys(N).forEach(function(id){R[id]=R[id]||{};Object.keys(N[id]).forEach(function(k){if(N[id][k]) R[id][k]=N[id][k];else delete R[id][k]})});
  /* drop marks whose text has changed */
  LIB.topics.forEach(function(t){if(!R[t.id]) return;var live={};reviewItems(t).forEach(function(i){live[i.key]=hash(i.raw)});Object.keys(R[t.id]).forEach(function(k){if(R[t.id][k].h!==live[k]) delete R[t.id][k]});if(!Object.keys(R[t.id]).length) delete R[t.id]});
  L.reviews=R;
  var js='window.GI_LIBRARY='+JSON.stringify(L).replace(/<\//g,'<\\/')+';\n',a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));a.download='library.js';document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
  toast('library.js saved. Upload it to your repository.');
}

/* ---------- actions ---------- */
var tt; function toast(s){var e=$('.toast');if(!e){e=document.createElement('div');e.className='toast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=s;e.hidden=false;clearTimeout(tt);tt=setTimeout(function(){e.hidden=true},2600)}
function copy(s,msg){
  function old(){var x=document.createElement('textarea');x.value=s;x.style.position='fixed';x.style.opacity='0';document.body.appendChild(x);x.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}x.remove();toast(ok?msg:'Copying is blocked in this browser')}
  if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(s).then(function(){toast(msg)},old); else old();
}
document.addEventListener('click',function(ev){
  var go=ev.target.closest('[data-go]'); if(go){ev.preventDefault();location.hash=go.getAttribute('data-go');return}
  var b=ev.target.closest('[data-do]'); if(!b||b.tagName==='INPUT') return;
  var d=b.getAttribute('data-do');
  if(d==='copy') copy(b.getAttribute('data-text'),'Copied');
  else if(d==='pin'){var h=location.hash,p=pins(),on=p.some(function(x){return x.h===h});store.set('pins',on?p.filter(function(x){return x.h!==h}):[{h:h,t:b.getAttribute('data-t'),s:b.getAttribute('data-s')}].concat(p));b.setAttribute('aria-pressed',String(!on));$('span',b).textContent=on?'Save':'Saved'}
  else if(d==='share'){var u=location.href;if(navigator.share) navigator.share({title:b.getAttribute('data-t'),url:u}).catch(function(e){if(e&&e.name!=='AbortError') copy(u,'Link copied')});else copy(u,'Link copied')}
  else if(d==='filter'){FILTER=b.getAttribute('data-k');render(false);window.scrollTo(0,0)}
  else if(d==='soc'){SOC=b.getAttribute('data-s');render(false)}
  else if(d==='todo-f'){TODO=b.getAttribute('data-f');render(false)}
  else if(d==='recs-g'){var g=b.getAttribute('data-g'),wrap=b.closest('.in');$$('[data-do="recs-g"]',wrap).forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});$$('ul.recs',wrap).forEach(function(x){x.hidden=g!=='all'&&x.getAttribute('data-g')!==g})}
  else if(d==='clear-pins'){store.set('pins',[]);render(false)}
  else if(d==='theme') cycleTheme();
  else if(d==='clear'){box.value='';box.focus();$('.clear').hidden=true;if(/^#\/s\//.test(location.hash)){swap('#/');render(false);box.focus()}}
  else if(d==='back'){if(depth>0) history.back();else location.hash='#/'}
  else if(d==='prompt') yaml(function(){copy(promptText($('#ut').value),'Copied. Paste it to Claude with the PDF.')});
  else if(d==='current') yaml(function(){$('#uy').value=toYaml(TOPIC[$('#ut').value]);toast('Loaded')});
  else if(d==='check') yaml(function(){
    var out=$('#ur');REPORT=null;
    try{var t=fromYaml($('#uy').value),rep=checkTopic(t),old=TOPIC[t.id]&&clean(TOPIC[t.id]);if(!rep.E.length) REPORT=t;out.innerHTML=reportHtml(t,rep,old)}
    catch(err){out.innerHTML='<h3>This file cannot be read</h3><p class="small">'+esc(String(err.message||err).slice(0,400))+'</p>'}
    out.scrollIntoView({block:'start',behavior:'smooth'});
  });
  else if(d==='keep'&&REPORT){var id=REPORT.id;DRAFT[id]=REPORT;store.set('draft',DRAFT);put(REPORT);REPORT=null;LC=null;readLibrary();buildIndex();location.hash='#/t/'+id}
  else if(d==='save-lib') saveLibrary();
  else if(d==='drop'){if(b.getAttribute('data-sure')){store.del('draft');store.del('review');location.reload()}else{b.setAttribute('data-sure','1');b.textContent='Tap again to discard'}}
  else if(d==='tick-all'){var T=TOPIC[b.getAttribute('data-t')];setReview(T.id,reviewItems(T),true);render(false);toast('All marked as checked')}
});
document.addEventListener('change',function(ev){
  var e=ev.target;
  if(e.getAttribute('data-do')==='tick'){
    var t=TOPIC[e.getAttribute('data-t')],k=e.getAttribute('data-k'),it=reviewItems(t).filter(function(i){return i.key===k});
    setReview(t.id,it,e.checked);var n=reviewCount(t);$('#rc').textContent=n.done+' of '+n.all+' checked';$('#rm').style.width=100*n.done/n.all+'%';
  }
  if(e.id==='who') store.set('who',e.value.trim());
  if(e.id==='ut'&&e.value!==(/^#\/update\/(.+)$/.exec(location.hash)||[])[1]) swap('#/update'+(e.value?'/'+e.value:'')),render(false);
  if(e.id==='uf'&&e.files[0]){var f=new FileReader();f.onload=function(){$('#uy').value=f.result;toast('File loaded')};f.readAsText(e.files[0])}
  if(e.closest&&e.closest('form.calc')) runTool(e.closest('form.calc'));
});
document.addEventListener('input',function(ev){
  var e=ev.target;
  if(e===box) return typed();
  if(e.closest&&e.closest('form.calc')) return runTool(e.closest('form.calc'));
  if(e.getAttribute('data-do')==='recs-f'){var w=norm(e.value).split(' ').filter(Boolean);$$('ul.recs li',e.closest('.in')).forEach(function(li){var s=norm(li.textContent);li.hidden=!w.every(function(x){return s.indexOf(x)>=0})})}
});

/* theme */
function applyTheme(v){var r=document.documentElement;if(v==='auto') r.removeAttribute('data-theme');else r.setAttribute('data-theme',v)}
function cycleTheme(){
  var dark=document.documentElement.getAttribute('data-theme')==='dark'||(!document.documentElement.getAttribute('data-theme')&&window.matchMedia('(prefers-color-scheme:dark)').matches);
  var v=dark?'light':'dark';store.set('theme',v);applyTheme(v);toast(v==='dark'?'Dark':'Light');
}

/* ---------- routing ---------- */
var depth=0,keyN=0,scrolls={},opened={},curKey=null,lastHash='',typing;
if('scrollRestoration' in history) history.scrollRestoration='manual';
function parts(){return location.hash.replace(/^#\/?/,'').split('/').map(function(x){try{return decodeURIComponent(x)}catch(e){return x}})}
function pick(){
  var p=parts(),a=p[0];
  if(!a) return pageHome();
  if(a==='s') return pageSearch(p.slice(1).join('/'));
  if(a==='t') return pageTopic(p[1],p.slice(2).filter(Boolean));
  if(a==='v') return pageBlock(p[1],p[2]);
  if(a==='n') return pageNote(p[1],p[2]);
  if(a==='r') return pageRec(p.slice(1).join('/'));
  if(a==='g') return pageGuide(p[1]);
  if(a==='browse') return pageBrowse(p[1]);
  if(a==='differ') return pageDiffer(p[1],p[2]);
  if(a==='tools') return p[1]?pageTool(p[1]):pageTools();
  if(a==='library') return p[1]==='included'?pageIncluded():p[1]==='todo'?pageTodo():pageLibrary();
  if(a==='saved') return pageSaved();
  if(a==='review') return pageReview(p[1]);
  if(a==='update') return pageUpdate(p[1]);
  if(a==='about') return pageAbout();
  return pageLost();
}
function render(focus){
  var P=pick(),searching=/^#\/s\//.test(location.hash);
  box.placeholder=P.home?'Try varices or SBP':'Search';
  document.title=P.title==='GI Guidelines'?P.title:P.title+' | GI Guidelines';
  document.body.className=(P.home?'home':'')+(P.topic?' topic':'');
  main.innerHTML=(Object.keys(DRAFT).length&&!P.home&&parts()[0]==='t'&&DRAFT[parts()[1]]?'<p class="preview" style="margin:-18px -16px 14px">Preview on this device only. <a href="#/update">Save library.js</a> to publish it.</p>':'')+P.html;
  $$('form.calc',main).forEach(runTool);
  var tab=P.home||searching?'search':P.tab||'';
  $$('.tabs a,.links a').forEach(function(a){if(a.getAttribute('data-tab')===tab) a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(!searching&&document.activeElement!==box){box.value='';$('.clear').hidden=true}
  if(searching&&document.activeElement!==box){box.value=parts().slice(1).join('/');$('.clear').hidden=!box.value}
  if(P.after) P.after();
  if(focus){var h=$('h1[tabindex]',main)||main;h.focus({preventScroll:true})}
}
function typed(){
  $('.clear').hidden=!box.value; clearTimeout(typing);
  typing=setTimeout(function(){
    var q=box.value.trim(),on=/^#\/s\//.test(location.hash);
    if(q.length<2){if(on&&!q){history.back()}return}
    var h='#/s/'+encodeURIComponent(q);
    if(on) swap(h);
    else{leave();FILTER='all';history.pushState({k:++keyN},'',h);curKey=keyN;lastHash=location.hash;depth++}
    render(false);window.scrollTo(0,0);
  },70);
}
function leave(){if(curKey!=null){scrolls[curKey]=window.scrollY;opened[curKey]=$$('details[open][id]',main).map(function(d){return d.id})}}
function onNav(){
  /* back, forward, and link taps. Some browsers send popstate, some hashchange, most send both */
  var s=history.state,known=s&&s.k!=null;
  if(location.hash===lastHash&&known&&s.k===curKey) return;
  leave(); lastHash=location.hash;
  if(document.activeElement===box) box.blur();
  if(known){
    if(s.k<curKey) depth=Math.max(0,depth-1);else depth++;
    curKey=s.k;render(true);
    (opened[s.k]||[]).forEach(function(i){var d=document.getElementById(i);if(d) d.open=true});
    window.scrollTo(0,scrolls[s.k]||0);
  }else{curKey=++keyN;history.replaceState({k:curKey},'');depth++;render(true);window.scrollTo(0,0)}
}
function swap(h){try{history.replaceState(history.state,'',h)}catch(e){}lastHash=location.hash}
window.addEventListener('popstate',onNav);
window.addEventListener('hashchange',onNav);
box.form.addEventListener('submit',function(e){e.preventDefault();box.blur()});

/* ---------- start ---------- */
if(store.get('theme','auto')!=='auto') applyTheme(store.get('theme','auto'));
if(!LIB){main.innerHTML='<h1 class="page">library.js did not load</h1><p class="lede">Check that library.js is in the same folder as index.html.</p>';return}
LIB.reviews=LIB.reviews||{};
readLibrary();loadDrafts();readLibrary();buildIndex();
keyN=(history.state&&history.state.k)||0;curKey=keyN;history.replaceState({k:keyN},'');lastHash=location.hash;
render(false);
if(document.body.classList.contains('home')&&window.matchMedia('(min-width:1000px)').matches) box.focus();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)) window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
window.GI={search:search,resolve:resolve,checkTopic:checkTopic,readLibrary:readLibrary,parseRefs:parseRefs,splitRef:splitRef,compile:compile,each:each,lib:function(){return LIB},topic:function(i){return TOPIC[i]},rec:function(k){return REC[k]},guide:function(g){return GUIDE[g]},promptText:promptText,clean:clean,toYaml:toYaml,fromYaml:fromYaml,yaml:yaml,compare:compare,hrefOf:hrefOf,reviewItems:reviewItems};
})();
