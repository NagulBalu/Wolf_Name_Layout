(function(){
"use strict";

const MM={mm:1,cm:10,in:25.4};
const PT_MM=25.4/72;
const REF=200;
const PAPERS={A4:[210,297],A3:[297,420],Letter:[215.9,279.4]};
const PRESETS=[
  {g:"Inches",list:[[4,1,"in"],[6,1.5,"in"],[8,2,"in"],[10,2.5,"in"],[12,3,"in"],[12,4,"in"],[18,6,"in"],[24,6,"in"]]},
  {g:"Millimetres",list:[[100,25,"mm"],[150,40,"mm"],[200,50,"mm"],[250,60,"mm"],[300,80,"mm"]]},
  {g:"Centimetres",list:[[10,3,"cm"],[15,4,"cm"],[20,5,"cm"],[30,8,"cm"]]}
];
const PROBE="Arial,Arial Black,Arial Narrow,Arial Rounded MT Bold,Arial Unicode MS,Bahnschrift,Calibri,Calibri Light,Cambria,Candara,Century,Century Gothic,Century Schoolbook,Comic Sans MS,Consolas,Constantia,Corbel,Courier New,Ebrima,Franklin Gothic Medium,Franklin Gothic Book,Gabriola,Gadugi,Georgia,Impact,Ink Free,Javanese Text,Leelawadee UI,Lucida Console,Lucida Sans Unicode,Malgun Gothic,Microsoft JhengHei,Microsoft Sans Serif,Microsoft YaHei,MV Boli,Myanmar Text,Nirmala UI,Palatino Linotype,Segoe Print,Segoe Script,Segoe UI,Segoe UI Black,Segoe UI Light,Segoe UI Semibold,Segoe UI Symbol,SimSun,Sitka Text,Sylfaen,Tahoma,Times New Roman,Trebuchet MS,Verdana,Yu Gothic,Aparajita,Kokila,Mangal,Utsaah,Latha,Gautami,Tunga,Kartika,Vrinda,Raavi,Shruti,Sakkal Majalla,Rockwell,Rockwell Extra Bold,Playbill,Old English Text MT,Onyx,Papyrus,Parchment,Perpetua,Pristina,Rage Italic,Ravie,Script MT Bold,Showcard Gothic,Snap ITC,Stencil,Tempus Sans ITC,Viner Hand ITC,Vivaldi,Vladimir Script,Algerian,Baskerville Old Face,Bauhaus 93,Bell MT,Berlin Sans FB,Bernard MT Condensed,Bodoni MT,Book Antiqua,Bookman Old Style,Britannic Bold,Broadway,Brush Script MT,Calisto MT,Castellar,Centaur,Chiller,Colonna MT,Cooper Black,Copperplate Gothic Bold,Curlz MT,Edwardian Script ITC,Elephant,Engravers MT,Eras Bold ITC,Felix Titling,Footlight MT Light,Forte,Freestyle Script,French Script MT,Garamond,Gigi,Gill Sans MT,Gill Sans Ultra Bold,Gloucester MT Extra Condensed,Goudy Old Style,Goudy Stout,Haettenschweiler,Harlow Solid Italic,Harrington,High Tower Text,Imprint MT Shadow,Informal Roman,Jokerman,Juice ITC,Kristen ITC,Kunstler Script,Lucida Bright,Lucida Calligraphy,Lucida Fax,Lucida Handwriting,Lucida Sans,Lucida Sans Typewriter,Magneto,Maiandra GD,Matura MT Script Capitals,Mistral,Modern No. 20,Monotype Corsiva,Niagara Engraved,Niagara Solid,OCR A Extended,Palace Script MT,Poor Richard,Tw Cen MT,Tw Cen MT Condensed,Wide Latin,Helvetica,Helvetica Neue,Avenir,Avenir Next,Optima,Futura,Gill Sans,Baskerville,Didot,Hoefler Text,Menlo,Monaco,Geneva,Lucida Grande,American Typewriter,Apple Chancery,Chalkboard,Chalkduster,Cochin,Copperplate,Marker Felt,Noteworthy,Phosphate,SignPainter,Skia,Snell Roundhand,Zapfino,Roboto,Open Sans,Lato,Montserrat,Poppins,Oswald,Raleway,Ubuntu,Noto Sans,Noto Serif,Source Sans Pro,Playfair Display,Merriweather,PT Sans,Nunito,DejaVu Sans,DejaVu Serif,Liberation Sans,Liberation Serif,Cantarell,Bebas Neue,Anton,Lobster,Pacifico,Dancing Script,Great Vibes,Cinzel,Righteous,Permanent Marker,Amatic SC,Caveat,Comfortaa,Fira Sans,Inter,Work Sans,Quicksand,Rubik,Josefin Sans,Abril Fatface,Alfa Slab One,Bangers,Courier,Times,Palatino,Bookman,Corsiva,Kruti Dev 010,Krishna,Shree Devanagari 714,Noto Sans Devanagari,Noto Sans Tamil,Noto Sans Telugu,Noto Sans Kannada,Noto Sans Malayalam,Noto Sans Gujarati,Noto Sans Bengali,Noto Sans Gurmukhi,Sentamil,Senthamil,Senthamizh,Vijaya,InaiMathi,Tamil Sangam MN".split(",");

/* ---------- state ---------- */
const S={
  tamilStyle:{bold:false,italic:false},auto:true,crownAdj:{},selCrown:null,nameAdj:{},selName:null,crown:{size:100,dx:0,dy:0,on:false,canvas:null,src:"",aspect:1.6,custom:false},tamilFont:"",tamilTouched:false,names:[],
  set:{w:8,h:2,unit:"in",fit:"exact",family:"Arial",sizeMode:"auto",size:72,shrink:true,style:"regular",color:"#111111",bold:true,italic:false,align:"center",spacing:0},
  fonts:[],localFaces:[],uploaded:{},
  sheet:{size:"A4",w:8.27,h:11.69,unit:"in",margin:0.3,gap:0.4,max:0,auto:true,q:0,fh:false,fv:false}
};
const $=id=>document.getElementById(id);
const el=(t,a,txt)=>{const e=document.createElement(t);if(a)for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e};
const NS="http://www.w3.org/2000/svg";
const sv=(t,a,txt)=>{const e=document.createElementNS(NS,t);if(a)for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e};
const fmt=(n,d=2)=>(Math.round(n*Math.pow(10,d))/Math.pow(10,d)).toString();
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SIZE_RULES=[[24,6,1.4],[28,6.5,1.5],[32,7,1.5],[34,7.5,1.5],[36,8,1.5],[38,8.5,1.5],[40,9,1.6],[42,9.5,1.6],[45,10,1.7],[Infinity,10.5,1.8]];
const segmenter=(window.Intl&&Intl.Segmenter)?new Intl.Segmenter(undefined,{granularity:"grapheme"}):null;
const clusters=t=>segmenter?Array.from(segmenter.segment(t),s=>s.segment):Array.from(t);
const SIZE_DEFAULT=SIZE_RULES.map(r=>r.slice());
const crownCut=()=>(S.auto&&S.crown.on&&S.crown.canvas)?0.6:0;
function ruleForSize(n){const R=S.auto?SIZE_DEFAULT:SIZE_RULES;for(const r of R)if(n<=r[0])return r;return R[R.length-1]}
function ruleFor(text){return ruleForSize(clusters(text.trim()).length)}
const TAMIL=/[\u0B80-\u0BFF]/;
const eff=n=>{
  if(!n)return S.set;
  let s=S.set;
  {const r=n.size?ruleForSize(n.size):ruleFor(n.text);s=Object.assign({},s,{w:r[1]-crownCut(),h:r[2],unit:"in"})}
  if(TAMIL.test(n.text)&&!S.tamilFont)s=Object.assign({},s,{bold:S.tamilStyle.bold,italic:S.tamilStyle.italic});
  if(S.tamilFont&&TAMIL.test(n.text))s=Object.assign({},s,{family:resolveFam(S.tamilFont),bold:S.tamilStyle.bold,italic:S.tamilStyle.italic});
  return s;
};
let uid=1;
function status(msg,err){const s=$("status");s.textContent=msg||"";s.className="status"+(err?" err":"")}
const scriptP={};
function loadScript(url){
  if(!scriptP[url])scriptP[url]=new Promise((res,rej)=>{const s=document.createElement("script");s.src=url;s.onload=res;s.onerror=()=>rej(new Error("Could not load "+url));document.head.appendChild(s)});
  return scriptP[url];
}
let raf=0;function schedule(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;render()})}

