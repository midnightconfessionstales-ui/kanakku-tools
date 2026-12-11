/* Small astronomy helper for Kerala calendar tools (Meeus formulas, Lahiri ayanamsa). Accuracy ~ a few minutes for nakshatra times. */
const Astro=(function(){
const R=Math.PI/180,n=x=>((x%360)+360)%360,s=x=>Math.sin(x*R);
const NAK=[["Ashwathi","അശ്വതി"],["Bharani","ഭരണി"],["Karthika","കാർത്തിക"],["Rohini","രോഹിണി"],["Makayiram","മകയിരം"],["Thiruvathira","തിരുവാതിര"],["Punartham","പുണർതം"],["Pooyam","പൂയം"],["Ayilyam","ആയില്യം"],["Makam","മകം"],["Pooram","പൂരം"],["Uthram","ഉത്രം"],["Atham","അത്തം"],["Chithira","ചിത്തിര"],["Chothi","ചോതി"],["Vishakham","വിശാഖം"],["Anizham","അനിഴം"],["Thrikketta","തൃക്കേട്ട"],["Moolam","മൂലം"],["Pooradam","പൂരാടം"],["Uthradam","ഉത്രാടം"],["Thiruvonam","തിരുവോണം"],["Avittam","അവിട്ടം"],["Chathayam","ചതയം"],["Pooruruttathi","പൂരുരുട്ടാതി"],["Uthrattathi","ഉത്രട്ടാതി"],["Revathi","രേവതി"]];
const RASHI=[["Medam","മേടം"],["Edavam","ഇടവം"],["Mithunam","മിഥുനം"],["Karkidakam","കർക്കടകം"],["Chingam","ചിങ്ങം"],["Kanni","കന്നി"],["Thulam","തുലാം"],["Vrischikam","വൃശ്ചികം"],["Dhanu","ധനു"],["Makaram","മകരം"],["Kumbham","കുംഭം"],["Meenam","മീനം"]];
const T=ms=>(ms/864e5+2440587.5-2451545)/36525;
function sun(ms){const t=T(ms),L0=280.46646+36000.76983*t,M=357.52911+35999.05029*t;
 const C=(1.914602-0.004817*t)*s(M)+(0.019993-0.000101*t)*s(2*M)+0.000289*s(3*M);return n(L0+C-0.00569-0.00478*s(125.04-1934.136*t))}
function moon(ms){const t=T(ms),L=218.3164477+481267.88123421*t,D=297.8501921+445267.1114034*t,M=357.5291092+35999.0502909*t,Mp=134.9633964+477198.8675055*t,F=93.272095+483202.0175233*t,E=1-0.002516*t;
 const l=6288774*s(Mp)+1274027*s(2*D-Mp)+658314*s(2*D)+213618*s(2*Mp)-185116*E*s(M)-114332*s(2*F)+58793*s(2*D-2*Mp)+57066*E*s(2*D-M-Mp)+53322*s(2*D+Mp)+45758*E*s(2*D-M)-40923*E*s(M-Mp)-34720*s(D)-30383*E*s(M+Mp)+15327*s(2*D-2*F)-12528*s(Mp+2*F)+10980*s(Mp-2*F)+10675*s(4*D-Mp)+10034*s(3*Mp)+8548*s(4*D-2*Mp)-7888*E*s(2*D+M-Mp)-6766*E*s(2*D+M)-5163*s(D-Mp)+4987*E*s(D+M)+4036*E*s(2*D-M+Mp);
 return n(L+l/1e6-0.00478*s(125.04-1934.136*t))}
const ayan=ms=>23.8531+1.3969*T(ms);
const sid=(f,ms)=>n(f(ms)-ayan(ms));
const nakIdx=ms=>Math.floor(sid(moon,ms)/(360/27));
// find when f(ms) crosses a boundary between t0 and t1 (bisection on index change)
function edge(idx,t0,t1){for(let k=0;k<40;k++){const m=(t0+t1)/2;if(idx(m)===idx(t0))t0=m;else t1=m}return t1}
function nakSpan(ms){const i=nakIdx(ms),H=36e5;let a=ms,b=ms;while(nakIdx(a-H)===i)a-=H;while(nakIdx(b+H)===i)b+=H;return{i,start:edge(nakIdx,a-H,a),end:edge(nakIdx,b,b+H)}}
function tithi(ms){const e=n(moon(ms)-sun(ms));return Math.floor(e/12)}
// IST helpers
const IST=330*6e4;const istDate=(y,m,d,h=0,mi=0)=>Date.UTC(y,m,d,h,mi)-IST;
const fmt=ms=>{const d=new Date(ms+IST);return d.toISOString().slice(0,16).replace("T"," ")};
const time=ms=>{const d=new Date(ms+IST);let h=d.getUTCHours(),m=d.getUTCMinutes();const ap=h>=12?"PM":"AM";h=h%12||12;return h+":"+String(m).padStart(2,"0")+" "+ap};
const day=ms=>{const d=new Date(ms+IST);return d.getUTCDate()+" "+["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getUTCMonth()]};
// Malayalam (solar) month & date for a civil day (IST). Rule: month starts on the day of sankranti if it falls before ~13:30 IST, else next day.
const sign=ms=>Math.floor(sid(sun,ms)/30);
function mlDate(y,m,d){const ref=istDate(y,m,d,13,30),sg=sign(ref);
 // walk back to the start day of this sign
 let k=0;while(sign(istDate(y,m,d-k-1,13,30))===sg&&k<32)k++;
 const g=new Date(Date.UTC(y,m,d)),gm=g.getUTCMonth(),ke=g.getUTCFullYear()-((gm>=8||(gm===7&&sg===4))?824:825);
 return{month:sg,date:k+1,ke}}
return{NAK,RASHI,sun,moon,sid,nakIdx,nakSpan,tithi,istDate,fmt,time,day,mlDate,sign};
})();
