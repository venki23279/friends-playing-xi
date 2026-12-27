// Friends Playing XI games: Chess, Ludo, Tic-tac-toe, Four in a row.
var GSEL=-1,GPROMO=null,GID=null,GBUSY=false;
var COL=["Red","Green","Yellow","Blue"],HEX=["#D9453A","#2F9E5B","#E5A917","#2F7FD0"];
/* ---- chess: square 0 = a8 ---- */
function chNew(){return{b:"rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR",t:0,c:"KQkq",ep:-1,h:0,last:null}}
function chSide(p){return p==="."?-1:p===p.toUpperCase()?0:1}
var CHD={n:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};CHD.q=CHD.k=CHD.b.concat(CHD.r);
function chHit(b,sq,by){var x=sq%8,y=sq>>3;function at(a,c){return a>=0&&a<8&&c>=0&&c<8?b[c*8+a]:null}
function is(p,t){return p&&chSide(p)===by&&p.toLowerCase()===t}
var pr=by===0?1:-1;if(is(at(x-1,y+pr),"p")||is(at(x+1,y+pr),"p"))return true;
if(CHD.n.some(function(d){return is(at(x+d[0],y+d[1]),"n")})||CHD.q.some(function(d){return is(at(x+d[0],y+d[1]),"k")}))return true;
return CHD.q.some(function(d){var diag=d[0]&&d[1];for(var i=1;i<8;i++){var p=at(x+d[0]*i,y+d[1]*i);if(p===null)return false;if(p!==".")return is(p,"q")||is(p,diag?"b":"r")}return false})}
function chCheck(s,side){return chHit(s.b,s.b.indexOf(side===0?"K":"k"),1-side)}
function chApply(s,m){var b=s.b.split(""),f=m[0],t=m[1],p=b[f],k=p.toLowerCase(),cap=b[t]!==".",side=s.t;
b[t]=p;b[f]=".";if(k==="p"&&t===s.ep){b[t+(side===0?8:-8)]=".";cap=true}
if(k==="p"&&(t<8||t>55))b[t]=side===0?(m[2]||"q").toUpperCase():(m[2]||"q");
if(k==="k"&&Math.abs(t-f)===2){var rf=t>f?f+3:f-4,rt=t>f?f+1:f-1;b[rt]=b[rf];b[rf]="."}
var c=s.c;if(k==="k")c=c.replace(side===0?/[KQ]/g:/[kq]/g,"");[[63,"K"],[56,"Q"],[7,"k"],[0,"q"]].forEach(function(r){if(f===r[0]||t===r[0])c=c.replace(r[1],"")});
return{b:b.join(""),t:1-side,c:c,ep:k==="p"&&Math.abs(t-f)===16?(f+t)/2:-1,h:k==="p"||cap?0:s.h+1,last:[f,t]}}
function chMoves(s){var out=[],b=s.b,side=s.t;
function add(f,t){if((b[f]==="P"||b[f]==="p")&&(t<8||t>55))"qrbn".split("").forEach(function(q){out.push([f,t,q])});else out.push([f,t])}
for(var f=0;f<64;f++){if(chSide(b[f])!==side)continue;var k=b[f].toLowerCase(),x=f%8,y=f>>3;
if(k==="p"){var d=side===0?-1:1,n=f+8*d;if(b[n]==="."){add(f,n);if(y===(side===0?6:1)&&b[n+8*d]===".")add(f,n+8*d)}
[-1,1].forEach(function(dx){var a=x+dx;if(a<0||a>7)return;var t=n+dx;if(chSide(b[t])===1-side||t===s.ep)add(f,t)});continue}
CHD[k].forEach(function(d){for(var i=1;i<8;i++){var a=x+d[0]*i,c=y+d[1]*i;if(a<0||a>7||c<0||c>7)break;var t=c*8+a;if(chSide(b[t])===side)break;out.push([f,t]);if(b[t]!=="."||k==="n"||k==="k")break}});
if(k==="k"&&f===(side===0?60:4)&&!chHit(b,f,1-side)){var R=side===0?"R":"r";
if(s.c.indexOf(side===0?"K":"k")>=0&&b[f+1]==="."&&b[f+2]==="."&&b[f+3]===R&&!chHit(b,f+1,1-side))out.push([f,f+2]);
if(s.c.indexOf(side===0?"Q":"q")>=0&&b[f-1]==="."&&b[f-2]==="."&&b[f-3]==="."&&b[f-4]===R&&!chHit(b,f-1,1-side))out.push([f,f-2])}}
return out.filter(function(m){return!chCheck(chApply(s,m),side)})}
function chEnd(s){if(!chMoves(s).length)return chCheck(s,s.t)?1-s.t:-1;if(s.h>=100||/^(k|K|[bnBN])$/.test(s.b.replace(/[.kK]/g,"")||"k"))return -1;return null}
/* ---- ludo ---- */
var LP=[[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],[13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]];
var LSAFE=[0,8,13,21,26,34,39,47],LYARD=[[1,1],[10,1],[10,10],[1,10]];
function ldColor(n,i){return n===2?[0,2][i]:i}
function ldNew(n){var p=[];for(var i=0;i<n;i++)p.push([-1,-1,-1,-1]);return{n:n,p:p,t:0,d:0,six:0,note:"",win:null}}
function ldCan(s,k){var x=s.p[s.t][k];if(!s.d)return false;if(x<0)return s.d===6;return x+s.d<=56}
function ldNext(s){s.t=(s.t+1)%s.n;s.six=0;s.d=0}
function ldAct(st,a,rnd){var s=JSON.parse(JSON.stringify(st));
if(a==="roll"){if(s.d)return null;s.d=rnd||1+Math.floor(Math.random()*6);s.last=s.d;s.r=(s.r||0)+1;var who=COL[ldColor(s.n,s.t)];s.note=who+" rolled "+s.d;
if(s.d===6&&++s.six===3){s.note+=". Three sixes, turn lost";ldNext(s);return s}
if(![0,1,2,3].some(function(k){return ldCan(s,k)})){s.note+=". No move";if(s.d===6)s.d=0;else ldNext(s)}return s}
var k=Number(a.slice(2));if(!ldCan(s,k))return null;var me_=s.p[s.t],x=me_[k],to=x<0?0:x+s.d,again=s.d===6;me_[k]=to;
if(to<=50){var abs=(to+13*ldColor(s.n,s.t))%52;if(LSAFE.indexOf(abs)<0)s.p.forEach(function(q,i){if(i===s.t)return;q.forEach(function(y,j){if(y>=0&&y<=50&&(y+13*ldColor(s.n,i))%52===abs){q[j]=-1;again=true;s.note+=". Captured!"}})})}
if(to===56){again=true;s.note+=". Token home!"}
if(me_.every(function(y){return y===56})){s.win=s.t;s.d=0;return s}
if(again)s.d=0;else ldNext(s);return s}
function ldXY(n,i,pos,k){var c=ldColor(n,i);if(pos<0){var y=LYARD[c];return[y[0]+(k%2)*2+.5+.5,y[1]+(k>>1)*2+.5+.5]}
if(pos<=50){var q=LP[(pos+13*c)%52];return[q[0]+.5,q[1]+.5]}
if(pos<56){var h=pos-50;var H=[[h,7],[7,h],[14-h,7],[7,14-h]][c];return[H[0]+.5,H[1]+.5]}
return[[6.6,7.5],[7.5,6.6],[8.4,7.5],[7.5,8.4]][c]}
var DSEEN={},DT=0;
var PIPS={1:[4],2:[2,6],3:[2,4,6],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},DTURN={1:"",2:"rotateX(-90deg)",3:"rotateY(-90deg)",4:"rotateY(90deg)",5:"rotateX(90deg)",6:"rotateY(180deg)"},DSIDE={1:"",2:"rotateX(90deg)",3:"rotateY(90deg)",4:"rotateY(-90deg)",5:"rotateX(-90deg)",6:"rotateY(180deg)"};
function die3d(s){var n=s.d||s.last||6,k=s.r||0;if(GID in DSEEN&&DSEEN[GID]!==k){DT=Date.now();sfx("roll")}DSEEN[GID]=k;var ms=Date.now()-DT,spin=ms<900;
var faces=[1,2,3,4,5,6].map(function(f){return'<span class="face'+(f===1?' one':'')+'" style="transform:'+DSIDE[f]+' translateZ(31px)">'+[0,1,2,3,4,5,6,7,8].map(function(c){return'<i'+(PIPS[f].indexOf(c)>=0?' class="p"':'')+'></i>'}).join("")+'</span>'}).join("");
return'<span class="scene" data-face="'+n+'"><span class="tumble'+(spin?' spin':'')+'"'+(spin?' style="animation-delay:-'+ms+'ms"':'')+'><span class="cube" style="transform:rotateX(-9deg) rotateY(-11deg) '+DTURN[n]+'">'+faces+'</span></span></span>'}
if(typeof document!=="undefined"&&document.head&&document.createElement){var st=document.createElement("style");st.textContent=".ghd{display:flex;justify-content:space-between;align-items:center;gap:8px}.ghd h1{margin:0 0 8px}.tok{transition:left .15s ease,top .15s ease}.tok.walk{z-index:3;animation:hop .17s ease-in-out infinite;opacity:1}@keyframes hop{50%{margin-top:-7px}}.ludo .tok{width:7.6%;aspect-ratio:3/4;background:none;border:0;border-radius:0;box-shadow:none;outline:0;padding:0;opacity:1;transform:translate(-50%,-64%)}.ludo .tok svg{display:block;width:100%}.ludo .tok.can{width:10.5%;z-index:3;animation:bob .7s ease-in-out infinite;filter:drop-shadow(0 0 3px #000) drop-shadow(0 0 2px #fff)}@keyframes bob{50%{margin-top:-5px}}.ludo .tok.walk{animation:hop .17s ease-in-out infinite}.splash{position:absolute;transform:translate(-50%,-50%);font-size:34px;pointer-events:none;z-index:4;animation:boom .65s ease-out both}@keyframes boom{0%{scale:.2;opacity:1}60%{scale:1.6;opacity:1}100%{scale:2;opacity:0}}.dicebar .die{width:96px;height:96px;display:flex;align-items:center;justify-content:center;opacity:1;filter:none}.dicebar .die:disabled{filter:saturate(.3) brightness(.92)}.dicebar .die.go{animation:dpulse 1.1s ease-in-out infinite}.scene{display:block;width:62px;height:62px;perspective:320px}.tumble,.cube{display:block;position:relative;width:62px;height:62px;transform-style:preserve-3d}.tumble.spin{animation:dspin .9s cubic-bezier(.2,.7,.3,1) both}.face{position:absolute;inset:0;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:7px;border-radius:12px;background:linear-gradient(145deg,#fff 55%,#d9d5cc);border:1px solid #b9b4a8;box-shadow:inset 0 0 6px rgba(0,0,0,.12);backface-visibility:hidden}.face i{place-self:center;width:11px;height:11px;border-radius:50%}.face i.p{background:radial-gradient(circle at 35% 30%,#555,#0b0b0b 70%)}.face.one i.p{width:18px;height:18px;background:radial-gradient(circle at 35% 30%,#ff7a6b,#b3170c 75%)}@keyframes dspin{0%{transform:translateY(0) rotateX(0) rotateY(0) rotateZ(0)}40%{transform:translateY(-34px) rotateX(420deg) rotateY(300deg) rotateZ(120deg)}78%{transform:translateY(0) rotateX(690deg) rotateY(700deg) rotateZ(360deg)}88%{transform:translateY(-8px) rotateX(720deg) rotateY(720deg) rotateZ(360deg)}100%{transform:translateY(0) rotateX(720deg) rotateY(720deg) rotateZ(360deg)}}@keyframes dpulse{50%{transform:scale(1.1)}}@media (prefers-reduced-motion:reduce){.tumble.spin,.dicebar .die.go{animation:none}}";document.head.appendChild(st)}
function pawnSvg(c){return'<svg viewBox="0 0 30 40" aria-hidden="true"><ellipse cx="15" cy="36" rx="12" ry="3.5" fill="rgba(0,0,0,.25)"/><path d="M5 35q0-17 10-17t10 17q-10 4-20 0z" fill="'+c+'" stroke="#10231d" stroke-width="2"/><circle cx="15" cy="14" r="10" fill="#FFD98A" stroke="#10231d" stroke-width="2"/><path d="M5 12Q6 2 15 2t10 10q-10 3-20 0z" fill="'+c+'" stroke="#10231d" stroke-width="2" stroke-linejoin="round"/><circle cx="11.5" cy="16" r="1.7" fill="#10231d"/><circle cx="18.5" cy="16" r="1.7" fill="#10231d"/><path d="M11.5 19.5q3.5 3 7 0" fill="none" stroke="#10231d" stroke-width="1.6" stroke-linecap="round"/></svg>'}
function ldSvg(){var h='<svg viewBox="0 0 15 15" class="ldb"><rect width="15" height="15" fill="#fff"/>';
[[0,0],[9,0],[9,9],[0,9]].forEach(function(p,c){h+='<rect x="'+p[0]+'" y="'+p[1]+'" width="6" height="6" fill="'+HEX[c]+'"/><rect x="'+(p[0]+1)+'" y="'+(p[1]+1)+'" width="4" height="4" rx=".5" fill="#fff"/>'});
LP.forEach(function(q,i){var s=i%13===0?HEX[i/13]:"#fff";h+='<rect x="'+q[0]+'" y="'+q[1]+'" width="1" height="1" fill="'+s+'" stroke="#8a9a90" stroke-width=".04"/>';if(LSAFE.indexOf(i)>=0)h+='<text x="'+(q[0]+.5)+'" y="'+(q[1]+.78)+'" font-size=".8" text-anchor="middle" fill="#8a9a90">★</text>'});
for(var i=1;i<=5;i++)[[i,7],[7,i],[14-i,7],[7,14-i]].forEach(function(p,c){h+='<rect x="'+p[0]+'" y="'+p[1]+'" width="1" height="1" fill="'+HEX[c]+'" stroke="#fff" stroke-width=".04"/>'});
["6,6 6,9 7.5,7.5","6,6 9,6 7.5,7.5","9,6 9,9 7.5,7.5","6,9 9,9 7.5,7.5"].forEach(function(p,c){h+='<polygon points="'+p+'" fill="'+HEX[c]+'"/>'});return h+'</svg>'}
/* ---- sound, vibration and token walking ---- */
var SND=true,ANIM=null,DPOS={},GSEEN={},STEP=170;try{SND=localStorage.getItem("fpxi-snd")!=="0"}catch(e){}
function tone(f,at,dur,type,vol,to){var c=window.AC,o=c.createOscillator(),v=c.createGain(),t=c.currentTime+at;o.type=type||"sine";o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);v.gain.setValueAtTime(vol||.1,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(v);v.connect(c.destination);o.start(t);o.stop(t+dur)}
function sfx(n){if(!SND)return;try{if(window.AC){if(n==="roll")[0,.09,.17,.26,.36,.48,.63,.74].forEach(function(t,i){tone(180+(i*97)%260,t,.045,"square",.07)});
else if(n==="step")tone(620,0,.07,"triangle",.12);else if(n==="move"){tone(330,0,.1,"triangle",.14);tone(440,.06,.08,"triangle",.08)}
else if(n==="cap"){tone(700,0,.35,"sawtooth",.12,90);tone(120,.3,.2,"square",.12)}else if(n==="home"){[523,659,784].forEach(function(f,i){tone(f,i*.09,.18,"triangle",.14)})}
else if(n==="win"){[523,659,784,1047,784,1047].forEach(function(f,i){tone(f,i*.13,.22,"triangle",.15)})}}
var p={roll:[20,60,20,60,40],move:25,cap:[90,40,120],home:[40,40,40],win:[100,50,100,50,250]}[n];if(p&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
function ldEnd(a){return(a.path.length-1)*STEP}
function ldTrack(s){var now=JSON.stringify(s.p),prev=DPOS[GID];DPOS[GID]=now;if(!prev||prev===now)return;var old=JSON.parse(prev),mv=null,caps=[];
s.p.forEach(function(q,i){q.forEach(function(y,k){var x=old[i]?old[i][k]:y;if(x===y)return;if(y<0)caps.push({i:i,k:k,from:x});else mv={i:i,k:k,from:x,to:y}})});if(!mv)return;
var path=[mv.from];if(mv.from<0)path.push(mv.to);else for(var v=mv.from+1;v<=mv.to;v++)path.push(v);
if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches){sfx(caps.length?"cap":mv.to===56?"home":"move");return}
ANIM={id:GID,i:mv.i,k:mv.k,path:path,caps:caps,t0:Date.now(),step:0,hit:false,home:mv.to===56};setTimeout(ldTick,30)}
function ldPos(i,k,pos){var a=ANIM;if(!a||a.id!==GID)return pos;var el=Date.now()-a.t0;if(i===a.i&&k===a.k)return a.path[Math.min(a.path.length-1,Math.floor(el/STEP))];var c=a.caps.filter(function(c){return c.i===i&&c.k===k})[0];return c&&el<ldEnd(a)?c.from:pos}
function ldPlaces(s){var out=[],seen={};s.p.forEach(function(arr,i){arr.forEach(function(pos,k){var xy=ldXY(s.n,i,ldPos(i,k,pos),k),key=xy.join(),off=seen[key]||0;seen[key]=off+1;out.push({i:i,k:k,pos:pos,left:((xy[0]+off*.18)/15*100)+"%",top:((xy[1]-off*.18)/15*100)+"%"})})});return out}
function ldTick(){var a=ANIM;if(!a)return;var g=GAMES.filter(function(x){return x.id===a.id})[0],el=Date.now()-a.t0,end=ldEnd(a),here=view==="game"&&GID===a.id&&g,idx=Math.min(a.path.length-1,Math.floor(el/STEP));
if(!here){ANIM=null;return}
if(idx>a.step){a.step=idx;sfx("step")}
if(el>=end&&!a.hit){a.hit=true;if(a.caps.length){sfx("cap");draw()}else if(a.home)sfx("home")}
if(el>=end+(a.caps.length?650:0)){ANIM=null;draw();return}
ldPlaces(g.state).forEach(function(p){var e=document.querySelector("#tk"+p.i+p.k);if(e&&e.style){e.style.left=p.left;e.style.top=p.top}});setTimeout(ldTick,40)}
function gfx(g){var s=g.state,key=g.status+"|"+(s&&s.b||""),old=GSEEN[g.id];GSEEN[g.id]=key;if(old===undefined||old===key)return;var parts=old.split("|");
if(g.status==="done"&&parts[0]==="playing"){setTimeout(function(){sfx("win")},g.type==="ludo"?900:250);if(g.type==="ludo")return}
if(s&&s.b&&parts[1]&&parts[1]!==s.b){var n=function(b){return b.replace(/\./g,"").length};sfx(g.type==="chess"&&n(s.b)<n(parts[1])?"cap":"move")}}
/* ---- tic-tac-toe and four in a row ---- */
function lineWin(b,w,h,need){for(var y=0;y<h;y++)for(var x=0;x<w;x++){var p=b[y*w+x];if(p===".")continue;var D=[[1,0],[0,1],[1,1],[1,-1]];for(var d=0;d<4;d++){for(var i=1;i<need;i++){var a=x+D[d][0]*i,c=y+D[d][1]*i;if(a<0||a>=w||c<0||c>=h||b[c*w+a]!==p)break}if(i===need)return Number(p)}}return b.indexOf(".")<0?-1:null}
/* ---- common ---- */
var GAMEDEF={chess:{name:"Chess",ico:"♞",min:2,max:2,who:["White","Black"]},ludo:{name:"Ludo",ico:"🎲",min:2,max:4},ttt:{name:"Tic-tac-toe",ico:"❌",min:2,max:2,who:["✕","◯"]},four:{name:"Four in a row",ico:"🔴",min:2,max:2,who:["Red","Yellow"]}};
function gInit(type,n){return type==="chess"?chNew():type==="ludo"?ldNew(n):{b:".".repeat(type==="ttt"?9:42),t:0,win:null}}
function gPlay(type,s,a){ // returns {s,winner} or null if the move is not allowed
if(type==="ludo"){var n=ldAct(s,a);return n&&{s:n,winner:n.win}}
if(type==="chess"){var p=a.split("-"),m=chMoves(s).filter(function(m){return m[0]===+p[0]&&m[1]===+p[1]&&(!m[2]||m[2]===(p[2]||"q"))})[0];if(!m)return null;var ns=chApply(s,m);return{s:ns,winner:chEnd(ns)}}
var i=+a,b=s.b.split("");if(type==="four"){for(var r=5;r>=0&&b[r*7+i]!==".";r--);if(r<0)return null;i=r*7+i}if(b[i]!==".")return null;b[i]=String(s.t);b=b.join("");return{s:{b:b,t:1-s.t,win:null},winner:type==="ttt"?lineWin(b,3,3,3):lineWin(b,7,6,4)}}
function gSeatName(g,i){var d=GAMEDEF[g.type],tag=g.type==="ludo"?COL[ldColor(g.state?g.state.n:g.seats.length,i)]:d.who[i];return(g.seats[i]?nm(g.seats[i]):"Waiting…")+" · "+tag}
function gList(){var mine=GAMES.filter(function(g){return g.group_id===gid}).sort(function(a,b){return String(a.created_at)<String(b.created_at)?1:-1});
var h='<h3 class="sec">Start a game</h3><div class="gtiles">'+Object.keys(GAMEDEF).map(function(k){var d=GAMEDEF[k];return'<div class="card gtile"><div class="gico">'+d.ico+'</div><b>'+d.name+'</b><button class="btn" data-a="xn" data-v="'+k+'">With friends</button><button class="btn alt" data-a="xl" data-v="'+k+'">This phone</button></div>'}).join("")+'</div>';
if(mine.length)h+='<h3 class="sec">Games</h3>'+mine.slice(0,10).map(function(g){var d=GAMEDEF[g.type],turn=g.status==="playing"&&g.seats[g.state.t]===me.id;return'<button class="card mini gc" data-a="xo" data-v="'+esc(g.id)+'"><div class="gico">'+d.ico+'</div><div class="pcb"><div class="pct">'+d.name+'</div><div class="meta">'+esc(g.seats.filter(Boolean).map(nm).filter(function(v,i,a){return a.indexOf(v)===i}).join(", "))+'</div><span class="chip'+(turn?' soon':g.status==="done"?' done':'')+'">'+(g.status==="done"?"Finished":g.status==="waiting"?"Waiting for players":turn?"Your turn":"In play")+'</span></div></button>'}).join("");return h}
function sGame(){var g=GAMES.filter(function(x){return x.id===GID})[0],back=head()+'<button class="link" data-a="gt" data-v="games">← All games</button>';if(!g)return back+'<div class="card meta">This game was removed.</div>';
gfx(g);var d=GAMEDEF[g.type],s=g.state,turn=g.status==="playing"&&g.seats[s.t]===me.id,seated=g.seats.indexOf(me.id)>=0,free=g.seats.indexOf(null)>=0;
var h=back+'<div class="ghd"><h1 style="font-size:28px">'+d.ico+' '+d.name+'</h1><button class="btn alt" data-a="xq" aria-pressed="'+SND+'">'+(SND?"🔊 Sound on":"🔇 Sound off")+'</button></div><div class="players">'+g.seats.map(function(u,i){return'<span class="pl'+(g.status==="playing"&&s.t===i?' on':'')+'"'+(g.type==="ludo"?' style="border-color:'+HEX[ldColor(s?s.n:g.seats.length,i)]+'"':'')+'>'+esc(gSeatName(g,i))+'</span>'}).join("")+'</div>';
if(g.status==="waiting"){var joined=g.seats.filter(Boolean).length;h+='<div class="card"><div class="meta">Friends in this group can open Games and join.</div><div class="row">'+(!seated&&free?'<button class="btn" data-a="xj">Join game</button>':'')+(seated&&g.type==="ludo"&&joined>=2?'<button class="btn" data-a="xs">Start with '+joined+' players</button>':'')+'</div></div>'}
else{var status=g.status==="done"?(g.winner===-1?"It’s a draw":"🏆 "+esc(nm(g.seats[g.winner]))+" wins ("+(g.type==="ludo"?COL[ldColor(s.n,g.winner)]:d.who[g.winner])+")"):turn?"Your turn":"Waiting for "+esc(nm(g.seats[s.t]));
if(g.type==="chess"&&g.status==="playing"&&chCheck(s,s.t))status+=" · Check!";h+='<div class="note">'+status+'</div>'+gBoard(g,turn&&!GBUSY)}
if(g.created_by===me.id||isAdm(g.group_id))h+='<div class="row"><button class="btn alt danger" data-a="xd">Delete game</button></div>';return h}
function gBoard(g,turn){var s=g.state,t=g.type,h="";
if(t==="chess"){var flip=g.seats[1]===me.id&&g.seats[0]!==me.id,legal=turn&&GSEL>=0?chMoves(s).filter(function(m){return m[0]===GSEL}).map(function(m){return m[1]}):[],G_={k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟\uFE0E"},NAME={k:"king",q:"queen",r:"rook",b:"bishop",n:"knight",p:"pawn"};
for(var i=0;i<64;i++){var q=flip?63-i:i,p=s.b[q];h+='<button class="sq'+(((q>>3)+q)%2?' dk':'')+(q===GSEL?' sel':'')+(legal.indexOf(q)>=0?' can':'')+(s.last&&s.last.indexOf(q)>=0?' last':'')+'" data-a="xm" data-v="'+q+'" aria-label="'+"abcdefgh"[q%8]+(8-(q>>3))+(p==="."?'':' '+(chSide(p)?'black ':'white ')+NAME[p.toLowerCase()])+'"'+(turn?'':' disabled')+'>'+(p==="."?'':'<span class="pc'+chSide(p)+'">'+G_[p.toLowerCase()]+'</span>')+'</button>'}
h='<div class="chess">'+h+'</div>';if(GPROMO)h+='<div class="card"><b>Promote to</b><div class="row">'+["q","r","b","n"].map(function(x){return'<button class="btn alt" data-a="xp" data-v="'+x+'">'+G_[x]+' '+NAME[x]+'</button>'}).join("")+'</div></div>';return h}
if(t==="ludo"){ldTrack(s);var toks=ldPlaces(s).map(function(p){var c=HEX[ldColor(s.n,p.i)],can=turn&&!ANIM&&p.i===s.t&&ldCan(s,p.k),walk=ANIM&&ANIM.id===GID&&ANIM.i===p.i&&ANIM.k===p.k;return'<button id="tk'+p.i+p.k+'" class="tok'+(can?' can':'')+(walk?' walk':'')+'" style="left:'+p.left+';top:'+p.top+'" data-a="xm" data-v="m:'+p.k+'" aria-label="'+COL[ldColor(s.n,p.i)]+' player '+(p.k+1)+'"'+(can?'':' disabled')+'>'+pawnSvg(c)+'</button>'}).join("");
if(ANIM&&ANIM.id===GID){var late=Date.now()-ANIM.t0-ldEnd(ANIM);if(late>=0)toks+=ANIM.caps.map(function(c){var xy=ldXY(s.n,c.i,c.from,c.k);return'<span class="splash" aria-hidden="true" style="left:'+(xy[0]/15*100)+'%;top:'+(xy[1]/15*100)+'%;animation-delay:-'+late+'ms">💥</span>'}).join("")}
h='<div class="ludo">'+ldSvg()+toks+'</div><div class="meta" style="text-align:center">'+esc(s.note||"Roll a 6 to bring a token out")+'</div>';
if(g.status==="playing"){var roll=turn&&!s.d;h+='<div class="dicebar"><button class="die'+(roll?' go':'')+'" data-a="xm" data-v="roll" aria-label="Roll dice"'+(roll?'':' disabled')+'>'+die3d(s)+'</button>'+'</div>'+(turn?'<div class="meta" style="text-align:center"><b>'+(roll?'Tap the dice to roll':'You got '+s.d+'. Tap a bouncing player to move')+'</b></div>':'')}return h}
if(t==="ttt"){for(var i=0;i<9;i++)h+='<button class="tt" data-a="xm" data-v="'+i+'" aria-label="Square '+(i+1)+'"'+(turn&&s.b[i]==="."?'':' disabled')+'>'+(s.b[i]==="0"?"✕":s.b[i]==="1"?"◯":"")+'</button>';return'<div class="tttg">'+h+'</div>'}
for(var i=0;i<42;i++)h+='<button class="fr'+(s.b[i]==="."?'':' f'+s.b[i])+'" data-a="xm" data-v="'+(i%7)+'" aria-label="Column '+(i%7+1)+'"'+(turn?'':' disabled')+'></button>';return'<div class="four">'+h+'</div>'}
function gOpen(id){GID=id;GSEL=-1;GPROMO=null;view="game";draw();window.scrollTo(0,0)}
function gSave(g,patch){var v=g.version,old={},k;patch.version=v+1;for(k in patch){old[k]=g[k];g[k]=patch[k]}GBUSY=true;draw();
sb.from("games").update(patch).eq("id",g.id).eq("version",v).select().then(chk).then(function(r){GBUSY=false;if(!r.data||!r.data.length){for(k in old)g[k]=old[k];err="The game changed on another phone. Try again."}return load(true)}).catch(function(e){GBUSY=false;for(k in old)g[k]=old[k];fail(e)})}
function ldAuto(r){var s=r.s,can=[0,1,2,3].filter(function(k){return ldCan(s,k)});if(!can.length||can.some(function(k){return s.p[s.t][k]!==s.p[s.t][can[0]]}))return r;var n=ldAct(s,"m:"+can[0]);return n?{s:n,winner:n.win}:r}
function gameAct(a,v,t){if(a==="xq"){SND=!SND;try{localStorage.setItem("fpxi-snd",SND?"1":"0")}catch(e){}if(SND)sfx("move");return draw()}
var g=GAMES.filter(function(x){return x.id===GID})[0];
if(a==="xo")return gOpen(v);
if(a==="xn"||a==="xl"){var d=GAMEDEF[v],local=a==="xl",n=local?2:d.max,seats=[me.id];while(seats.length<n)seats.push(local?me.id:null);
sb.from("games").insert({group_id:gid,type:v,seats:seats,state:local?gInit(v,n):null,status:local?"playing":"waiting"}).select().single().then(chk).then(function(r){GID=r.data.id;GSEL=-1;view="game";return load(true)}).catch(fail);return}
if(!g)return;
if(a==="xj"){var s2=g.seats.slice(),i=s2.indexOf(null);if(i<0||s2.indexOf(me.id)>=0)return;s2[i]=me.id;var full=s2.indexOf(null)<0;return gSave(g,{seats:s2,status:full?"playing":"waiting",state:full?gInit(g.type,s2.length):null})}
if(a==="xs"){var s3=g.seats.filter(Boolean);if(s3.length<2)return;return gSave(g,{seats:s3,status:"playing",state:gInit(g.type,s3.length)})}
if(a==="xd"){if(!t.dataset.c){t.dataset.c="1";t.textContent="Tap again to delete";return}sb.from("games").delete().eq("id",g.id).then(chk).then(function(){view="group";gtab="games";return load(true)}).catch(fail);return}
if(g.status!=="playing"||g.seats[g.state.t]!==me.id||GBUSY)return;
var act=v;
if(a==="xp"){if(!GPROMO)return;act=GPROMO+"-"+v;GPROMO=null}
else if(g.type==="chess"){var q=+v;if(chSide(g.state.b[q])===g.state.t){GSEL=GSEL===q?-1:q;GPROMO=null;return draw()}
var ms=chMoves(g.state).filter(function(m){return m[0]===GSEL&&m[1]===q});if(!ms.length)return;if(ms[0][2]){GPROMO=GSEL+"-"+q;return draw()}act=GSEL+"-"+q}
var r=gPlay(g.type,g.state,act);if(!r)return;GSEL=-1;if(g.type==="ludo"&&act==="roll"&&r.s.d)r=ldAuto(r);var patch={state:r.s};if(r.winner!==null&&r.winner!==undefined){patch.status="done";patch.winner=r.winner}gSave(g,patch)}