function xmlDecode(s){return s.replace(/&#x([0-9a-f]+);/gi,(m,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(m,d)=>String.fromCodePoint(+d)).replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,"&")}
async function readDocx(file){
  if(!window.JSZip)throw new Error("zip library not loaded");
  const zip=await JSZip.loadAsync(await file.arrayBuffer());
  const f=zip.file("word/document.xml");if(!f)throw new Error("not a Word .docx file");
  const xml=await f.async("string");const items=[];
  xml.split(/<\/w:p>/).forEach(p=>{
    const runs=p.match(/<w:r\b[\s\S]*?<\/w:r>/g)||[];
    let text="",tot=0,ul=0;
    runs.forEach(r=>{
      r=r.replace(/<w:tab\/>/g,"<w:t> </w:t>").replace(/<w:(br|cr)\b[^>]*\/>/g,"<w:t>\u0001</w:t>");
      let rt="";const re=/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g;let m;
      while((m=re.exec(r)))rt+=xmlDecode(m[1]);
      if(rt.replace(/\u0001/g,"").trim()){
        tot++;
        const um=/<w:u(?:\s[^>]*?)?\/?>/.exec(r);
        if(um){const v=/w:val="([^"]*)"/.exec(um[0]);if(!v||v[1]!=="none")ul++}
      }
      text+=rt;
    });
    const under=tot>0&&ul===tot;
    text.split("\u0001").forEach(x=>{x=x.trim();if(x)items.push({t:x,u:under})});
  });
  return items;
}
async function readPdf(file){
  const base="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
  await loadScript(base+"pdf.min.js");await loadScript(base+"pdf.worker.min.js");
  pdfjsLib.GlobalWorkerOptions.workerSrc=base+"pdf.worker.min.js";
  const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
  const lines=[];
  for(let p=1;p<=pdf.numPages;p++){
    const tc=await (await pdf.getPage(p)).getTextContent();
    let cur="",lastY=null,lastEnd=null;
    const flush=()=>{const t=cur.trim();if(t)lines.push(t);cur="";lastEnd=null};
    tc.items.forEach(it=>{
      const y=it.transform?it.transform[5]:0,x=it.transform?it.transform[4]:0;
      if(lastY!==null&&Math.abs(y-lastY)>2)flush();
      if(cur&&lastEnd!==null&&x-lastEnd>1&&!/\s$/.test(cur)&&!/^\s/.test(it.str))cur+=" ";
      cur+=it.str;lastY=y;lastEnd=x+(it.width||0);
      if(it.hasEOL){flush();lastY=null}
    });
    flush();
  }
  return lines;
}
/* keep only the name: drop serial numbers, underline rules, underlined headings and "Size - 32" headings */
function cleanNames(items){
  const out=[],heads=[];let skipped=0,cur=null;
  const RULE=/^[\s_\-=~.*]{3,}$/;
  const HEAD=/^((s\.?\s*no|sl\.?\s*no|sr\.?\s*no|s\.?\s*n|serial(\s*(no|number))?|no|names?|list of names?)[\s:.]*)+$/i;
  const SIZEH=[/^\W*(?:size|sz)\s*[-–—:=.]?\s*(\d{1,3})\b/i,/^\W*(\d{1,3})\s*[-–—:]?\s*size\b/i];
  const rawOf=it=>(typeof it==="string"?it:it.t||"").trim();
  const firstIdx=items.findIndex(it=>rawOf(it));
  items.forEach((it,i)=>{
    const raw=rawOf(it);
    if(!raw)return;
    for(const re of SIZEH){const m=re.exec(raw);if(m){cur=parseInt(m[1],10);if(!heads.includes(cur))heads.push(cur);skipped++;return}}
    if(typeof it!=="string"&&it.u){skipped++;return}
    if(i===firstIdx){
      const nx=items.slice(i+1).find(x=>rawOf(x));
      if(nx&&RULE.test(rawOf(nx))){skipped++;return}
    }
    let t=raw.replace(/_{2,}/g,"").replace(/[\s._\-–—=~]{3,}$/,"").replace(/\s+/g," ").trim();
    t=t.replace(/^[•·▪■*]+\s*/,"");
    t=t.replace(/^(?:s\.?\s*no|sl\.?\s*no|sr\.?\s*no|no)\.?\s*\d{1,4}\s*[\)\.\:\-–—]*\s*/i,"");
    t=t.replace(/^[(\[]?\d{1,4}\s*[)\].:\-–—]*\s*(?=\p{L})/u,"");
    t=t.trim();
    if(!/\p{L}/u.test(t)||HEAD.test(t)){skipped++;return}
    out.push({text:t,size:cur});
  });
  return {names:out.slice(0,1000),skipped,heads};
}
function detectInstalled(){
  const c=document.createElement("canvas").getContext("2d");const t="mmmmmmmmmmlliWwQ@#8";const bases=["monospace","serif","sans-serif"];
  const bw=bases.map(b=>{c.font="72px "+b;return c.measureText(t).width});
  const out=[];
  new Set(PROBE).forEach(f=>{
    for(let i=0;i<3;i++){c.font='72px "'+f+'", '+bases[i];if(c.measureText(t).width!==bw[i]){out.push(f);return}}
  });
  return out;
}

async function getFontBuffer(family,bold,italic){
  if(S.uploaded[family])return S.uploaded[family];
  const faces=S.localFaces.filter(f=>f.family===family);if(!faces.length)return null;
  const want=bold&&italic?/bold.*(italic|oblique)|(italic|oblique).*bold/i:bold?/^bold$/i:italic?/^(italic|oblique)$/i:/^(regular|normal|book|roman|medium)$/i;
  const face=faces.find(f=>want.test(f.style))||faces[0];
  return await (await face.blob()).arrayBuffer();
}


