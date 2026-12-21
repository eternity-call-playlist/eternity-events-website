/* Optional device-local visitor greeting and rolling festival calendar, Asia/Kolkata.
Sources: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2333136
https://aphc.gov.in/docs/notification_1795678100_0.pdf
*/
(()=>{
"use strict";
const calendar=[
["2026-12-25","Christmas"],["2026-12-31","New Year's Eve"],
["2027-01-01","New Year"],["2027-01-14","Bhogi / Makar Sankranti / Magh Bihu"],["2027-01-15","Sankranti / Pongal"],["2027-01-16","Kanuma"],["2027-01-26","Republic Day"],
["2027-02-11","Vasant Panchami"],["2027-02-19","Shivaji Jayanti"],["2027-02-20","Guru Ravidas Jayanti"],
["2027-03-06","Maha Shivaratri"],["2027-03-10","Eid al-Fitr*"],["2027-03-22","Holika Dahan / Holi (regional)"],["2027-03-23","Holi"],["2027-03-26","Good Friday"],["2027-03-28","Easter"],
["2027-04-07","Ugadi / Gudi Padwa / Chaitra Navratri"],["2027-04-14","Vaisakhi / Vishu / Tamil New Year"],["2027-04-15","Ram Navami / Bahag Bihu"],["2027-04-19","Mahavir Jayanti"],["2027-05-17","Eid al-Adha / Bakrid*"],["2027-05-20","Buddha Purnima"],["2027-06-16","Muharram*"],["2027-07-05","Rath Yatra"],["2027-07-18","Guru Purnima"],
["2027-08-13","Varalakshmi Vratam"],["2027-08-15","Independence Day / Eid Milad-un-Nabi*"],["2027-08-17","Raksha Bandhan"],["2027-08-25","Janmashtami"],["2027-09-04","Ganesh Chaturthi"],["2027-09-12","Onam"],["2027-09-17","Vishwakarma Puja"],["2027-09-30","Mahalaya"],
["2027-10-02","Gandhi Jayanti"],["2027-10-06","Durga Puja / Dussehra festivities"],["2027-10-09","Vijayadashami / Dussehra"],["2027-10-18","Karwa Chauth"],["2027-10-28","Naraka Chaturdashi"],["2027-10-29","Diwali"],["2027-10-30","Govardhan Puja"],["2027-10-31","Bhai Dooj"],["2027-11-04","Chhath Puja"],["2027-11-14","Guru Nanak Jayanti"],["2027-12-25","Christmas"],["2027-12-31","New Year's Eve"]];
function todayIST(date=new Date()){const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);return ["year","month","day"].map(k=>p.find(x=>x.type===k).value).join("-")}
function upcoming(today=todayIST()){const events=calendar.slice(),y=Number(today.slice(0,4));for(let year=Math.max(y,2028);year<=Math.max(y+1,2028);year++){for(const [md,n] of [["01-01","New Year"],["01-26","Republic Day"],["08-15","Independence Day"],["10-02","Gandhi Jayanti"],["12-25","Christmas"],["12-31","New Year's Eve"]])events.push([year+"-"+md,n])}return events.filter(x=>x[0]>=today).sort((a,b)=>a[0].localeCompare(b[0])).slice(0,8)}
if(typeof module!=="undefined"&&module.exports){module.exports={upcoming,todayIST};if(typeof document==="undefined")return}
const $=id=>document.getElementById(id),key="ee-optional-visitor-v1",ttl=30*24*60*60*1000;
const ticker=$("ee-festival-mount");
if(ticker){
const list=$("ee-fes-list"),pause=$("ee-fes-pause"),media=window.matchMedia?.("(prefers-reduced-motion: reduce)");
let i=0,rows=[],day="",paused=Boolean(media?.matches),timer=null;
const format=d=>new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(d+"T00:00:00Z"));
function draw(){day=todayIST();rows=upcoming(day);i=0;list.style.transform="translateY(0)";list.replaceChildren();for(const [d,n] of rows){const li=document.createElement("li"),time=document.createElement("time"),span=document.createElement("span");time.dateTime=d;time.textContent=format(d);span.textContent=n;span.title=n;li.append(time,span);list.append(li)}pause.hidden=rows.length<2;pause.textContent=paused?"Play":"Pause"}
function tick(){if(document.visibilityState==="hidden")return;if(todayIST()!==day)draw();if(paused||rows.length<2||ticker.matches(":hover")||ticker.matches(":focus-within"))return;i=(i+1)%rows.length;list.style.transform="translateY(-"+i*2.25+"rem)"}
pause.addEventListener("click",()=>{paused=!paused;pause.textContent=paused?"Play":"Pause";pause.blur()});media?.addEventListener?.("change",e=>{if(e.matches){paused=true;pause.textContent="Play"}});draw();timer=setInterval(tick,4500);window.addEventListener("pageshow",()=>{if(todayIST()!==day)draw()});
}
const mount=$("ee-visitor-mount");
if(!mount)return;
function read(){try{const v=JSON.parse(localStorage.getItem(key)||"null");if(v&&Number.isFinite(v.expires)&&v.expires>Date.now()&&typeof v.name==="string"&&typeof v.phone==="string"&&typeof v.ref==="string")return v;if(v)localStorage.removeItem(key)}catch{}return null}
function clear(){try{localStorage.removeItem(key)}catch{}}
function ref(){try{const b=new Uint32Array(2);crypto.getRandomValues(b);return "EE-"+Array.from(b,x=>x.toString(36).toUpperCase().padStart(7,"0")).join("")}catch{return "EE-"+Math.random().toString(36).slice(2,12).toUpperCase()}}
let profile=read();
const greeting=$("ee-welcome-name"),toggle=$("ee-visitor-toggle"),form=$("ee-visitor-form"),name=$("ee-visitor-name"),phone=$("ee-visitor-phone"),remember=$("ee-visitor-remember"),forget=$("ee-visitor-forget"),status=$("ee-visitor-status");
function render(){greeting.textContent=profile?.name?(profile.expires?"Welcome back, ":"Welcome, ")+profile.name+"!":(profile?"Welcome back!":"Welcome to Eternity Events");toggle.textContent=profile?"Edit details":"Add your details";name.value=profile?.name||"";phone.value=profile?.phone||"";remember.checked=Boolean(profile?.expires);status.textContent=profile?"Reference: "+profile.ref:""}
toggle.addEventListener("click",()=>{form.hidden=!form.hidden;toggle.setAttribute("aria-expanded",String(!form.hidden));if(!form.hidden)name.focus()});
form.addEventListener("submit",e=>{e.preventDefault();const n=name.value.trim().slice(0,70),p=phone.value.trim().slice(0,25);if(!n&&!p){status.textContent="Enter your name or mobile number.";return}if(p&&(!/^[+0-9() .-]+$/.test(p)||p.replace(/\D/g,"").length<7||p.replace(/\D/g,"").length>15)){status.textContent="Enter a valid mobile number.";return}profile={name:n,phone:p,ref:profile?.ref||ref()};if(remember.checked){profile.expires=Date.now()+ttl;try{localStorage.setItem(key,JSON.stringify(profile))}catch{delete profile.expires}}else clear();render();status.textContent=(profile.expires?"Saved on this device. ":"Available for this visit only. ")+"Reference: "+profile.ref+". Use Get Free Quote to send an enquiry."});
forget.addEventListener("click",()=>{clear();profile=null;render();status.textContent="Saved details removed."});render();
})();
