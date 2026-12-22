/* Calculators. Each one is a list of fields and a calc() that returns
   {big, lines, cite, table} or null while something is missing.
   cite uses the same reference codes as the topic files. */
(function(root){
'use strict';
var YN=[['0','No'],['1','Yes']], SEX=[['m','Male'],['f','Female']];
function n(x){ if(x===''||x==null) return null; var v=parseFloat(String(x).replace(',','.')); return isFinite(v)?v:null }
function all(v,ids){ return ids.every(function(i){return n(v[i])!=null}) }
function r1(x){ return (Math.round(x*10)/10).toString() }
function r2(x){ return (Math.round(x*100)/100).toFixed(2) }
function band(x,cuts){ for(var i=0;i<cuts.length;i++) if(x<cuts[i][0]) return cuts[i][1]; return cuts[cuts.length-1][1] }

var T=[

{id:'gbs',title:'Glasgow-Blatchford score',use:'Upper GI bleeding, admit or discharge',also:'GBS Blatchford UGIB melena hematemesis triage outpatient',topics:['gib-upper'],ref:'acg21g p3 Table 2',
 fields:[
  {id:'bun',t:'num',label:'BUN',unit:'mg/dL'},
  {id:'hgb',t:'num',label:'Hemoglobin',unit:'g/dL'},
  {id:'sex',t:'seg',label:'Sex',opts:SEX},
  {id:'sbp',t:'num',label:'Systolic pressure',unit:'mm Hg'},
  {id:'hr',t:'num',label:'Heart rate',unit:'a minute'},
  {id:'c',t:'checks',label:'Any of these',opts:[['mel','Melena',1],['syn','Syncope',2],['liv','Liver disease',2],['chf','Cardiac failure',2]]}],
 calc:function(v){
  if(!all(v,['bun','hgb','sbp','hr'])||!v.sex) return null;
  var p=[], b=n(v.bun), h=n(v.hgb), s=n(v.sbp), c=v.c||{};
  p.push(['BUN',band(b,[[18.2,0],[22.4,2],[28,3],[70,4],[1e9,6]])]);
  p.push(['Hemoglobin',v.sex==='m'?band(h,[[10,6],[12,3],[13,1],[1e9,0]]):band(h,[[10,6],[12,1],[1e9,0]])]);
  p.push(['Systolic pressure',band(s,[[90,3],[100,2],[110,1],[1e9,0]])]);
  p.push(['Heart rate',n(v.hr)>=100?1:0]);
  if(c.mel)p.push(['Melena',1]); if(c.syn)p.push(['Syncope',2]); if(c.liv)p.push(['Liver disease',2]); if(c.chf)p.push(['Cardiac failure',2]);
  var t=p.reduce(function(a,x){return a+x[1]},0);
  return {value:t,big:'Score '+t,lines:[t<=1?'Very low risk. Discharge with outpatient follow-up is suggested.':'Above the very low risk range of 0-1.'],cite:'acg21g.1',points:p};
 }},

{id:'oakland',title:'Oakland score',use:'Lower GI bleeding, admit or discharge',also:'LGIB hematochezia triage outpatient diverticular',topics:['gib-lower'],ref:'acg23l p5 Table 3',
 fields:[
  {id:'age',t:'num',label:'Age',unit:'years'},
  {id:'sex',t:'seg',label:'Sex',opts:SEX},
  {id:'prev',t:'seg',label:'Admitted before with lower GI bleeding',opts:YN},
  {id:'dre',t:'seg',label:'Blood on rectal exam',opts:YN},
  {id:'hr',t:'num',label:'Heart rate',unit:'a minute'},
  {id:'sbp',t:'num',label:'Systolic pressure',unit:'mm Hg'},
  {id:'hgb',t:'num',label:'Hemoglobin',unit:'g/dL'}],
 calc:function(v){
  if(!all(v,['age','hr','sbp','hgb'])||!v.sex||v.prev==null||v.dre==null) return null;
  var p=[['Age',band(n(v.age),[[40,0],[70,1],[1e9,2]])],['Sex',v.sex==='m'?1:0],['Prior admission',+v.prev],['Blood on rectal exam',+v.dre],
   ['Heart rate',band(n(v.hr),[[70,0],[90,1],[110,2],[1e9,3]])],
   ['Systolic pressure',band(n(v.sbp),[[90,5],[120,4],[130,3],[160,2],[1e9,0]])],
   ['Hemoglobin',band(n(v.hgb),[[7,22],[9,17],[11,13],[13,8],[16,4],[1e9,0]])]];
  var t=p.reduce(function(a,x){return a+x[1]},0);
  return {value:t,big:'Score '+t,lines:[t<=8?'8 or lower. A candidate for early discharge and outpatient evaluation.':'Above the cutoff of 8 for early discharge.'],cite:'acg23l.1',points:p};
 }},

{id:'fib4',title:'FIB-4',use:'Is there advanced fibrosis?',also:'fibrosis MASLD NAFLD cirrhosis staging noninvasive',topics:['masld','fibrosis-testing'],ref:'aasld25i p39 Figure 2',
 fields:[
  {id:'dz',t:'seg',label:'Liver disease',opts:[['m','MASLD'],['o','Any other']]},
  {id:'age',t:'num',label:'Age',unit:'years'},
  {id:'ast',t:'num',label:'AST',unit:'U/L'},
  {id:'alt',t:'num',label:'ALT',unit:'U/L'},
  {id:'plt',t:'num',label:'Platelets',unit:'x 10^9/L'}],
 calc:function(v){
  if(!all(v,['age','ast','alt','plt'])||!v.dz) return null;
  var a=n(v.age); if(n(v.alt)<=0||n(v.plt)<=0) return null;
  var f=a*n(v.ast)/(n(v.plt)*Math.sqrt(n(v.alt)));
  var old=v.dz==='m'&&a>65, lo=v.dz==='m'?(old?2:1.3):1.45, hi=v.dz==='m'?2.67:3.25, L=[];
  if(f<lo) L.push('Under '+lo+'. Low risk of advanced fibrosis.');
  else if(f<=hi) L.push('Between '+lo+' and '+hi+'. Uncertain, so go to elastography or another second test.');
  else L.push('Over '+hi+'. Advanced fibrosis is likely.');
  if(old) L.push('Over age 65 the lower cutoff is 2.0 instead of 1.3.');
  if(a<35) L.push('Less accurate under age 35.');
  if(v.dz==='o') L.push('Not for hepatitis B or C after treatment. Evidence is insufficient in alcohol-associated or cholestatic disease.');
  L.push('Do not use it during acute illness.');
  if(n(v.plt)>1500) L.push('Check the units. Enter 180 for a count of 180,000.');
  return {value:f,big:r2(f),lines:L,cite:v.dz==='m'?'aasld25i p39 Figure 2; aasld23n p12':'aasld25i p39 Figure 2; aasld25l.3; aasld23n p12'};
 }},

{id:'maddrey',title:'Maddrey discriminant function',use:'Severe alcohol-associated hepatitis',also:'MDF discriminant alcoholic hepatitis prednisolone steroids',topics:['alcohol-liver'],ref:'aasld19 p12',src:[['Maddrey equation','https://biomarkerres.biomedcentral.com/articles/10.1186/s40364-015-0046-z/tables/1']],
 fields:[
  {id:'pt',t:'num',label:'Prothrombin time',unit:'seconds'},
  {id:'ctl',t:'num',label:'Control prothrombin time',hint:'Your laboratory\'s own control, often about 12',unit:'seconds'},
  {id:'bili',t:'num',label:'Total bilirubin',unit:'mg/dL'}],
 calc:function(v){
  if(!all(v,['pt','ctl','bili'])) return null;
  var m=4.6*(n(v.pt)-n(v.ctl))+n(v.bili);
  return {value:m,big:r1(m),lines:[m>=32?'32 or higher. Severe. Consider prednisolone 40 mg daily if there is no contraindication.':'Under 32. Below the threshold for corticosteroids.'],cite:'aasld19.H3,H5'};
 }},

{id:'lille',title:'Lille score',use:'Day 7 of prednisolone, continue or stop',also:'alcoholic hepatitis steroids response nonresponder day 7',topics:['alcohol-liver'],ref:'aasld19 p12',src:[['Lille equation and units','https://globalrph.com/medcalcs/lille-model-scoring-in-severe-alcoholic-hepatitis/']],
 fields:[
  {id:'age',t:'num',label:'Age',unit:'years'},
  {id:'alb',t:'num',label:'Albumin, day 0',unit:'g/dL'},
  {id:'b0',t:'num',label:'Total bilirubin, day 0',unit:'mg/dL'},
  {id:'b7',t:'num',label:'Total bilirubin, day 7',unit:'mg/dL'},
  {id:'cr',t:'seg',label:'Creatinine over 1.3 mg/dL on day 0',opts:YN},
  {id:'pt',t:'num',label:'Prothrombin time, day 0',unit:'seconds'}],
 calc:function(v){
  if(!all(v,['age','alb','b0','b7','pt'])||v.cr==null) return null;
  var U=17.104, R=3.19-0.101*n(v.age)+0.147*n(v.alb)*10+0.0165*(n(v.b0)-n(v.b7))*U-0.206*(+v.cr)-0.0065*n(v.b0)*U-0.0096*n(v.pt);
  var s=Math.exp(-R)/(1+Math.exp(-R));
  return {value:s,big:r2(s),lines:[s>=0.45?'0.45 or higher. Nonresponse. Stop prednisolone, and consider transplant or palliative care referral.':'Under 0.45. Response. Continue prednisolone to 28 days in total.'],cite:'aasld19.H7; aasld19 p14 Figure 3'};
 }},

{id:'rvalue',title:'R value',use:'Pattern of drug-induced liver injury',also:'DILI hepatocellular cholestatic mixed ALT ALP ratio',topics:['dili'],ref:'aasld23d.15',
 fields:[
  {id:'alt',t:'num',label:'ALT',unit:'U/L'},
  {id:'altu',t:'num',label:'ALT upper limit',unit:'U/L'},
  {id:'alp',t:'num',label:'Alkaline phosphatase',unit:'U/L'},
  {id:'alpu',t:'num',label:'Alkaline phosphatase upper limit',unit:'U/L'}],
 calc:function(v){
  if(!all(v,['alt','altu','alp','alpu'])||n(v.altu)<=0||n(v.alpu)<=0||n(v.alp)<=0) return null;
  var r=(n(v.alt)/n(v.altu))/(n(v.alp)/n(v.alpu));
  return {value:r,big:r1(r),lines:[r>=5?'5 or higher. Hepatocellular pattern.':r>2?'Between 2 and 5. Mixed pattern.':'2 or lower. Cholestatic pattern.','Use the first labs at presentation.'],cite:'aasld23d.15'};
 }},

{id:'polyp-interval',title:'Next colonoscopy after polyps',use:'Surveillance interval from today\'s findings',also:'adenoma sessile serrated hyperplastic interval repeat colonoscopy surveillance polypectomy USMSTF',topics:['polyp-surveillance'],ref:'mstf20s p6 Table 4',
 fields:[
  {id:'prep',t:'seg',label:'Prep adequate and exam complete',opts:[['1','Yes'],['0','No']]},
  {id:'ta',t:'seg',label:'Tubular adenomas under 10 mm',opts:[['0','0'],['1','1-2'],['3','3-4'],['5','5-10'],['11','Over 10']],def:'0'},
  {id:'ss',t:'seg',label:'Sessile serrated polyps under 10 mm',opts:[['0','0'],['1','1-2'],['3','3-4'],['5','5-10']],def:'0'},
  {id:'c',t:'checks',label:'Any of these',opts:[['pm','Adenoma or serrated polyp of 20 mm or larger, removed piecemeal'],['a10','Adenoma of 10 mm or larger'],['vil','Villous or tubulovillous histology'],['hgd','High-grade dysplasia'],['s10','Sessile serrated polyp of 10 mm or larger'],['sd','Sessile serrated polyp with dysplasia'],['tsa','Traditional serrated adenoma'],['h10','Hyperplastic polyp of 10 mm or larger'],['hs','Only hyperplastic polyps under 10 mm, 20 or fewer']]}],
 calc:function(v){
  if(v.prep==null) return null;
  if(v.prep==='0') return {value:'prep',big:'Repeat within 12 months',lines:['Intervals only apply after an adequate, complete exam. Repeat within about 3 months if the exam followed an abnormal noncolonoscopic screening test.'],cite:'mstf25b.24'};
  var c=v.c||{}, R=[]; /* [shortest months, label, why, ref] */
  if(c.pm) R.push([6,'6 months','Piecemeal resection of 20 mm or larger. Then 1 year, then 3 years.','mstf20s.A9,S10']);
  if(v.ta==='11') R.push([12,'1 year','More than 10 adenomas. Consider genetic testing.','mstf20s.A8']);
  if(c.a10) R.push([36,'3 years','Adenoma of 10 mm or larger.','mstf20s.A5']);
  if(c.vil) R.push([36,'3 years','Villous features.','mstf20s.A6']);
  if(c.hgd) R.push([36,'3 years','High-grade dysplasia.','mstf20s.A7']);
  if(v.ta==='5') R.push([36,'3 years','5-10 small adenomas.','mstf20s.A4']);
  if(c.s10) R.push([36,'3 years','Sessile serrated polyp of 10 mm or larger.','mstf20s.S6']);
  if(c.sd) R.push([36,'3 years','Sessile serrated polyp with dysplasia.','mstf20s.S7']);
  if(v.ss==='5') R.push([36,'3 years','5-10 small sessile serrated polyps.','mstf20s.S5']);
  if(c.tsa) R.push([36,'3 years','Traditional serrated adenoma.','mstf20s.S9']);
  if(v.ta==='3') R.push([37,'3-5 years','3-4 small adenomas.','mstf20s.A3']);
  if(v.ss==='3') R.push([37,'3-5 years','3-4 small sessile serrated polyps.','mstf20s.S4']);
  if(c.h10) R.push([37,'3-5 years','Hyperplastic polyp of 10 mm or larger.','mstf20s.S8']);
  if(v.ss==='1') R.push([60,'5-10 years','1-2 small sessile serrated polyps.','mstf20s.S3']);
  if(v.ta==='1') R.push([84,'7-10 years','1-2 small adenomas.','mstf20s.A2']);
  if(!R.length) R.push(c.hs?[120,'10 years','Small hyperplastic polyps only.','mstf20s.S1,S2']:[120,'10 years','Normal colonoscopy.','mstf20s.A1']);
  R.sort(function(a,b){return a[0]-b[0]});
  var top=R[0], same=R.filter(function(x){return x[1]===top[1]});
  return {value:top[1],big:top[1],lines:same.map(function(x){return x[2]}).concat(['When findings differ, this shows the shortest interval. Not for hereditary syndromes, serrated polyposis, inflammatory bowel disease, or prior colorectal cancer. With a family history, use the shorter of the two intervals.']),cite:same.map(function(x){return x[3]}).join('; ')};
 }},

{id:'hpylori',title:'H. pylori regimen picker',use:'First-line or salvage treatment',also:'Helicobacter bismuth quadruple rifabutin vonoprazan levofloxacin clarithromycin penicillin allergy salvage eradication',topics:['h-pylori'],ref:'acg24 p8 Table 5',
 fields:[
  {id:'rx',t:'seg',label:'Treated before?',opts:[['0','No, first treatment'],['1','Yes, still positive']]},
  {id:'pcn',t:'seg',label:'True penicillin allergy',opts:YN},
  {id:'had',t:'checks',label:'Already used',when:function(v){return v.rx==='1'},opts:[['bqt','Optimized bismuth quadruple'],['rif','Rifabutin triple']]},
  {id:'sus',t:'checks',label:'Susceptibility proven',opts:[['cla','Clarithromycin sensitive'],['lev','Levofloxacin sensitive']]}],
 calc:function(v){
  if(v.rx==null||v.pcn==null) return null;
  var h=v.had||{}, s=v.sus||{}, pcn=v.pcn==='1', L=[],
   BQT='PPI twice daily, bismuth subcitrate 120-300 mg or subsalicylate 300 mg four times daily, tetracycline 500 mg four times daily, and metronidazole 500 mg three or four times daily.';
  if(v.rx==='0'){
   L.push(BQT);
   if(pcn) L.push('The only suitable first-line regimen in true penicillin allergy. If it cannot be used, refer to an allergist to confirm the allergy and consider desensitization.');
   else { L.push('Alternatives are rifabutin triple (4 Talicia capsules three times daily) or vonoprazan 20 mg twice daily with amoxicillin 1000 mg three times daily.');
    if(s.cla) L.push('With proven clarithromycin sensitivity, vonoprazan 20 mg, clarithromycin 500 mg, and amoxicillin 1000 mg, all twice daily, is another option.'); }
   return {value:'bqt',big:'Optimized bismuth quadruple, 14 days',lines:L.concat(['Test for cure at least 4 weeks after therapy.']),cite:pcn?'acg24.1,KC4; acg24 p8':'acg24.1,2,3,KC4; acg24 p8 Table 5'};
  }
  if(!h.bqt){
   L.push(BQT,'For persistent infection, use bismuth 300 mg four times daily and metronidazole 1.5-2 g a day in divided doses.');
   if(pcn) L.push('The only suitable salvage regimen in true penicillin allergy.');
   return {value:'bqt',big:'Optimized bismuth quadruple, 14 days',lines:L.concat(['Test for cure at least 4 weeks after therapy.']),cite:'acg24.6,7,9,KC4; acg24 p13'};
  }
  if(!pcn&&!h.rif) return {value:'rif',big:'Rifabutin triple, 14 days',lines:['PPI twice daily, amoxicillin 1000 mg two or three times daily, and rifabutin 150 mg twice daily or 300 mg once daily.','Test for cure at least 4 weeks after therapy.'],cite:'acg24.8,KC4; acg24 p14 Table 6'};
  if(s.lev) return {value:'lev',big:'Levofloxacin triple, 14 days',lines:[pcn?'PPI twice daily, levofloxacin 500 mg daily, and metronidazole 500 mg twice daily in place of amoxicillin.':'PPI twice daily, levofloxacin 500 mg daily, and amoxicillin 1000 mg twice daily.','Only for a proven levofloxacin-sensitive strain. Boxed warning for tendon rupture.','Test for cure at least 4 weeks after therapy.'],cite:'acg24.10,KC4; acg24 p14 Table 6'};
  if(s.cla&&!pcn) return {value:'cla',big:'Clarithromycin triple, 14 days',lines:['With a PPI or vonoprazan, for a proven clarithromycin-sensitive strain.','Test for cure at least 4 weeks after therapy.'],cite:'acg24.KC5,KC4'};
  return {value:'ast',big:'Send susceptibility testing',lines:[pcn?'Rifabutin triple contains amoxicillin. Refer to an allergist to confirm the allergy and consider desensitization.':'Levofloxacin or clarithromycin regimens are only for strains proven sensitive.'],cite:pcn?'acg24.KC6; acg24 p13':'acg24.KC6,KC3'};
 }},

{id:'colon-ischemia',title:'Colon ischemia severity',use:'Count risk factors, then treat',also:'ischemic colitis mild moderate severe antibiotics surgery',topics:['colon-ischemia'],ref:'acg15c p14 Table 6',
 fields:[
  {id:'x',t:'checks',label:'Any of these makes it severe',opts:[['per','Peritoneal signs'],['pne','Pneumatosis or portal venous gas'],['gan','Gangrene at colonoscopy'],['pan','Pancolonic disease'],['irc','Isolated right colon disease']]},
  {id:'r',t:'checks',label:'Risk factors',opts:[['m','Male sex'],['bp','Systolic pressure under 90 mm Hg'],['hr','Heart rate over 100'],['ap','Abdominal pain without rectal bleeding'],['bun','BUN over 20 mg/dL'],['hb','Hemoglobin under 12 g/dL'],['ldh','LDH over 350 U/L'],['na','Sodium under 136 mEq/L'],['wbc','WBC over 15 x 10^9/L'],['ul','Colonic mucosal ulceration at colonoscopy']]}],
 calc:function(v){
  var x=v.x||{}, r=v.r||{}, k=Object.keys(r).filter(function(i){return r[i]}).length, sv=Object.keys(x).some(function(i){return x[i]});
  var cite='acg15c p14 Table 6';
  if(sv||k>3) return {value:'severe',big:'Severe',lines:[(sv?'A severe feature is present':k+' risk factors')+'. Emergent surgical consultation, ICU, volume correction, and broad-spectrum antibiotics.'].concat(x.irc?['Isolated right colon disease can be a sign of acute mesenteric ischemia. Get multiphasic CT angiography.']:[]),cite:cite+(x.irc?'; acg15c.I3':'')};
  if(k>0) return {value:'moderate',big:'Moderate',lines:[k+(k===1?' risk factor':' risk factors')+'. Correct volume and cardiovascular problems, give broad-spectrum antibiotics, and ask for a surgical consultation.'],cite:cite};
  return {value:'mild',big:'Mild',lines:['No risk factors checked. Observation and supportive care.'],cite:cite};
 }},

{id:'child-pugh',title:'Child-Pugh class',use:'Severity of cirrhosis',also:'CTP Child Turcotte Pugh cirrhosis class A B C',topics:['portal-hypertension','decompensated-cirrhosis','hcc'],src:[['Child-Turcotte-Pugh table, MSD Manual','https://www.msdmanuals.com/professional/multimedia/table/child-turcotte-pugh-scoring-system']],
 fields:[
  {id:'bili',t:'seg',label:'Bilirubin, mg/dL',opts:[['1','Under 2'],['2','2-3'],['3','Over 3']]},
  {id:'alb',t:'seg',label:'Albumin, g/dL',opts:[['1','Over 3.5'],['2','2.8-3.5'],['3','Under 2.8']]},
  {id:'inr',t:'seg',label:'INR',opts:[['1','Under 1.7'],['2','1.7-2.3'],['3','Over 2.3']]},
  {id:'asc',t:'seg',label:'Ascites',opts:[['1','None'],['2','Mild, or controlled by diuretics'],['3','Moderate or worse despite diuretics']]},
  {id:'enc',t:'seg',label:'Encephalopathy',opts:[['1','None'],['2','Grade 1-2'],['3','Grade 3-4']]}],
 calc:function(v){
  if(['bili','alb','inr','asc','enc'].some(function(i){return v[i]==null})) return null;
  var t=['bili','alb','inr','asc','enc'].reduce(function(a,i){return a+ +v[i]},0);
  return {value:t,big:'Class '+(t<7?'A':t<10?'B':'C')+', '+t+' points',lines:['A is 5-6, B is 7-9, and C is 10-15.']};
 }},

{id:'meld',title:'MELD 3.0',use:'Transplant referral and short-term risk',also:'MELD-Na sodium transplant listing model end-stage liver disease',topics:['transplant-evaluation','decompensated-cirrhosis'],src:[['MELD 3.0 formula, University of Washington','https://www.hepatitisc.uw.edu/page/clinical-calculators/meld'],['OPTN calculator guide','https://optn.transplant.hrsa.gov/media/qmsdjqst/meld-peld-calculator-user-guide.pdf']],
 fields:[
  {id:'sex',t:'seg',label:'Sex',opts:SEX},
  {id:'bili',t:'num',label:'Total bilirubin',unit:'mg/dL'},
  {id:'inr',t:'num',label:'INR',unit:''},
  {id:'cr',t:'num',label:'Creatinine',unit:'mg/dL'},
  {id:'hd',t:'seg',label:'Dialysis twice in the past week, or 24 hours of continuous dialysis',opts:YN,def:'0'},
  {id:'na',t:'num',label:'Sodium',unit:'mEq/L'},
  {id:'alb',t:'num',label:'Albumin',unit:'g/dL'}],
 calc:function(v){
  if(!all(v,['bili','inr','cr','na','alb'])||!v.sex) return null;
  var ln=Math.log, cl=function(x,a,b){return Math.min(b,Math.max(a,x))}, b=Math.max(1,n(v.bili)), i=Math.max(1,n(v.inr)), hd=v.hd==='1', c=hd?3:cl(n(v.cr),1,3), na=cl(n(v.na),125,137), a=cl(n(v.alb),1.5,3.5);
  var m=1.33*(v.sex==='f'?1:0)+4.56*ln(b)+0.82*(137-na)-0.24*(137-na)*ln(b)+9.09*ln(i)+11.14*ln(c)+1.85*(3.5-a)-1.83*(3.5-a)*ln(c)+6;
  m=cl(Math.round(m),6,40);
  var o=10*(0.957*ln(hd?4:cl(n(v.cr),1,4))+0.378*ln(b)+1.12*ln(i))+6.43; o=cl(Math.round(o),6,40);
  return {value:m,big:'MELD 3.0 is '+m,lines:['The original MELD is '+o+'. Many guideline cutoffs were set with the original or sodium version.']};
 }}
];
root.GI_TOOLS=T;
if(typeof module!=='undefined'&&module.exports) module.exports=T;
})(typeof window!=='undefined'?window:globalThis);