/* ---------- text layout engine ---------- */
const mc=document.createElement("canvas").getContext("2d");
const measureCache=new Map();
const fontKey=s=>(s.italic?"italic ":"")+(s.bold?"700 ":"400 ")+REF+"px ";
const cssFam=f=>'"'+f.replace(/"/g,"")+'", sans-serif';
const fontReady=new Set();
function ensureFont(s){
  const k=fontKey(s)+s.family;if(fontReady.has(k))return;fontReady.add(k);
  if(document.fonts&&document.fonts.load)document.fonts.load(fontKey(s)+cssFam(s.family),"Aa").then(()=>{measureCache.clear();schedule()}).catch(()=>{});
}
/* Tamil Unicode to Sentamil (STMZH / SR style) letter table. Source: github.com/sudhishkanthan/thenexus-converter */
const SENTAMIL_MAP={"ஸ்ரீ":"p","க்ஷ்":"Õ","க்ஷௌ":"Ø³e","க்ஷோ":"¼³V","க்ஷொ":"Ø³V","க்ஷை":"ç³","க்ஷே":"¼³","க்ஷெ":"Ø³","க்ஷூ":"f","க்ஷு":"Y","க்ஷீ":"È","க்ஷி":"H","க்ஷா":"³V","யொ":"ØBV","க்ஷ":"³","ஹ்":"ã","ஹௌ":"ØÇe","ஹோ":"¼ÇV","ஹொ":"ØÇV","ஹை":"çÇ","ஹே":"¼Ç","ஹெ":"ØÇ","ஹூ":"Ú","ஹு":"ø","ஹீ":"ê","ஹி":"N","ஹா":"ÇV","ஸ்":"ü","ஸௌ":"Øve","ஸோ":"¼vV","ஸொ":"ØvV","ஸை":"çv","ஸே":"¼v","ஸெ":"Øv","ஸூ":"`","ஸு":"q","ஸீ":"¢","ஸி":"L","ஸா":"vV","ஷ்":"i","ஷௌ":"Ø­e","ஷோ":"¼­V","ஷொ":"Ø­V","ஷை":"ç­","ஷே":"¼­","ஷெ":"Ø­","ஷூ":"£","ஷு":"×","ஷீ":"£","ஷி":"×","ஷா":"­V","வ்":"Ë","வௌ":"Øke","வோ":"¼kV","வொ":"ØkV","வை":"çk","வே":"¼k","வெ":"Øk","வூ":"Æ","வு":"¡","வீ":"T","வி":"s","வா":"kV","ழ்":"µ","ழௌ":"Øwe","ழோ":"¼wV","ழொ":"ØwV","ழை":"çw","ழே":"¼w","ழெ":"Øw","ழூ":"ñ","ழு":"¿","ழீ":"Ñ","ழி":"a","ழா":"wV","ள்":"^","ளௌ":"Øáe","ளோ":"¼áV","ளொ":"ØáV","ளை":"çá","ளே":"¼á","ளெ":"Øá","ளூ":"j","ளு":"Ó","ளீ":"C","ளி":"¹","ளா":"eV","ல்":"_","லௌ":"Øée","லோ":"¼éV","லொ":"ØéV","லை":"çé","லே":"¼é","லெ":"Øé","லூ":"Ù","லு":"K","லீ":"Ü","லி":"o","லா":"éV","ற்":"u","றௌ":"ØÅe","றோ":"¼ÅV","றொ":"ØÅV","றை":"çÅ","றே":"¼Å","றெ":"ØÅ","றூ":"G","று":"®","றீ":"S","றி":"¤","றா":"ÅV","ர்":"ì","ரௌ":"Ø«e","ரோ":"¼«V","ரொ":"Ø«V","ரை":"ç«","ரே":"¼«","ரெ":"Ø«","ரூ":"Ô","ரு":"ò","ரீ":"Z","ரி":"ö","ரா":"«V","ய்":"F","யௌ":"ØBe","யோ":"¼BV","யொ":"ØBV","யை":"çB","யே":"¼B","யெ":"ØB","யூ":"R","யு":"¥","யீ":"X","யி":"l","யா":"BV","ம்":"D","மௌ":"Ø\\á","மோ":"¼\\V","மொ":"Ø\\V","மை":"ç\\","மே":"¼\\","மெ":"Ø\\","மூ":"J","மு":"x","மீ":"*","மி":"t","மா":"\\V","ப்":"©","பௌ":"ØÃe","போ":"¼ÃV","பொ":"ØÃV","பை":"çÃ","பே":"¼Ã","பெ":"ØÃ","பூ":"¯","பு":"A","பீ":"¬","பி":"¸","பா":"ÃV","ன்":"[","னௌ":"Øªe","னோ":"¼ªV","னொ":"ØªV","னை":"çª","னே":"¼ª","னெ":"Øª","னூ":"û","னு":"Ð","னீ":"Ì","னி":"M","னா":"ªV","ந்":"Í","நௌ":"Øåª","நோ":"¼åV","நொ":"ØåV","நை":"çå","நே":"¼å","நெ":"Øå","நூ":"±","நு":"O","நீ":"À","நி":"W","நா":"åV","த்":"Ý","தௌ":"Ø>e","தோ":"¼>V","தொ":"Ø>V","தை":"ç>","தே":"¼>","தெ":"Ø>","தூ":"#","து":"m","தீ":"y","தி":"]","தா":">V","ண்":"õ","ணௌ":"Øðe","ணோ":"¼ðV","ணொ":"ØðV","ணை":"çð","ணே":"¼ð","ணெ":"Øð","ணூ":"I","ணு":"b","ணீ":"§","ணி":"è","ணா":"ðV","ட்":"â","டௌ":"Ø¦e","டோ":"¼¦V","டொ":"Ø¦V","டை":"ç¦","டே":"¼¦","டெ":"Ø¦","டூ":"ù","டு":"|","டீ":"Ï","டி":"½","டா":"¦V","ஞ்":"Þ","ஞௌ":"ØQe","ஞோ":"¼QV","ஞொ":"ØQV","ஞை":"çQ","ஞே":"¼Q","ஞெ":"ØQ","ஞூ":"Q","ஞு":"Q","ஞீ":"Q","ஞி":"Q","ஞா":"QV","ஜ்":"ë","ஜௌ":"ØÛe","ஜோ":"¼ÛV","ஜொ":"ØÛV","ஜை":"çÛ","ஜே":"¼Û","ஜெ":"ØÛ","ஜூ":"É","ஜு":"h","ஜீ":"ý","ஜி":"÷","ஜா":"ÛV","ச்":"ß","சௌ":"ØÄe","சோ":"¼ÄV","சொ":"ØÄV","சை":"çÄ","சே":"¼Ä","செ":"ØÄ","சூ":"ó","சு":"·","சீ":"æ","சி":"E","சா":"ÄV","ங்":"º","ஙௌ":"Øôe","ஙோ":"¼ôV","ஙொ":"ØôV","ஙை":"çô","ஙே":"¼ô","ஙெ":"Øô","ஙூ":"ô","ஙு":"ô","ஙீ":"ô","ஙி":"ô","ஙா":"ôV","க்":"Â","கௌ":"Øïe","கோ":"¼ïV","கொ":"ØïV","கை":"çï","கே":"¼ï","கெ":"Øï","கூ":"í","கு":"z","கீ":"ÿ","கி":"þ","கா":"ïV","\\":"'","ஹ":"Ç","ஸ":"v","ஷ":"­","வ":"k","ழ":"w","ள":"á","ல":"é","ற":"Å","ர":"«","ய":"B","ம":"\\","ப":"Ã","ன":"ª","ந":"å","த":">","ண":"ð","ட":"¦","ஞ":"Q","ஜ":"Û","ச":"Ä","ங":"ô","க":"ï","ஔ":"Á","ஓ":"{","ஒ":"Î","ஐ":"n","ஏ":"°","எ":"¨","ஊ":"»","உ":"c","ஈ":"~","இ":"Ö","ஆ":"g","அ":"¶","ஃ":"à","?":"?","=":"=",";":";",":":":","/":"/",".":".","-":"`",",":",","+":"+",")":")","(":"(","&":"&","%":"%","!":"!"};
const STMZH_FONT=/stmzh|sen\s*t?h?amil|senthamizh/i;
let sentamilRe=null;const stmzhSeen=new Map();
function stmzhReady(f){if(!stmzhSeen.has(f))stmzhSeen.set(f,fontInstalled(f)||(window.__stmzhForce===true));return stmzhSeen.get(f)}
function toSentamil(t){
  if(!sentamilRe){
    const keys=Object.keys(SENTAMIL_MAP).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
    sentamilRe=new RegExp(keys.join("|"),"g");
  }
  t=t.replace(/\u0BC6\u0BBE/g,"\u0BCA").replace(/\u0BC7\u0BBE/g,"\u0BCB").replace(/\u0BC6\u0BB3/g,"\u0BCC").replace(/\u0BB6\u0BCD\u0BB0\u0BC0/g,"\u0BB8\u0BCD\u0BB0\u0BC0");
  return t.replace(sentamilRe,x=>SENTAMIL_MAP[x]!==undefined?SENTAMIL_MAP[x]:x);
}
function transformText(t,style){
  if(style==="upper")return t.toUpperCase();
  if(style==="lower")return t.toLowerCase();
  if(style==="title")return t.toLowerCase().replace(/(^|\s|-)(\S)/g,(m,a,b)=>a+b.toUpperCase());
  return t;
}
function glyphs(text,s){
  const key=[s.family,s.bold,s.italic,s.spacing,text].join("|");
  if(measureCache.has(key))return measureCache.get(key);
  mc.font=fontKey(s)+cssFam(s.family);
  const sp=s.spacing/100*REF;const chars=[];
  let minX=Infinity,maxX=-Infinity,top=0,bot=0,any=false,prefix="";
  clusters(text).forEach((ch,i)=>{
    prefix+=ch;
    const x=mc.measureText(prefix).width-mc.measureText(ch).width+i*sp;
    const m=mc.measureText(ch);chars.push({ch,x});
    if(ch.trim()){any=true;
      minX=Math.min(minX,x-m.actualBoundingBoxLeft);maxX=Math.max(maxX,x+m.actualBoundingBoxRight);
      top=Math.max(top,m.actualBoundingBoxAscent);bot=Math.max(bot,m.actualBoundingBoxDescent);}
  });
  if(!any){minX=0;maxX=REF*0.5;top=REF*0.7;bot=0}
  const r={chars,minX,inkW:Math.max(1,maxX-minX),top,bot,inkH:Math.max(1,top+bot)};
  measureCache.set(key,r);return r;
}
function layoutName(name,s){
  ensureFont(s);
  const W=s.w*MM[s.unit],H=s.h*MM[s.unit];
  const text=(STMZH_FONT.test(s.family)&&TAMIL.test(name))?toSentamil(name):transformText(name,s.style);const g=glyphs(text,s);
  let sx,sy,shrunk=false;
  const fitK=Math.min(W/g.inkW,H/g.inkH);
  if(s.fit==="exact"){sx=W/g.inkW;sy=H/g.inkH}
  else if(s.sizeMode==="manual"){const k=s.size*PT_MM/REF;if(s.shrink&&k>fitK){sx=sy=fitK;shrunk=true}else sx=sy=k}
  else sx=sy=fitK;
  const inkWmm=g.inkW*sx,inkHmm=g.inkH*sy;
  let x0=0;if(s.align==="center")x0=(W-inkWmm)/2;else if(s.align==="right")x0=W-inkWmm;
  const y0=(H-inkHmm)/2;
  return {W,H,sx,sy,g,text,inkWmm,inkHmm,x0,y0,base:y0+g.top*sy,ptSize:REF*sy/PT_MM,shrunk,stretch:Math.abs(sx/sy-1)>0.005};
}
function readableDims(L,s){
  const k=MM[s.unit],d=s.unit==="mm"?1:2;
  return {box:fmt(L.W/k,d)+" × "+fmt(L.H/k,d)+" "+s.unit,text:fmt(L.inkWmm/k,d)+" × "+fmt(L.inkHmm/k,d)+" "+s.unit};
}
function nameGroup(L,s,ox,oy,withBox){
  const g=sv("g",{transform:"translate("+ox+" "+oy+")"});
  if(withBox)g.appendChild(sv("rect",{x:0,y:0,width:L.W,height:L.H,fill:"none",stroke:"#a89c88","stroke-width":.3,"stroke-dasharray":"1.5 1.2"}));
  const t=sv("g",{transform:"translate("+(L.x0-L.g.minX*L.sx)+" "+L.base+") scale("+L.sx+" "+L.sy+")"});
  const outline=s.style==="outline";
  L.g.chars.forEach(c=>{
    if(!c.ch.trim())return;
    const a={x:c.x,y:0,"font-family":cssFam(s.family),"font-size":REF,"font-weight":s.bold?700:400,"font-style":s.italic?"italic":"normal"};
    if(outline){a.fill="none";a.stroke=s.color;a["stroke-width"]=REF*0.02}else a.fill=s.color;
    t.appendChild(sv("text",a,c.ch));
  });
  g.appendChild(t);return g;
}
/* canvas drawing in millimetre units: caller sets the ctx scale */
function drawNameCanvas(ctx,L,s,ox,oy){
  ctx.save();
  ctx.translate(ox+L.x0-L.g.minX*L.sx,oy+L.base);ctx.scale(L.sx,L.sy);
  ctx.font=fontKey(s)+cssFam(s.family);ctx.textBaseline="alphabetic";ctx.textAlign="left";
  if(s.style==="outline"){ctx.strokeStyle=s.color;ctx.lineWidth=REF*0.02}else ctx.fillStyle=s.color;
  L.g.chars.forEach(c=>{if(!c.ch.trim())return;if(s.style==="outline")ctx.strokeText(c.ch,c.x,0);else ctx.fillText(c.ch,c.x,0)});
  ctx.restore();
}


/* ---------- sheet layout ---------- */
function paperBaseMM(){
  const t=S.sheet;let w,h;
  if(t.size==="Custom"){w=t.w*MM[t.unit];h=t.h*MM[t.unit]}else{w=PAPERS[t.size][0];h=PAPERS[t.size][1]}
  if(w>h){const x=w;w=h;h=x}
  return [w,h];
}
const ANG=25*Math.PI/180;
function crownGeom(L){
  const c=S.crown;if(!c.on||!c.canvas)return null;
  const a=c.aspect,sn=Math.sin(ANG),cs=Math.cos(ANG);
  let k=(1.25*L.H*(c.size/100))/(a*sn+cs),bw=k*(a*cs+sn);
  if(bw>0.9*L.W){k*=0.9*L.W/bw;bw=0.9*L.W}
  const up=-c.dy/100*L.H;
  return {cw:k*a,ch:k,bw,bh:k*(a*sn+cs),x:L.x0-0.58*bw+c.dx/100*L.H,gap:-0.32*L.H+Math.max(0,up),yo:Math.max(0,-up)};
}
function tryLayout(items,pw,ph,mg,gap,maxN){
  const aw=pw-2*mg,ah=ph-2*mg,eps=0.01;
  const crownOn=S.crown.on&&!!S.crown.canvas;
  if(crownOn)maxN=pw>ph?2:3;
  const pages=[];const tooBig=[];let cur=null,row=null;
  const newPage=()=>{cur={rows:[],count:0,y:0,items:[]};pages.push(cur);row=null};
  const closeRow=()=>{if(row){cur.y=row.y+row.h+gap;row=null}};
  items.forEach(it=>{
    const w=it.L.W+(it.lead||0),h=it.h;
    if(w>aw+eps||h>ah+eps)tooBig.push(it.n.text);
    if(!cur)newPage();
    if(maxN>0&&cur.count>=maxN)newPage();
    if(row){
      const fitsW=row.w+gap+w<=aw+eps,fitsH=row.y+Math.max(row.h,h)<=ah+eps;
      if(!(fitsW&&fitsH))closeRow();
    }
    if(!row){
      if(cur.rows.length&&cur.y+h>ah+eps)newPage();
      row={list:[],w:0,h:0,y:cur.y};cur.rows.push(row);
    }
    row.w+=(row.list.length?gap:0)+w;row.h=Math.max(row.h,h);row.list.push(it);cur.count++;
  });
  pages.forEach(p=>{
    const sum=p.rows.reduce((a,r)=>a+r.h,0);
    const gy=crownOn?Math.max(0,(ah-sum)/(p.rows.length+1)):0;
    let acc=0;
    p.rows.forEach((r,ri)=>{
      const yTop=crownOn?mg+gy*(ri+1)+acc:mg+r.y;
      acc+=r.h;
      let x=mg+Math.max(0,(aw-r.w)/2);
      r.list.forEach(it=>{p.items.push({it,x:x+(it.lead||0),y:yTop});x+=it.L.W+(it.lead||0)+gap});
    });
  });
  let used=0;items.forEach(i=>used+=i.L.W*i.L.H);
  return {pm:{w:pw,h:ph},mg,aw,ah,pages,tooBig,used,avail:aw*ah*Math.max(1,pages.length)};
}
function computeLayout(){
  const t=S.sheet,[bw,bh]=paperBaseMM(),mg=t.margin*MM[t.unit],gap=t.gap*MM[t.unit];
  const items=S.names.map(n=>{const s=eff(n),L=layoutName(n.text,s),g=crownGeom(L),extra=g?g.bh+g.gap:0;return {n,s,L,g,extra,lead:g?Math.max(0,-g.x):0,h:L.H+extra}});
  const portW=bw-2*mg;
  /* sizes 18-32 (boxes up to 7 in) use portrait sheets, size 34 and above use landscape sheets */
  const isLand=it=>{
    const tooWide=it.L.W>portW+0.01;
    const r=it.n.size?ruleForSize(it.n.size):ruleFor(it.n.text);
    return r[1]>7||tooWide;
  };
  const a=tryLayout(items.filter(i=>!isLand(i)),bw,bh,mg,gap,t.max);
  const b=tryLayout(items.filter(isLand),bh,bw,mg,gap,t.max);
  a.pages.forEach(p=>{p.landscape=false;p.pm={w:bw,h:bh}});
  b.pages.forEach(p=>{p.landscape=true;p.pm={w:bh,h:bw}});
  return {pages:a.pages.concat(b.pages),tooBig:a.tooBig.concat(b.tooBig),used:a.used+b.used,
    avail:(a.pages.length?a.avail:0)+(b.pages.length?b.avail:0),mg,rot:t.q,nP:a.pages.length,nL:b.pages.length};
}
/* rotate a whole sheet clockwise in quarter turns; pw,ph are the sheet size before turning */
function rotInfo(rot,pw,ph){
  const odd=rot%2===1;
  const M=[[1,0,0,1,0,0],[0,1,-1,0,ph,0],[-1,0,0,-1,pw,ph],[0,-1,1,0,0,pw]][rot];
  return {W:odd?ph:pw,H:odd?pw:ph,matrix:"matrix("+M.join(" ")+")"};
}
const exportRot=(pg,lay)=>pg.landscape?(lay.rot+1)%4:0; /* downloads are always saved portrait */
function crownFin(p){
  const d=p.it.g,a=S.crownAdj[p.it.n.id]||{dx:0,dy:0,sx:1,sy:1},sn=Math.sin(ANG),cs=Math.cos(ANG);
  const cw=d.cw*a.sx,ch=d.ch*a.sy,bw=cw*cs+ch*sn,bh=cw*sn+ch*cs,cx=d.x+d.bw/2+a.dx,cy=d.yo+d.bh/2+a.dy;
  return {x:cx-bw/2,y:cy-bh/2,cx,cy,cw,ch,bw,bh,d,a};
}
function crownImageAttrs(p){
  const f=crownFin(p),cx=p.x+f.cx,cy=p.y+f.cy;
  return {x:cx-f.cw/2,y:cy-f.ch/2,width:f.cw,height:f.ch,preserveAspectRatio:"none",transform:"rotate(-"+Math.round(ANG*180/Math.PI)+" "+cx+" "+cy+")"};
}

/* Mouse editing of each crown on the sheet: drag = move, handles = resize.
   Shift = keep shape (resize) or one direction only (move), Alt = resize from the centre, Ctrl = fine control. */
function crownEditor(svg,root,pg){
  const HS=["nw","n","ne","e","se","s","sw","w"];
  const cs=Math.cos(ANG),sn=Math.sin(ANG),det=cs*cs-sn*sn;
  let ov=null,drag=null;
  const item=id=>pg.items.find(p=>p.it.n.id==id);
  const toRoot=e=>{
    const m=root.getScreenCTM();if(!m||!svg.createSVGPoint)return {x:0,y:0,s:1};
    const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(m.inverse());
    return {x:q.x,y:q.y,s:Math.hypot(m.a,m.b)||1};
  };
  const setImg=p=>{
    const im=root.querySelector('image.crown[data-id="'+p.it.n.id+'"]');if(!im)return;
    const a=crownImageAttrs(p);for(const k in a)im.setAttribute(k,a[k]);
  };
  function overlay(scale){
    if(ov){ov.remove();ov=null}
    const p=S.selCrown!=null?item(S.selCrown):null;if(!p||!p.it.g)return;
    const f=crownFin(p),x=p.x+f.x,y=p.y+f.y,w=f.bw,h=f.bh,hs=7/(scale||3);
    ov=sv("g",{});
    ov.appendChild(sv("rect",{x,y,width:w,height:h,fill:"none",stroke:"#e8922d","stroke-width":1.2/(scale||3),"stroke-dasharray":(4/(scale||3))+" "+(3/(scale||3)),"pointer-events":"none"}));
    const pos={nw:[x,y],n:[x+w/2,y],ne:[x+w,y],e:[x+w,y+h/2],se:[x+w,y+h],s:[x+w/2,y+h],sw:[x,y+h],w:[x,y+h/2]};
    const cur={nw:"nwse-resize",se:"nwse-resize",ne:"nesw-resize",sw:"nesw-resize",n:"ns-resize",s:"ns-resize",e:"ew-resize",w:"ew-resize"};
    HS.forEach(k=>{const r=sv("rect",{x:pos[k][0]-hs/2,y:pos[k][1]-hs/2,width:hs,height:hs,fill:"#fff",stroke:"#e8922d","stroke-width":1.2/(scale||3)});
      r.dataset.h=k;r.style.cursor=cur[k];ov.appendChild(r)});
    root.appendChild(ov);
  }
  const curScale=()=>{const m=root.getScreenCTM&&root.getScreenCTM();return m?Math.hypot(m.a,m.b):3};
  overlay(curScale());
  svg.addEventListener("pointerdown",e=>{
    const t=e.target,P=toRoot(e);
    if(t.dataset&&t.dataset.h){
      const p=item(S.selCrown);if(!p)return;const f=crownFin(p);
      drag={mode:"size",h:t.dataset.h,p,P0:P,a0:Object.assign({},f.a),box:{x:p.x+f.x,y:p.y+f.y,w:f.bw,h:f.bh}};
    }else if(t.classList&&t.classList.contains("crown")){
      const p=item(t.dataset.id);S.selCrown=p.it.n.id;S.selName=null;
      drag={mode:"move",p,P0:P,a0:Object.assign({},crownFin(p).a)};
      document.querySelectorAll("#pagesHost svg").forEach(s=>s.dispatchEvent(new CustomEvent("crownsel")));
    }else if(t.dataset&&t.dataset.nh){return}
    else{S.selCrown=null;document.querySelectorAll("#pagesHost svg").forEach(s=>s.dispatchEvent(new CustomEvent("crownsel")));return}
    try{svg.setPointerCapture(e.pointerId)}catch(_){}
    e.preventDefault();overlay(P.s);
  });
  svg.addEventListener("crownsel",()=>overlay(curScale()));
  svg.addEventListener("pointermove",e=>{
    if(!drag)return;
    const P=toRoot(e),k=e.ctrlKey?0.25:1,p=drag.p,d=p.it.g;
    let dxm=(P.x-drag.P0.x)*k,dym=(P.y-drag.P0.y)*k;
    if(drag.mode==="move"){
      if(e.shiftKey){if(Math.abs(dxm)>=Math.abs(dym))dym=0;else dxm=0}
      S.crownAdj[p.it.n.id]=Object.assign({},drag.a0,{dx:drag.a0.dx+dxm,dy:drag.a0.dy+dym});
    }else{
      const b=drag.box,h=drag.h,cx0=b.x+b.w/2,cy0=b.y+b.h/2,X=drag.P0.x+dxm,Y=drag.P0.y+dym;
      let L=b.x,R=b.x+b.w,T=b.y,B=b.y+b.h;
      if(h.includes("e")){R=X;if(e.altKey)L=2*cx0-R}
      if(h.includes("w")){L=X;if(e.altKey)R=2*cx0-L}
      if(h.includes("s")){B=Y;if(e.altKey)T=2*cy0-B}
      if(h.includes("n")){T=Y;if(e.altKey)B=2*cy0-T}
      let w=Math.max(3,R-L),hh=Math.max(3,B-T);
      if(e.shiftKey){
        const fw=w/b.w,fh=hh/b.h,f=(h==="n"||h==="s")?fh:(h==="e"||h==="w")?fw:Math.max(fw,fh);
        w=b.w*f;hh=b.h*f;
      }
      const sx0=h.includes("e")?"e":h.includes("w")?"w":"c",sy0=h.includes("s")?"s":h.includes("n")?"n":"c";
      if(e.altKey){L=cx0-w/2;T=cy0-hh/2}
      else{
        L=sx0==="e"?b.x:sx0==="w"?b.x+b.w-w:cx0-w/2;
        T=sy0==="s"?b.y:sy0==="n"?b.y+b.h-hh:cy0-hh/2;
      }
      let cw=(w*cs-hh*sn)/det,ch=(hh*cs-w*sn)/det;
      cw=Math.max(1,cw);ch=Math.max(1,ch);
      const nbw=cw*cs+ch*sn,nbh=cw*sn+ch*cs,ccx=L+w/2,ccy=T+hh/2;
      S.crownAdj[p.it.n.id]={sx:cw/d.cw,sy:ch/d.ch,dx:ccx-(p.x+d.x+d.bw/2),dy:ccy-(p.y+d.yo+d.bh/2)};
    }
    setImg(p);overlay(P.s);
  });
  const end=e=>{if(drag){drag=null;try{svg.releasePointerCapture(e.pointerId)}catch(_){}}};
  svg.addEventListener("pointerup",end);svg.addEventListener("pointercancel",end);
  svg.addEventListener("dblclick",e=>{
    const t=e.target;if(t.classList&&t.classList.contains("crown")){const id=t.dataset.id;delete S.crownAdj[id];const p=item(id);setImg(p);overlay(curScale())}
  });
  svg.style.touchAction="none";
}
document.addEventListener("keydown",e=>{
  if((S.selCrown==null&&S.selName==null)||/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||"")))return;
  const st=e.shiftKey?5:e.ctrlKey?0.1:0.5,mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[e.key];
  if(e.key==="Escape"){S.selCrown=null;S.selName=null;render();return}
  if(!mv)return;
  e.preventDefault();
  if(S.selName!=null){const a=S.nameAdj[S.selName]||{dx:0,dy:0,sw:1,sh:1};S.nameAdj[S.selName]=Object.assign({},a,{dx:a.dx+mv[0],dy:a.dy+mv[1]});render();return}
  const a=S.crownAdj[S.selCrown]||{dx:0,dy:0,sx:1,sy:1};
  S.crownAdj[S.selCrown]=Object.assign({},a,{dx:a.dx+mv[0],dy:a.dy+mv[1]});render();
});

