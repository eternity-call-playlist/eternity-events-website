// Single-tenant Android read-only report endpoint.
// Source credentials are provisioned as server-side secrets, never in Git or APK.
const ACCOUNT_ID = Deno.env.get("ADS_ACCOUNT_ID") ?? "";
const CAMPAIGN_ID = Deno.env.get("ADS_CAMPAIGN_ID") ?? "";
const encoder = new TextEncoder();
const respond=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
async function compare(a,b) {
  const [x,y]=await Promise.all([crypto.subtle.digest("SHA-256",encoder.encode(a)),crypto.subtle.digest("SHA-256",encoder.encode(b))]);
  const xx=new Uint8Array(x), yy=new Uint8Array(y);let diff=0;
  for(let i=0;i<xx.length;i++) diff|=xx[i]^yy[i];
  return diff===0;
}
function validDate(s) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d=new Date(s+"T00:00:00Z");
  if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==s)return false;
  const today = new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:"Asia/Kolkata"}).format(new Date());
  const age = (new Date(today+"T00:00:00Z").getTime()-d.getTime())/86400000;
  return age>=0 && age<=29;
}
const metric=(r, key)=>{const v=r[key];return typeof v==="number"&&Number.isFinite(v)&&v>=0?v:null};
async function report(date,fields,includeInactive=false) {
  const url=new URL("https://connectors.windsor.ai/google_ads");
  url.searchParams.set("api_key",Deno.env.get("WINDSOR_API_KEY"));
  url.searchParams.set("date_from",date);
  url.searchParams.set("date_to",date);
  url.searchParams.set("select_accounts",ACCOUNT_ID);
  url.searchParams.set("fields",fields);
  url.searchParams.set("filter",JSON.stringify([["campaign_id","eq",CAMPAIGN_ID]]));
  if(includeInactive)url.searchParams.set("options",JSON.stringify({google_ads:{include_inactive:true}}));
  url.searchParams.set("_max_rows","500");
  const response=await fetch(url,{method:"GET",redirect:"error",signal:AbortSignal.timeout(25000)});
  if(!response.ok)throw new Error("Upstream report unavailable");
  const obj=await response.json();
  if(!Array.isArray(obj.data)||obj.error)throw new Error("Upstream report unavailable");
  const rows=obj.data.filter((r)=>String(r.campaign_id)===CAMPAIGN_ID && r.date===date);
  if(rows.length>=500)throw new Error("Report exceeded row limit");
  return rows;
}
Deno.serve(async(req)=>{
  if(req.method!=="POST")return respond({error:"Method not allowed"},405);
  const expected=Deno.env.get("APP_SYNC_TOKEN");
  if(!expected||expected.length<32||!Deno.env.get("WINDSOR_API_KEY")||!/^\d{3}-\d{3}-\d{4}$/.test(ACCOUNT_ID)||!/^\d+$/.test(CAMPAIGN_ID))return respond({error:"Sync is not configured"},503);
  const presented=req.headers.get("x-sync-token")??"";
  if(presented.length<32||presented.length>256||!(await compare(presented,expected)))return respond({error:"Unauthorized"},401);
  try{
    const raw=await req.text();
    if(raw.length>256)return respond({error:"Invalid request"},400);
    const data=JSON.parse(raw);
    const date=typeof data.date==="string"?data.date:"";
    if(!validDate(date))return respond({error:"Choose a date in the previous 30 days"},400);
    const [daily,locations,calls]=await Promise.all([
      report(date,"date,campaign_id,campaign_status,impressions,clicks,cost",true),
      report(date,"date,campaign_id,city,region,impressions,clicks,cost").catch(()=>null),
      report(date,"date,campaign_id,phone_calls").catch(()=>null),
    ]);
    // At campaign/day grain exactly one row is expected, otherwise don't invent totals.
    if(daily.length>1)return respond({error:"Ambiguous campaign total"},502);
    const d=daily[0];
    const totals=d?{impressions:metric(d,"impressions"),clicks:metric(d,"clicks"),cost:metric(d,"cost"),status:typeof d.campaign_status==="string"?d.campaign_status:null}:null;
    const reportedCalls=calls?.length===1?metric(calls[0],"phone_calls"):null;
    return respond({date,source:"Windsor.ai / Google Ads",fetchedAt:new Date().toISOString(),sourceFreshness:"Source cache age may vary",totals,reportedCalls,locations:locations?.map(r=>({city:typeof r.city==="string"?r.city:null,region:typeof r.region==="string"?r.region:null,impressions:metric(r,"impressions"),clicks:metric(r,"clicks"),cost:metric(r,"cost")}))??null,balance:null});
  }catch{ return respond({error:"Report unavailable; try again later"},502); }
});
