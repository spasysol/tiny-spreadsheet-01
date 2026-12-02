import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const R=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const EC=['#VALUE!','#DIV/0!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'];
const isE=v=>v?.e>=0,er=i=>({e:i??0}),fin=x=>isFinite(x)?x:er(5);
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const EP=Date.UTC(1899,11,30),cr=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const rr=s=>{const[a,b]=s.replace(/\$/g,'').split(':').map(cr),q=b||a;return b?[2,Math.min(a[0],q[0]),Math.min(a[1],q[1]),Math.max(a[0],q[0]),Math.max(a[1],q[1])]:[1,a[0],a[1]]};
function tk(s){const o=[];let m;R.lastIndex=0;while(m=R.exec(s))o.push(m[1]?[0,+m[1]]:m[2]?[0,m[2].slice(1,-1).replace(/""/g,'"')]:m[3]?rr(m[3]):m[4]?[8,m[4].toUpperCase()]:[9,m[5]]);return o}
let AT={},T=[],J=0,M;
const get=(c,r)=>{const x=AT[r*32+c];return!x?null:!x.t?x.v:x.z?er(6):x.v??=run(x.t)};
const V=x=>Array.isArray(x)?x.length-2?er():get(x[0],x[1]):x;
const toN=v=>typeof v=='number'?v:v==null?0:isE(v)?v:typeof v=='boolean'?v?1:0:(M=NT.exec(v),M?M[2]?+M[1]/100:+M[1]:er());
const toT=v=>typeof v=='string'?v:v==null?'':isE(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':+v.toPrecision(15)+'';
const toB=v=>typeof v=='boolean'?v:isE(v)?v:v==null?false:typeof v=='number'?v!==0:/^TRUE$/i.test(v)?true:/^FALSE$/i.test(v)?false:er();
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const nz=(v,w)=>v==null?(typeof w=='number'?0:typeof w=='string'?'':false):v;
const od=(a,b)=>{a=nz(a,b);b=nz(b,a);const x=rk(a),y=rk(b);if(x!==y)return x-y;if(x===1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const rc=x=>Array.isArray(x)?x.length-2?x:[x[0],x[1],x[0],x[1]]:null;
const cells=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const lk=(v,l,t)=>{let f=-1,k=0;for(const x of l){if(x==null||v==null||isE(x)||isE(v)||rk(x)!==rk(v)){k++;continue}const o=od(x,v);if(!t){if(!o)return k}else if(t*o<=0)f=k;else break;k++}return f};
const nu=a=>{const v=toN(V(a));return isE(v)?v:Math.trunc(v)};
const sd=l=>a=>{if(!a.length||a.length>2)return er();const t=toT(V(a[0]));if(isE(t))return t;const n=a.length===2?nu(a[1]):1;return isE(n)?n:n<0?er():l?t.slice(0,n):n?t.slice(-n):''};
const pt=k=>a=>{if(a.length!==1)return er();let n=toN(V(a[0]));if(isE(n))return n;if(n<61||n>=2958466)return er(5);n|=0;const d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const ag=k=>a=>{let x=[];for(const n of a){const q=rc(n);if(q)x.push(...cells(q));else x.push(toN(V(n)))}const e=x.find(isE);if(e)return e;x=x.filter(v=>v===+v);if(k===1&&!x.length)return er(1);let s=k>1?(x.length?x[0]:0):0;for(const v of x)s=k<2?s+v:k===2?v<s?v:s:v>s?v:s;return k===1?fin(s/x.length):k===0?fin(s):s};
const lu=(a,n)=>{if(a.length<n||a.length>n+1)return er();const v=V(a[0]),q=rc(a[1]);return isE(v)?v:v==null?er(4):!q?er():[v,q]};
const F={SUM:ag(0),AVERAGE:ag(1),MIN:ag(2),MAX:ag(3),
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q)for(const v of cells(q))n+=v===+v;else n+=((v)=>v===+v||typeof v=='boolean'||typeof v=='string'&&!isE(toN(v)))(V(x))}return n},
IF:a=>{if(a.length<2||a.length>3)return er();const c=toB(V(a[0]));if(isE(c))return c;return c?V(a[1]):a.length===3?V(a[2]):false},
VLOOKUP:a=>{const z=lu(a,3);if(isE(z))return z;const[v,q]=z;const c=nu(a[2]);if(isE(c))return c;const p=a.length===4?toB(V(a[3])):true;if(isE(p))return p;if(c<1||c>q[2]-q[0]+1)return er(c<1?0:2);const k=lk(v,cells([q[0],q[1],q[0],q[3]]),+p);return k<0?er(4):get(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(a.length<2||a.length>3)return er();const q=rc(a[0]);if(!q)return er();let r=nu(a[1]),c=a.length===3?nu(a[2]):1;if(isE(r))return r;if(isE(c))return c;if(a.length===2&&q[1]===q[3]&&q[2]>q[0]){c=r;r=1}return r<1||c<1?er():r>q[3]-q[1]+1||c>q[2]-q[0]+1?er(2):get(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{const z=lu(a,2);if(isE(z))return z;const[v,q]=z;let t=a.length===3?nu(a[2]):1;if(isE(t))return t;t=Math.sign(t);if(q[1]!==q[3]&&q[0]!==q[2])return er(4);const k=lk(v,cells(q),t);return k<0?er(4):k+1},
CONCAT:a=>{let s='';for(const n of a){const q=rc(n);for(const v of q?cells(q):[V(n)]){const t=toT(v);if(isE(t))return t;s+=t}}return s},
LEFT:sd(1),RIGHT:sd(0),
LEN:a=>{if(a.length!==1)return er();const t=toT(V(a[0]));return isE(t)?t:t.length},
DATE:a=>{if(a.length!==3)return er();const p=a.map(nu),e=p.find(isE);if(e)return e;if(p[0]<1900||p[0]>9999)return er(5);const s=(Date.UTC(p[0],p[1]-1,p[2])-EP)/864e5;return s<61||s>2958465?er(5):s},
YEAR:pt(0),MONTH:pt(1),DAY:pt(2)};
const bn=(o,a,b)=>{a=V(a);b=V(b);
if(o==='&'){const s=toT(a),t=isE(s)?s:toT(b);return isE(t)?t:s+t}
if('+-*/^'.includes(o)){const x=toN(a);if(isE(x))return x;const y=toN(b);if(isE(y))return y;
if(o==='^'){if(x===0&&y===0)return er(5);if(x===0&&y<0)return er(1);const p=x**y;return p!==p?er(5):fin(p)}
if(o==='/')return y===0?er(1):fin(x/y);return fin(o==='+'?x+y:o==='-'?x-y:x*y)}
if(isE(a))return a;if(isE(b))return b;const r=od(a,b);
return o==='='?r===0:o==='<>'?r!==0:o==='<'?r<0:o==='>'?r>0:o==='<='?r<=0:r>=0};
const op=v=>T[J]?.[0]===9&&T[J][1]===v;
const P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
const ex=p=>{let a=un();while(P[T[J]?.[1]]>=p){const o=T[J++][1];a=bn(o,a,ex(P[o]+1))}return a};
const un=()=>{if(op('-')||op('+')){const o=T[J++][1],v=un();if(o==='+')return V(v);const x=toN(V(v));return isE(x)?x:-x||0}
const t=T[J++];let a;
if(t[0]<3)a=t[0]?t.slice(1):t[1];
else if(t[0]===8){if(op('(')){J++;const q=[];while(!op(')')){q.push(ex(1));if(op(','))J++;else break}J++;const f=F[t[1]];a=f===undefined?er(3):f(q)}
else a=t[1]==='TRUE'?true:t[1]==='FALSE'?false:er(3)}
else{a=ex(1);J++}
while(op('%')){J++;const x=toN(V(a));a=isE(x)?x:x/100}return a};
const run=ts=>{const s=[T,J];T=ts;J=0;const u=V(ex(1));[T,J]=s;return u==null?0:u};
const fm=v=>isE(v)?EC[v.e]:typeof v=='boolean'?v?'TRUE':'FALSE':JSON.stringify(v??0);
function wb(text){AT={};const fr=[];
for(const line of text.split('\n')){if(!line)continue;
const[f,s]=line.split('\t'),[c,r]=cr(f),x={c,r,f};
if(s[0]==='='){x.t=tk(s.slice(1));fr.push(x)}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
AT[r*32+c]=x}
for(const f of fr){const seen=new Set([f]),sk=[f];let c=false;
while(sk.length&&!c){const v=sk.pop();
L:for(const t of v.t){if(t[0]===1){const g=AT[t[2]*32+t[1]];
if(g&&g.t){if(g===f){c=true;break L}if(!seen.has(g)){seen.add(g);sk.push(g)}}}
else if(t[0]===2)for(const g of fr)if(g.c>=t[1]&&g.c<=t[3]&&g.r>=t[2]&&g.r<=t[4]){if(g===f){c=true;break L}if(!seen.has(g)){seen.add(g);sk.push(g)}}}}
if(c)f.z=1}
return fr.map(x=>x.f+'\t'+fm(get(x.c,x.r))+'\n').join('')}
fs.readdirSync(I).map(id=>{fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))})