function nameFin(p){
  const L=p.it.L,a=(!S.auto&&S.nameAdj[p.it.n.id])||{dx:0,dy:0,sw:1,sh:1};
  const bx=p.x,by=p.y+p.it.extra,w=L.W*a.sw,h=L.H*a.sh,cx=bx+L.W/2+a.dx,cy=by+L.H/2+a.dy;
  return {bx,by,x:cx-w/2,y:cy-h/2,w,h,sw:a.sw,sh:a.sh,cx,cy,a};
}
const nameTf=f=>"translate("+f.x+" "+f.y+") scale("+f.sw+" "+f.sh+") translate("+(-f.bx)+" "+(-f.by)+")";
/* Manual mode: select a name on the sheet, drag to move, drag a square to change its width and height.
   Shift = keep shape, Alt = from the centre, Ctrl = fine control. */
function nameEditor(svg,root,pg){
  const HS=["nw","n","ne","e","se","s","sw","w"];
  let ov=null,drag=null;
  const item=id=>pg.items.find(p=>p.it.n.id==id);
  const toRoot=e=>{
    const m=root.getScreenCTM();if(!m||!svg.createSVGPoint)return {x:0,y:0,s:1};
    const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(m.inverse());
    return {x:q.x,y:q.y,s:Math.hypot(m.a,m.b)||1};
  };
  const curScale=()=>{const m=root.getScreenCTM&&root.getScreenCTM();return m?Math.hypot(m.a,m.b):3};
  const apply=p=>{
    const f=nameFin(p),g=root.querySelector('g[data-nm="'+p.it.n.id+'"]'),r=root.querySelector('rect.nm[data-id="'+p.it.n.id+'"]');
    if(g)g.setAttribute("transform",nameTf(f));
    if(r){r.setAttribute("x",f.x);r.setAttribute("y",f.y);r.setAttribute("width",f.w);r.setAttribute("height",f.h)}
  };
  function overlay(sc){
    if(ov){ov.remove();ov=null}
    const p=S.selName!=null?item(S.selName):null;if(!p)return;
    sc=sc||3;const f=nameFin(p),x=f.x,y=f.y,w=f.w,h=f.h,hs=7/sc,lw=1.2/sc;
    ov=sv("g",{});
    ov.appendChild(sv("rect",{x,y,width:w,height:h,fill:"none",stroke:"#2a6fdb","stroke-width":lw,"stroke-dasharray":(4/sc)+" "+(3/sc),"pointer-events":"none"}));
    const lab=sv("text",{x:x,y:y-3/sc,"font-size":11/sc,fill:"#2a6fdb","pointer-events":"none","font-family":"sans-serif"},(w/25.4).toFixed(2)+" × "+(h/25.4).toFixed(2)+" in");
    ov.appendChild(lab);
    const pos={nw:[x,y],n:[x+w/2,y],ne:[x+w,y],e:[x+w,y+h/2],se:[x+w,y+h],s:[x+w/2,y+h],sw:[x,y+h],w:[x,y+h/2]};
    const cur={nw:"nwse-resize",se:"nwse-resize",ne:"nesw-resize",sw:"nesw-resize",n:"ns-resize",s:"ns-resize",e:"ew-resize",w:"ew-resize"};
    HS.forEach(k=>{const q=sv("rect",{x:pos[k][0]-hs/2,y:pos[k][1]-hs/2,width:hs,height:hs,fill:"#fff",stroke:"#2a6fdb","stroke-width":lw});
      q.dataset.nh=k;q.style.cursor=cur[k];ov.appendChild(q)});
    root.appendChild(ov);
  }
  overlay(curScale());
  svg.addEventListener("crownsel",()=>overlay(curScale()));
  svg.addEventListener("pointerdown",e=>{
    const t=e.target,P=toRoot(e);
    if(t.dataset&&t.dataset.nh){
      const p=item(S.selName);if(!p)return;const f=nameFin(p);
      drag={mode:"size",h:t.dataset.nh,p,P0:P,box:{x:f.x,y:f.y,w:f.w,h:f.h}};
    }else if(t.classList&&t.classList.contains("nm")){
      const p=item(t.dataset.id);S.selName=p.it.n.id;S.selCrown=null;
      drag={mode:"move",p,P0:P,a0:Object.assign({},nameFin(p).a)};
      document.querySelectorAll("#pagesHost svg").forEach(s=>s.dispatchEvent(new CustomEvent("crownsel")));
    }else if(t.classList&&t.classList.contains("crown")){S.selName=null;return}
    else if(t.dataset&&t.dataset.h){return}
    else{S.selName=null;overlay(curScale());return}
    try{svg.setPointerCapture(e.pointerId)}catch(_){}
    e.preventDefault();overlay(P.s);
  });
  svg.addEventListener("pointermove",e=>{
    if(!drag)return;
    const P=toRoot(e),k=e.ctrlKey?0.25:1,p=drag.p,L=p.it.L,id=p.it.n.id;
    let dxm=(P.x-drag.P0.x)*k,dym=(P.y-drag.P0.y)*k;
    if(drag.mode==="move"){
      if(e.shiftKey){if(Math.abs(dxm)>=Math.abs(dym))dym=0;else dxm=0}
      S.nameAdj[id]=Object.assign({},drag.a0,{dx:drag.a0.dx+dxm,dy:drag.a0.dy+dym});
    }else{
      const b=drag.box,h=drag.h,cx0=b.x+b.w/2,cy0=b.y+b.h/2,X=drag.P0.x+dxm,Y=drag.P0.y+dym;
      let l=b.x,r=b.x+b.w,t=b.y,bt=b.y+b.h;
      if(h.includes("e")){r=X;if(e.altKey)l=2*cx0-r}
      if(h.includes("w")){l=X;if(e.altKey)r=2*cx0-l}
      if(h.includes("s")){bt=Y;if(e.altKey)t=2*cy0-bt}
      if(h.includes("n")){t=Y;if(e.altKey)bt=2*cy0-t}
      let w=Math.max(4,r-l),hh=Math.max(2,bt-t);
      if(e.shiftKey){
        const fw=w/b.w,fh=hh/b.h,f=(h==="n"||h==="s")?fh:(h==="e"||h==="w")?fw:Math.max(fw,fh);
        w=b.w*f;hh=b.h*f;
      }
      const sx0=h.includes("e")?"e":h.includes("w")?"w":"c",sy0=h.includes("s")?"s":h.includes("n")?"n":"c";
      let nl,nt;
      if(e.altKey){nl=cx0-w/2;nt=cy0-hh/2}
      else{nl=sx0==="e"?b.x:sx0==="w"?b.x+b.w-w:cx0-w/2;nt=sy0==="s"?b.y:sy0==="n"?b.y+b.h-hh:cy0-hh/2}
      S.nameAdj[id]={sw:w/L.W,sh:hh/L.H,dx:nl+w/2-(p.x+L.W/2),dy:nt+hh/2-(p.y+p.it.extra+L.H/2)};
    }
    apply(p);overlay(P.s);
  });
  const end=e=>{if(drag){drag=null;try{svg.releasePointerCapture(e.pointerId)}catch(_){}}};
  svg.addEventListener("pointerup",end);svg.addEventListener("pointercancel",end);
  svg.addEventListener("dblclick",e=>{
    const t=e.target;if(t.classList&&t.classList.contains("nm")){const id=t.dataset.id;delete S.nameAdj[id];const p=item(id);apply(p);overlay(curScale())}
  });
}
function pageSVG(pg,lay,opts){
  const pm=pg.pm,ri=rotInfo(pg.landscape?lay.rot:0,pm.w,pm.h);
  const svg=sv("svg",{viewBox:"0 0 "+ri.W+" "+ri.H});
  svg.style.width="100%";svg.style.maxWidth=(ri.W>ri.H?"560px":"400px");svg.style.height="auto";
  svg.appendChild(sv("rect",{x:0,y:0,width:ri.W,height:ri.H,fill:"#fffefb"}));
  const root=sv("g",{transform:ri.matrix});
  root.appendChild(sv("rect",{x:lay.mg,y:lay.mg,width:pm.w-2*lay.mg,height:pm.h-2*lay.mg,fill:"none",stroke:"#cfc5b2","stroke-width":.2,"stroke-dasharray":"0.8 1.6"}));
  pg.items.forEach(p=>{
    const nf=nameFin(p),wrap=sv("g",{transform:nameTf(nf)});wrap.dataset.nm=p.it.n.id;
    wrap.appendChild(nameGroup(p.it.L,p.it.s,p.x,p.y+p.it.extra,opts.guides));root.appendChild(wrap);
    if(opts.edit&&!S.auto){const hr=sv("rect",{x:nf.x,y:nf.y,width:nf.w,height:nf.h,fill:"transparent",class:"nm"});hr.dataset.id=p.it.n.id;hr.style.cursor="move";root.appendChild(hr)}
    if(p.it.g){const im=sv("image",crownImageAttrs(p));im.setAttribute("href",S.crown.src);
      if(opts.edit){im.setAttribute("class","crown");im.dataset.id=p.it.n.id;im.style.cursor="move"}root.appendChild(im)}
  });
  svg.appendChild(root);
  if(opts.edit){crownEditor(svg,root,pg);if(!S.auto)nameEditor(svg,root,pg)}
  return svg;
}
/*PSD-START*/
function buildPsd(W,H,layers,dpi,rgba){
  const parts=[];let total=0;
  const push=a=>{parts.push(a);total+=a.length};
  const u16=v=>{push(Uint8Array.of((v>>8)&255,v&255))};
  const u32=v=>{push(Uint8Array.of((v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255))};
  const str=s=>{const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i)&255;push(a)};
  const pas=name=>{
    let n=name.replace(/[^\x20-\x7e]/g,"_").slice(0,31)||"Layer";
    const len=1+n.length,pad=(4-len%4)%4;const a=new Uint8Array(len+pad);a[0]=n.length;for(let i=0;i<n.length;i++)a[i+1]=n.charCodeAt(i);return a;
  };
  const planes=(data,w,h,n)=>{const out=[];for(let c=0;c<n;c++){const p=new Uint8Array(w*h);for(let i=0,j=c;i<w*h;i++,j+=4)p[i]=data[j];out.push(p)}return out};
  // header
  str("8BPS");u16(1);push(new Uint8Array(6));u16(3);u32(H);u32(W);u16(8);u16(3);
  u32(0); // colour mode data
  // image resources: resolution info
  u32(28);str("8BIM");u16(0x03ED);u16(0);u32(16);u32(Math.round(dpi*65536));u16(1);u16(1);u32(Math.round(dpi*65536));u16(1);u16(1);
  if(layers.length){
    const names=layers.map(l=>pas(l.name));
    const unis=layers.map(l=>{const s=l.name,n=s.length,len=4+2*n,a=new Uint8Array(len+(4-len%4)%4);a[0]=n>>>24;a[1]=(n>>>16)&255;a[2]=(n>>>8)&255;a[3]=n&255;for(let i=0;i<n;i++){const c=s.charCodeAt(i);a[4+2*i]=c>>8;a[5+2*i]=c&255}return a});
    let recLen=0,chanLen=0;
    layers.forEach((l,i)=>{recLen+=16+2+24+12+4+8+names[i].length+12+unis[i].length;chanLen+=4*(2+l.w*l.h)});
    let infoLen=2+recLen+chanLen;const padInfo=infoLen%2;infoLen+=padInfo;
    u32(4+infoLen+4);
    u32(infoLen);u16(layers.length);
    layers.forEach((l,i)=>{
      u32(l.top>>>0);u32(l.left>>>0);u32((l.top+l.h)>>>0);u32((l.left+l.w)>>>0);
      u16(4);
      [0,1,2,65535].forEach(id=>{u16(id);u32(2+l.w*l.h)});
      str("8BIM");str("norm");push(Uint8Array.of(255,0,0,0));
      u32(8+names[i].length+12+unis[i].length);u32(0);u32(0);push(names[i]);str("8BIM");str("luni");u32(unis[i].length);push(unis[i]);
    });
    layers.forEach(l=>{
      const pl=planes(l.rgba,l.w,l.h,4);
      pl.forEach(p=>{u16(0);push(p)});
    });
    if(padInfo)push(new Uint8Array(1));
    u32(0);
  }else u32(0);
  // merged image
  u16(0);
  planes(rgba,W,H,3).forEach(p=>push(p));
  const out=new Uint8Array(total);let o=0;parts.forEach(a=>{out.set(a,o);o+=a.length});return out;
}
/*PSD-END*/
const PSNAMES={"Arial":["ArialMT","Arial-BoldMT","Arial-ItalicMT","Arial-BoldItalicMT"],"Times New Roman":["TimesNewRomanPSMT","TimesNewRomanPS-BoldMT","TimesNewRomanPS-ItalicMT","TimesNewRomanPS-BoldItalicMT"],"Courier New":["CourierNewPSMT","CourierNewPS-BoldMT","CourierNewPS-ItalicMT","CourierNewPS-BoldItalicMT"],"Verdana":["Verdana","Verdana-Bold","Verdana-Italic","Verdana-BoldItalic"],"Tahoma":["Tahoma","Tahoma-Bold","Tahoma","Tahoma-Bold"],"Georgia":["Georgia","Georgia-Bold","Georgia-Italic","Georgia-BoldItalic"],"Calibri":["Calibri","Calibri-Bold","Calibri-Italic","Calibri-BoldItalic"],"Impact":["Impact","Impact","Impact","Impact"],"Trebuchet MS":["TrebuchetMS","TrebuchetMS-Bold","TrebuchetMS-Italic","TrebuchetMS-BoldItalic"],"Comic Sans MS":["ComicSansMS","ComicSansMS-Bold","ComicSansMS","ComicSansMS-Bold"],"Segoe UI":["SegoeUI","SegoeUI-Bold","SegoeUI-Italic","SegoeUI-BoldItalic"],"Nirmala UI":["NirmalaUI","NirmalaUI-Bold","NirmalaUI","NirmalaUI-Bold"],"Latha":["Latha","Latha-Bold","Latha","Latha-Bold"]};
function psName(fam,bold,italic){
  const faces=(S.localFaces||[]).filter(f=>f.family===fam&&f.postscriptName);
  if(faces.length){
    const want=bold&&italic?/bold.*(italic|oblique)|(italic|oblique).*bold/i:bold?/^bold$/i:italic?/^(italic|oblique)$/i:/^(regular|normal|book|roman|medium)$/i;
    const f=faces.find(x=>want.test(x.style))||faces[0];return f.postscriptName;
  }
  const k=(bold?1:0)+(italic?2:0);
  if(PSNAMES[fam])return PSNAMES[fam][k];
  const base=fam.replace(/\s+/g,"");
  return k===0?base:base+"-"+(k===1?"Bold":k===2?"Italic":"BoldItalic");
}
function buildSheetPsd(pg,lay,dpi){
  const pxmm=dpi/25.4,pm=pg.pm,rot=exportRot(pg,lay),ri=rotInfo(rot,pm.w,pm.h);
  const Wp=Math.round(ri.W*pxmm),Hp=Math.round(ri.H*pxmm);
  const comp=document.createElement("canvas");comp.width=Wp;comp.height=Hp;
  const cx=comp.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,Wp,Hp);
  const layers=[];
  const addLayer=(name,x,y,wmm,hmm,draw,txt)=>{
    const w=Math.max(1,Math.round(wmm*pxmm)),h=Math.max(1,Math.round(hmm*pxmm));
    const base=document.createElement("canvas");base.width=w;base.height=h;draw(base.getContext("2d"),w,h);
    const odd=rot%2===1,rw=odd?h:w,rh=odd?w:h;
    const rc=document.createElement("canvas");rc.width=rw;rc.height=rh;const c=rc.getContext("2d");
    const T=[[1,0,0,1,0,0],[0,1,-1,0,h,0],[-1,0,0,-1,w,h],[0,-1,1,0,0,w]][rot];
    c.setTransform(T[0],T[1],T[2],T[3],T[4],T[5]);c.drawImage(base,0,0);
    let X,Y;
    if(rot===0){X=x;Y=y}else if(rot===1){X=pm.h-(y+hmm);Y=x}else if(rot===2){X=pm.w-(x+wmm);Y=pm.h-(y+hmm)}else{X=y;Y=pm.w-(x+wmm)}
    const left=Math.round(X*pxmm),top=Math.round(Y*pxmm);
    cx.drawImage(rc,left,top);
    const lay0={name,left,top,w:rw,h:rh,rgba:c.getImageData(0,0,rw,rh).data};
    if(txt){
      const mp=(px,py)=>rot===0?[px,py]:rot===1?[pm.h-py,px]:rot===2?[pm.w-px,pm.h-py]:[py,pm.w-px];
      const o=mp(txt.x,txt.y);
      lay0.text={str:txt.str,fam:txt.fam,bold:txt.bold,italic:txt.italic,color:txt.color,size:txt.size*pxmm,hs:txt.hs,track:txt.track,
        m:[[1,0,0,1],[0,1,-1,0],[-1,0,0,-1],[0,-1,1,0]][rot],tx:o[0]*pxmm,ty:o[1]*pxmm};
    }
    layers.push(lay0);
  };
  pg.items.forEach((p,i)=>{
    const L=p.it.L,num=String(i+1).padStart(2,"0");
    const nf=nameFin(p);
    addLayer(num+" "+p.it.n.text,nf.x,nf.y,nf.w,nf.h,(c,w,h)=>{c.setTransform(w/L.W,0,0,h/L.H,0,0);drawNameCanvas(c,L,p.it.s,0,0)},
      {str:L.text,fam:p.it.s.family,bold:p.it.s.bold,italic:p.it.s.italic,color:p.it.s.color,x:nf.x+(L.x0-L.g.minX*L.sx)*nf.sw,y:nf.y+L.base*nf.sh,size:REF*L.sy*nf.sh,hs:(L.sx*nf.sw)/(L.sy*nf.sh),track:Math.round((p.it.s.spacing||0)*10)});
    if(p.it.g&&S.crown.canvas){
      const g=crownFin(p);
      addLayer("Crown "+num,p.x+g.x,p.y+g.y,g.bw,g.bh,(c,w,h)=>{c.translate(w/2,h/2);c.rotate(-ANG);c.drawImage(S.crown.canvas,-g.cw*pxmm/2,-g.ch*pxmm/2,g.cw*pxmm,g.ch*pxmm)});
    }
  });
  const comp4=cx.getImageData(0,0,Wp,Hp);
  if(!S.psdInfo)S.psdInfo={text:0,err:""};
  if(!window.agPsd)S.psdInfo.err="ag-psd.js did not load";
  if(window.agPsd){
    try{
      const col=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||"#000000");const v=m?parseInt(m[1],16):0;return {r:v>>16&255,g:v>>8&255,b:v&255}};
      const kids=layers.map(l=>{
        const o={name:l.name,left:l.left,top:l.top,imageData:{width:l.w,height:l.h,data:new Uint8ClampedArray(l.rgba)}};
        if(l.text){const t=l.text;
          o.text={text:t.str,transform:t.m.concat([t.tx,t.ty]),orientation:"horizontal",antiAlias:"sharp",
            style:{font:{name:psName(t.fam,t.bold,t.italic)},fontSize:t.size,horizontalScale:t.hs,tracking:t.track,fillColor:col(t.color),autoKerning:true,fauxBold:false,fauxItalic:false},
            paragraphStyle:{justification:"left"}};}
        return o;
      });
      const res={horizontalResolution:dpi,horizontalResolutionUnit:"PPI",widthUnit:"Inches",verticalResolution:dpi,verticalResolutionUnit:"PPI",heightUnit:"Inches"};
      const buf=agPsd.writePsd({width:Wp,height:Hp,imageData:{width:Wp,height:Hp,data:comp4.data},imageResources:{resolutionInfo:res},children:kids},{generateThumbnail:false});
      S.psdInfo.text+=kids.filter(k=>k.text).length;
      return new Uint8Array(buf);
    }catch(e){S.psdInfo.err=(e&&e.message)||String(e);console.warn("Editable text layers failed, using plain layers",e)}
  }
  return buildPsd(Wp,Hp,layers,dpi,comp4.data);
}
async function loadAllUsedFonts(){
  const items=computeLayout().pages.reduce((a,p)=>a.concat(p.items),[]);
  const seen=new Set(),jobs=[];
  items.forEach(p=>{const s=p.it.s,k=fontKey(s)+s.family;if(seen.has(k))return;seen.add(k);
    if(document.fonts&&document.fonts.load)jobs.push(document.fonts.load(fontKey(s)+cssFam(s.family),"Aa").catch(()=>{}))});
  await Promise.all(jobs);measureCache.clear();
}
const fontObjCache=new Map();
async function fontObj(family,bold,italic){
  const key=family+"|"+bold+"|"+italic;if(fontObjCache.has(key))return fontObjCache.get(key);
  let f=null;
  try{const buf=await getFontBuffer(family,bold,italic);if(buf&&window.opentype)f=opentype.parse(buf.slice(0))}catch(e){f=null}
  fontObjCache.set(key,f);return f;
}
async function sheetSVG(pg,lay,stat){
  const pm=pg.pm,ri=rotInfo(exportRot(pg,lay),pm.w,pm.h);const out=[];
  out.push('<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+fmt(ri.W,3)+'mm" height="'+fmt(ri.H,3)+'mm" viewBox="0 0 '+fmt(ri.W,3)+' '+fmt(ri.H,3)+'">\n');
  out.push('<rect width="'+fmt(ri.W,3)+'" height="'+fmt(ri.H,3)+'" fill="#ffffff"/>\n<g transform="'+ri.matrix+'">\n');
  let i=0;
  for(const p of pg.items){
    i++;const L=p.it.L,s=p.it.s;
    const font=await fontObj(s.family,s.bold,s.italic);
    const nf=nameFin(p),tx=nf.x+(L.x0-L.g.minX*L.sx)*nf.sw,ty=nf.y+L.base*nf.sh;
    const outline=s.style==="outline";
    const paint=outline?'fill="none" stroke="'+s.color+'" stroke-width="'+(REF*0.02)+'"':'fill="'+s.color+'"';
    out.push('<g id="name-'+i+'"><title>'+esc(p.it.n.text)+'</title><g transform="translate('+fmt(tx,4)+' '+fmt(ty,4)+') scale('+fmt(L.sx*nf.sw,5)+' '+fmt(L.sy*nf.sh,5)+')">');
    if(font&&!/[^\u0000-\u024F]/.test(L.text)){
      stat.curves++;
      let d="";L.g.chars.forEach(c=>{if(c.ch.trim())d+=font.getPath(c.ch,c.x,0,REF).toPathData(2)});
      out.push('<path d="'+d+'" '+paint+'/>');
    }else{
      stat.live++;
      L.g.chars.forEach(c=>{if(c.ch.trim())out.push('<text x="'+fmt(c.x,2)+'" y="0" font-family="'+esc(cssFam(s.family))+'" font-size="'+REF+'" font-weight="'+(s.bold?700:400)+'" font-style="'+(s.italic?"italic":"normal")+'" '+paint+'>'+esc(c.ch)+'</text>')});
    }
    out.push('</g>');
    if(p.it.g&&S.crown.src){const a=crownImageAttrs(p);out.push('<image id="crown-'+i+'" x="'+fmt(a.x,4)+'" y="'+fmt(a.y,4)+'" width="'+fmt(a.width,4)+'" height="'+fmt(a.height,4)+'" preserveAspectRatio="none" transform="'+a.transform+'" xlink:href="'+S.crown.src+'" href="'+S.crown.src+'"/>')}
    out.push('</g>\n');
  }
  out.push('</g>\n</svg>\n');
  return out.join("");
}

/* ---------- user interface ---------- */
function parseLines(text){return text.replace(/^﻿/,"").split(/\r?\n/).map(l=>l.trim()).filter(Boolean).slice(0,1000)}
function setNames(lines){S.crownAdj={};S.selCrown=null;S.nameAdj={};S.selName=null;S.names=lines.map(t=>typeof t==="string"?{id:uid++,text:t,size:null}:{id:uid++,text:t.text,size:t.size||null});render()}

function fontInstalled(f){
  try{
    const c=document.createElement("canvas").getContext("2d"),t="mmmmmmmmmmlliWwQ@#8";
    for(const b of ["monospace","serif","sans-serif"]){
      c.font="72px "+b;const w0=c.measureText(t).width;
      c.font='72px "'+f.replace(/"/g,"")+'", '+b;if(c.measureText(t).width!==w0)return true;
    }
  }catch(e){}
  return !!S.uploaded[f]||S.localFaces.some(x=>x.family===f);
}
function fillFonts(){
  const sel=$("font"),q=($("fontSearch").value||"").trim().toLowerCase();
  sel.innerHTML="";
  let list=S.fonts.includes(S.set.family)?S.fonts:[S.set.family].concat(S.fonts);
  if(q)list=list.filter(f=>f.toLowerCase().includes(q));
  list.forEach(f=>{const o=el("option",{value:f},f);o.style.fontFamily='"'+f.replace(/"/g,"")+'", sans-serif';sel.appendChild(o)});
  const raw=($("fontSearch").value||"").trim();
  if(q&&!list.length){sel.appendChild(el("option",{value:raw},"Use \u201c"+raw+"\u201d as the font name"))}
  sel.size=q?Math.min(8,Math.max(2,sel.options.length)):1;
  if(Array.from(sel.options).some(o=>o.value===S.set.family))sel.value=S.set.family;
  const note=$("fontNote");
  note.textContent="";
}
function useFont(f){
  if(!f)return;
  S.set.family=f;measureCache.clear();
  if(!S.fonts.includes(f)&&fontInstalled(f)){S.fonts=S.fonts.concat([f]).sort((a,b)=>a.localeCompare(b));fillTamilFonts()}
  const note=$("fontNote");
  note.textContent="";
  const done=()=>{measureCache.clear();render()};
  if(document.fonts&&document.fonts.load){document.fonts.load('700 200px "'+f.replace(/"/g,"")+'"',"Aa").then(done,done)}
  render();
}
const normFam=f=>f.toLowerCase().replace(/[\s\-_]/g,"");
function resolveFam(f){
  if(!f||S.fonts.includes(f))return f;
  const k=normFam(f),m=S.fonts.find(x=>normFam(x)===k);
  return m||f;
}
function probeStmzh(){
  const out=[];
  for(let i=1;i<=286;i++){
    const n=String(i).padStart(3,"0");
    for(const v of ["STMZH-"+n,"STMZH - "+n,"STMZH "+n,"STMZH"+n])if(fontInstalled(v)){out.push(v);break}
  }
  return out;
}
function setFontList(list){
  S.fonts=Array.from(new Set(list.concat(Object.keys(S.uploaded),["Arial"]))).sort((a,b)=>a.localeCompare(b));
  measureCache.clear();fillFonts();fillTamilFonts();
}
const TAMIL_PREF=["Latha","Nirmala UI","Noto Sans Tamil","InaiMathi","Vijaya","Tamil Sangam MN","Arial Unicode MS"];
const LEGACY_TAMIL=/sen\s*t?h?amil|senthamizh|stmzh/i;
function fillTamilFonts(){
  const sel=$("tamilFont");sel.innerHTML="";
  const q=($("tamilSearch").value||"").trim().toLowerCase();
  sel.appendChild(el("option",{value:""},"Same as the font above"));
  const inst=S.fonts.filter(f=>STMZH_FONT.test(f)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
  const have=new Set(inst.map(normFam));
  const all=inst.slice();
  for(let i=1;i<=286;i++){const g="STMZH-"+String(i).padStart(3,"0");if(!have.has(normFam(g)))all.push(g)}
  TAMIL_PREF.filter(f=>S.fonts.includes(f)).forEach(f=>all.push(f));
  if(S.tamilFont&&!all.includes(S.tamilFont))all.push(S.tamilFont);
  all.filter(f=>!q||f.toLowerCase().includes(q)||f===S.tamilFont).forEach(f=>{const o=el("option",{value:f},f);o.style.fontFamily='"'+f.replace(/"/g,"")+'", sans-serif';sel.appendChild(o)});
  if(!S.tamilTouched)S.tamilFont=inst.find(f=>normFam(f)==="stmzh007")||inst[0]||(TAMIL_PREF.find(f=>S.fonts.includes(f))||"");
  sel.value=S.tamilFont;
  tamilNote();
}
function tamilNote(){$("tamilNote").textContent=""}
$("tamilSearch").addEventListener("input",fillTamilFonts);
$("tamilFont").addEventListener("change",e=>{S.tamilFont=e.target.value;S.tamilTouched=true;measureCache.clear();tamilNote();const fam=resolveFam(S.tamilFont);if(fam&&document.fonts&&document.fonts.load){const dn=()=>{measureCache.clear();render()};document.fonts.load("700 200px \""+fam.replace(/"/g,"")+"\"","Aa").then(dn,dn)}render()});
$("font").addEventListener("change",e=>{useFont(e.target.value);if(!$("fontSearch").value)fillFonts()});
$("font").addEventListener("click",e=>{if(e.target.tagName==="OPTION"&&$("font").size>1)useFont(e.target.value)});
$("tamilStyle").addEventListener("change",e=>{const v=e.target.value;S.tamilStyle={bold:v==="bold"||v==="bolditalic",italic:v==="italic"||v==="bolditalic"};measureCache.clear();
  const f=resolveFam(S.tamilFont||S.set.family),done=()=>{measureCache.clear();render()};
  if(document.fonts&&document.fonts.load)document.fonts.load((S.tamilStyle.italic?"italic ":"")+(S.tamilStyle.bold?"700 ":"400 ")+'200px "'+f.replace(/"/g,"")+'"',"Aa").then(done,done);
  render()});
$("fontStyle").addEventListener("change",e=>{const v=e.target.value;S.set.bold=v==="bold"||v==="bolditalic";S.set.italic=v==="italic"||v==="bolditalic";measureCache.clear();
  const f=S.set.family,done=()=>{measureCache.clear();render()};
  if(document.fonts&&document.fonts.load)document.fonts.load((S.set.italic?"italic ":"")+(S.set.bold?"700 ":"400 ")+'200px "'+f.replace(/"/g,"")+'"',"Aa").then(done,done);
  render()});
$("fontSearch").addEventListener("input",()=>{fillFonts()});
$("fontSearch").addEventListener("keydown",e=>{
  if(e.key==="Enter"){e.preventDefault();const o=$("font").options[0];if(o){$("font").value=o.value;useFont(o.value)}}
  if(e.key==="Escape"){$("fontSearch").value="";fillFonts()}
});
$("btnAllFonts").addEventListener("click",async()=>{
  const note=$("fontNote");
  if(!window.queryLocalFonts)return;
  try{
    S.localFaces=await window.queryLocalFonts();stmzhSeen.clear();
    setFontList(Array.from(new Set(S.localFaces.map(f=>f.family))));
    note.textContent="";
  }catch(e){}
});

function num(id,fn){$(id).addEventListener("input",e=>{const v=parseFloat(e.target.value);if(isFinite(v)&&v>0){fn(v);render()}})}
num("gapIn",v=>S.sheet.gap=v);
$("paper").addEventListener("change",e=>{S.sheet.size=e.target.value;syncPaper();render()});
num("paperW",v=>S.sheet.w=v);num("paperH",v=>S.sheet.h=v);
function syncPaper(){
  const c=S.sheet.size==="Custom";$("customPaper").hidden=!c;
  const [w,h]=paperBaseMM();$("paperDims").textContent="";
}
/* ---------- crown ---------- */
function setCrown(src,custom){
  let w=src.naturalWidth||src.width,h=src.naturalHeight||src.height;
  const sc=Math.min(1,1200/Math.max(w,h));w=Math.max(1,Math.round(w*sc));h=Math.max(1,Math.round(h*sc));
  const cv=document.createElement("canvas");cv.width=w;cv.height=h;const c=cv.getContext("2d");c.drawImage(src,0,0,w,h);
  const d=c.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    if(d[i+3]>8&&765-(d[i]+d[i+1]+d[i+2])>30){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  }
  if(x1<0)return false;
  const tw=x1-x0+1,th=y1-y0+1;
  const out=document.createElement("canvas");out.width=tw;out.height=th;out.getContext("2d").drawImage(cv,x0,y0,tw,th,0,0,tw,th);
  S.crown.canvas=out;S.crown.src=out.toDataURL("image/png");S.crown.aspect=tw/th;S.crown.custom=!!custom;
  return true;
}
function syncCrown(){
  const b=$("crownBtn");b.setAttribute("aria-pressed",S.crown.on);b.textContent=S.crown.on?"CROWN ON":"CROWN OFF";
  $("crownReset").hidden=!S.crown.custom;$("crownBox").hidden=!S.crown.on;
}
$("crownAdjReset").addEventListener("click",()=>{S.crownAdj={};render()});
$("crownBtn").addEventListener("click",()=>{S.crown.on=!S.crown.on;syncCrown();render()});
$("crownFile").addEventListener("change",e=>{
  const f=e.target.files[0];if(!f)return;
  if(f.type!=="image/png"&&!/\.png$/i.test(f.name)){status("Please upload the crown as a PNG file.",true);e.target.value="";return}
  const r=new FileReader();
  r.onload=()=>{
    const im=new Image();
    im.onload=()=>{
      if(setCrown(im,true)){$("crownNote").textContent="";S.crown.on=true;syncCrown();render()}
      else status("That crown image looks empty. Use a PNG with a visible crown.",true);
    };
    im.onerror=()=>status("Could not read that image. Use a PNG file.",true);
    im.src=String(r.result);
  };
  r.readAsDataURL(f);e.target.value="";
});
const CROWN_SVG='<svg xmlns="http://www.w3.org/2000/svg" width="600" height="380" viewBox="0 0 300 190"><g fill="#000"><circle cx="22" cy="40" r="17"/><circle cx="150" cy="22" r="19"/><circle cx="278" cy="40" r="17"/><path d="M30 55 L100 120 L150 45 L200 120 L270 55 L255 160 L45 160 Z"/><rect x="52" y="172" width="196" height="14"/></g><path d="M60 128 H240" stroke="#fff" stroke-width="9" fill="none"/></svg>';
function loadDefaultCrown(){
  const im=new Image();
  im.onload=()=>{setCrown(im,false);$("crownNote").textContent="";syncCrown();render()};
  im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(CROWN_SVG);
}
$("crownReset").addEventListener("click",()=>{loadDefaultCrown()});
$("rotate").addEventListener("click",()=>{S.sheet.q=(S.sheet.q+1)%4;render()});

$("pasteBtn").addEventListener("click",()=>{
  const t=$("pasteBox").value;
  if(!t.trim()){status("Paste your names first.",true);return}
  const res=cleanNames(t.split(/\r?\n/));
  if(!res.names.length){status("No names found in the pasted text.",true);return}
  setNames(res.names);$("fileName").textContent="";status(res.names.length+" names loaded.");
});
$("fileIn").addEventListener("change",async e=>{
  const f=e.target.files[0];if(!f)return;
  const ext=(f.name.split(".").pop()||"").toLowerCase();
  status("Reading "+f.name+"…");
  try{
    let items;
    if(ext==="docx")items=await readDocx(f);
    else if(ext==="pdf")items=await readPdf(f);
    else if(ext==="doc"||ext==="rtf"){status("Old Word files can't be read. Save it as .docx in Word and try again.",true);e.target.value="";return}
    else items=(await f.text()).replace(/^﻿/,"").split(/\r?\n/);
    const res=cleanNames(items);
    if(!res.names.length){status("No names found in "+f.name+".",true);e.target.value="";return}
    setNames(res.names);
    $("fileName").textContent=f.name;
    status(res.names.length+" names loaded.");
  }catch(err){status("Could not read "+f.name+": "+err.message,true)}
  e.target.value="";
});
function syncCase(){$("caseUpper").checked=S.set.style==="upper";$("caseTitle").checked=S.set.style==="title"}
$("caseUpper").addEventListener("change",e=>{S.set.style=e.target.checked?"upper":"regular";syncCase();measureCache.clear();render()});
$("caseTitle").addEventListener("change",e=>{S.set.style=e.target.checked?"title":"regular";syncCase();measureCache.clear();render()});
$("sizeMode").addEventListener("change",e=>{S.auto=e.target.value==="auto";S.selName=null;$("sizeEdit").hidden=S.auto;measureCache.clear();render()});
function buildSizeEdit(){
  const tb=$("rulesBody");tb.innerHTML="";let prev=0;
  SIZE_RULES.forEach((r,i)=>{
    const tr=el("tr");
    tr.appendChild(el("td",null,r[0]===Infinity?(prev+1)+" +":(prev+1)+" - "+r[0]));
    [1,2].forEach(k=>{
      const td=el("td"),inp=el("input",{type:"number",min:"0.2",step:"0.05",value:String(r[k])});
      inp.addEventListener("input",()=>{const v=parseFloat(inp.value);if(v>0){SIZE_RULES[i][k]=v;measureCache.clear();render()}});
      td.appendChild(inp);tr.appendChild(td);
    });
    tb.appendChild(tr);prev=r[0];
  });
}
buildSizeEdit();
$("sizeReset").addEventListener("click",()=>{SIZE_DEFAULT.forEach((r,i)=>{SIZE_RULES[i][1]=r[1];SIZE_RULES[i][2]=r[2]});buildSizeEdit();measureCache.clear();render()});


function render(){
  
  const lay=computeLayout();const host=$("pagesHost");
  let sc=host.parentElement;while(sc&&sc!==document.body&&!(sc.scrollHeight>sc.clientHeight+1&&/auto|scroll/.test(getComputedStyle(sc).overflowY)))sc=sc.parentElement;
  const keepTop=sc?sc.scrollTop:0,keepLeft=sc?sc.scrollLeft:0,keepH=host.offsetHeight;
  if(keepH)host.style.minHeight=keepH+"px";
  host.innerHTML="";
  const n=lay.pages.length;
  let info=S.names.length+" names · "+n+" sheet"+(n===1?"":"s");
  if(n)info+=" ("+lay.nP+" portrait, "+lay.nL+" landscape)";
  if(S.sheet.q)info+=" · landscape sheets rotated "+(S.sheet.q*90)+"°";
  if(S.crown.on&&S.crown.canvas)info+=" · crown on: 3 names per portrait sheet, 2 per landscape sheet";
  $("sheetInfo").textContent=S.names.length?info:"";
  const sm=$("sizeSummary");sm.innerHTML="";
  if(S.names.length){
    {
      const groups=new Map();
      S.names.forEach(nm=>{const r=nm.size?ruleForSize(nm.size):ruleFor(nm.text),k=fmt(r[1]-crownCut())+" × "+r[2]+" in";groups.set(k,(groups.get(k)||0)+1)});
      Array.from(groups.entries()).forEach(([k,c])=>sm.appendChild(el("span",{class:"chip"},k+" · "+c+(c===1?" name":" names"))));
    }
  }
  $("layoutWarn").textContent=lay.tooBig.length?"Too big for the sheet: "+lay.tooBig.slice(0,5).join(", ")+(lay.tooBig.length>5?"…":"")+". Make the names smaller or the paper larger.":"";
  lay.pages.forEach((pg,i)=>{
    const w=el("div",{class:"pagewrap"});
    w.appendChild(pageSVG(pg,lay,{guides:true,edit:true}));
    w.appendChild(el("div",{class:"cap"},"Sheet "+(i+1)+" of "+n+" · "+(pg.landscape?"landscape":"portrait")+" · "+pg.count+" names"));
    host.appendChild(w);
    const sv0=w.querySelector("svg");if(sv0)sv0.dispatchEvent(new CustomEvent("crownsel"));
  });
  host.style.minHeight="";
  if(sc){sc.scrollTop=keepTop;sc.scrollLeft=keepLeft}
}

/* ---------- download ---------- */
async function getDownloads(){
  try{
    if(typeof claude==="undefined")return null;
    return await Promise.race([claude.use("downloads"),new Promise(r=>setTimeout(()=>r(null),5000))]);
  }catch(e){return null}
}
/* save through claude.ai when possible, otherwise use a normal browser download */
async function saveFile(filename,blob){
  const dl=await getDownloads();
  if(dl){
    try{await dl.save({filename,data:blob});return "saved"}
    catch(e){if(e&&e.code==="declined")throw e}
  }
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");a.href=url;a.download=filename;a.style.display="none";
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),120000);
  return "browser";
}
let busy=false;
function updateNote(){$("expNote").textContent=""}
$("expFmt").addEventListener("change",updateNote);
$("btnZip").addEventListener("click",async()=>{
  if(busy)return;
  const f=$("expFmt").value,dpi=200;
  if(!S.names.length){status("Upload a names file first.",true);return}
  busy=true;$("btnZip").disabled=true;
  try{
    if(f==="cdr"&&!S.localFaces.length&&window.queryLocalFonts){try{S.localFaces=await window.queryLocalFonts();stmzhSeen.clear()}catch(e){}}
    if(!window.JSZip){status("The zip library did not load. Check your internet connection and reload.",true);return}
    status("Please wait…");await loadAllUsedFonts();
    S.psdInfo={text:0,err:""};
    const lay=computeLayout();const n=lay.pages.length,pad=Math.max(2,String(n).length);
    const nm=i=>"sheet-"+String(i+1).padStart(pad,"0");
    const zip=new JSZip();const stat={curves:0,live:0};
    if(f==="cdr"){try{await loadScript("https://cdnjs.cloudflare.com/ajax/libs/opentype.js/1.3.4/opentype.min.js")}catch(e){}}
    for(let i=0;i<n;i++){
      status("Building sheet "+(i+1)+" of "+n+"…");await new Promise(r=>setTimeout(r,0));
      if(f==="psd")zip.file(nm(i)+".psd",buildSheetPsd(lay.pages[i],lay,dpi),{compression:"DEFLATE",compressionOptions:{level:3}});
      else zip.file(nm(i)+".svg",await sheetSVG(lay.pages[i],lay,stat));
    }
    if(f==="cdr")zip.file("READ ME.txt","Each sheet is a vector file at true size.\nIn CorelDRAW choose File > Open, select the .svg file, then File > Save As to store it as .cdr.\nEvery name is its own group.\n"+(stat.live?"Some names are live text because the font file was not available to the browser. Install that font before opening, or press 'Load all fonts from this computer' in the app and download again to get curves.\n":""));
    status("Compressing…");
    const blob=await zip.generateAsync({type:"blob"});
    const how=await saveFile("name-sheets-"+(f==="cdr"?"cdr":"psd")+".zip",blob);
    if(f==="psd"&&S.psdInfo.err){status("Saved, but names are NOT editable text: "+S.psdInfo.err+". Make sure ag-psd.js is in the same folder as index.html, then try again.",true);return}
    if(f==="psd"&&how==="saved"){status("Saved "+n+" sheet"+(n>1?"s":"")+". "+S.psdInfo.text+" names are editable text layers.");return}
    status(how==="saved"?"Saved "+n+" sheet"+(n>1?"s":"")+" in the ZIP file.":"Download started for "+n+" sheet"+(n>1?"s":"")+".");
  }catch(e){status(e&&e.code==="declined"?"Download cancelled.":"Download failed: "+((e&&(e.message||e.code))||"unknown error"),true)}
  finally{busy=false;$("btnZip").disabled=false}
});

/* ---------- start ---------- */
setFontList(detectInstalled().concat(probeStmzh()));
syncPaper();updateNote();
syncCase();syncCrown();loadDefaultCrown();
setNames(["BALA","HEYASH","RIYO","KAVIN"]);

if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{measureCache.clear();schedule()});
})();
