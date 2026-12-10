(function(){
var C=window.OFFICE_CONFIG||{};
var TEAM=[
 {id:"karim",name:"كريم",role:"باك إند · وصال + SAN",icon:"🧔",color:"#c8f560"},
 {id:"laila",name:"ليلى",role:"فلاتر · تطبيق وصال",icon:"👩",color:"#81d4fa"},
 {id:"omar",name:"عمر",role:"مراجع وتستر",icon:"🕵️",color:"#ffb74d"},
 {id:"nour",name:"نور",role:"فيديو",icon:"🎬",color:"#ce93d8"},
 {id:"huda",name:"هدى",role:"محتوى وحالات",icon:"✍️",color:"#f48fb1"}
];
var LABEL={idle:"فاضي",working:"بيشتغل",done:"خلصت ✓"};
var state={};TEAM.forEach(function(a){state[a.id]={status:"idle",task:""}});
var logItems=[],sel=TEAM[0].id,db=null,user=null;
function $(i){return document.getElementById(i)}
function esc(s){var d=document.createElement("div");d.textContent=s==null?"":String(s);return d.innerHTML}
function render(){
 var n=TEAM.filter(function(a){return state[a.id].status==="working"}).length;
 $("count").textContent=TEAM.length+" موظفين · "+n+" شغال";$("dot").className="dot"+(n?" on":"");
 $("floor").innerHTML=TEAM.map(function(a){var s=state[a.id];return '<div class="desk '+s.status+'"><div class="tag">'+esc(a.name)+'<small>'+LABEL[s.status]+'</small></div><div class="person">'+a.icon+'</div><div class="table"></div></div>'}).join("");
 $("teamList").innerHTML=TEAM.map(function(a){var s=state[a.id];return '<div class="member '+s.status+'"><div class="av" style="background:'+a.color+'">'+esc(a.name[0])+'</div><div class="mi"><b>'+esc(a.name)+'</b><span>'+esc(a.role)+'</span>'+(s.task?'<br><span>'+esc(s.task)+'</span>':'')+'</div><span class="st '+s.status+'">'+LABEL[s.status]+'</span></div>'}).join("");
 $("log").innerHTML=logItems.length?logItems.map(function(l){return '<li><span>'+esc(l.text)+'</span><time>'+esc(l.time||"")+'</time></li>'}).join(""):'<li><span>مفيش حاجة لسه</span></li>';
 $("chips").innerHTML=TEAM.map(function(a){return '<button class="chip'+(a.id===sel?' sel':'')+'" data-id="'+a.id+'">'+esc(a.name)+' · '+esc(a.role.split(" · ")[0])+'</button>'}).join("");
 Array.prototype.forEach.call(document.querySelectorAll(".chip"),function(b){b.onclick=function(){sel=b.getAttribute("data-id");render()}});
}
function who(){return TEAM.filter(function(a){return a.id===sel})[0]}
function text(){return $("prompt").value.trim()}
$("wa").onclick=function(){
 var t=text();if(!t){$("prompt").focus();return}
 var m="مهمة لـ"+who().name+": "+t;
 var num=(C.whatsappNumber||"").replace(/\D/g,"");
 if(!num){$("note").textContent="رقم واتساب لسه مش متضبط.";return}
 window.open("https://wa.me/"+num+"?text="+encodeURIComponent(m),"_blank");
};
$("queue").onclick=function(){
 var t=text();if(!t||!db||!user)return;
 db.ref("tasks").push({agent:sel,title:t.slice(0,200),by:user.email,at:firebase.database.ServerValue.TIMESTAMP,status:"new"}).then(function(){$("prompt").value="";$("note").textContent="اتبعتت للطابور."}).catch(function(){$("note").textContent="مش مسموح. ادخل بحساب جوجل بتاعك."});
};
$("queue").disabled=true;
function init(){
 render();
 if(location.search.indexOf("demo")>-1){state.karim={status:"working",task:"مراجعة PR في الباك إند"};state.nour={status:"done",task:"فيديو قصير 28 ثانية"};logItems=[{text:"«كريم» بيشتغل على مراجعة PR",time:"10:52"},{text:"«نور» خلصت فيديو قصير",time:"10:48"}];$("conn").textContent="عرض تجريبي";render();return}
 if(!C.firebase||typeof firebase==="undefined"){return}
 firebase.initializeApp(C.firebase);db=firebase.database();
 db.ref(".info/connected").on("value",function(s){$("conn").textContent=s.val()?"متصل":"غير متصل"});
 db.ref("agents").on("value",function(s){var v=s.val()||{};TEAM.forEach(function(a){if(v[a.id])state[a.id]={status:v[a.id].status||"idle",task:v[a.id].task||""}});render()});
 db.ref("log").limitToLast(30).on("value",function(s){var a=[];s.forEach(function(c){a.unshift(c.val())});logItems=a;render()});
 firebase.auth().onAuthStateChanged(function(u){user=u;$("who").textContent=u?u.email:"";$("login").textContent=u?"خروج":"دخول بجوجل";$("queue").disabled=!(u&&u.email===C.ownerEmail)});
 $("login").onclick=function(){if(user){firebase.auth().signOut()}else{firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider())}};
}
init();
})();
