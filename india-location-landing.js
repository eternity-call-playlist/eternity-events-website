/* India-wide event-location selector. GPS is processed on this device only. */
(() => {
  "use strict";
  const areas = [
    ["hyderabad","Hyderabad","Telangana",17.385,78.487,60,["hyd","secunderabad","patancheru","kukatpally","ameenpur","beeramguda"]],
    ["bengaluru","Bengaluru","Karnataka",12.972,77.595,60,["bangalore","blr"]],
    ["chennai","Chennai","Tamil Nadu",13.083,80.271,60,[]],
    ["pune","Pune","Maharashtra",18.520,73.856,50,[]],
    ["mumbai","Mumbai","Maharashtra",19.076,72.878,32,["bombay"]],
    ["thane","Thane","Maharashtra",19.218,72.978,22,[]],
    ["navi-mumbai","Navi Mumbai","Maharashtra",19.033,73.029,26,["navimumbai"]],
    ["vijayawada","Vijayawada","Andhra Pradesh",16.506,80.648,55,[]],
    ["visakhapatnam","Visakhapatnam","Andhra Pradesh",17.687,83.218,55,["vizag","vishakhapatnam"]],
    ["goa","Goa","Goa",15.49,73.83,35,["panaji","panjim","margao","vasco da gama"]],
    ["kerala","Kerala","Kerala",10.85,76.27,45,["kochi","cochin","ernakulam","wayanad","kozhikode","thrissur","thiruvananthapuram","trivandrum","kollam","kottayam","alappuzha","palakkad","kannur"]]
  ];
  const extraPoints = [["goa",15.28,73.96,34],["kerala",12.50,74.99,24],["kerala",11.87,75.37,35],["kerala",11.26,75.78,35],["kerala",11.60,76.08,32],["kerala",10.53,76.21,35],["kerala",9.97,76.28,35],["kerala",9.59,76.52,32],["kerala",9.49,76.33,28],["kerala",8.89,76.61,32],["kerala",8.52,76.94,35],["kerala",10.78,76.65,25]];
  // Ministry of Panchayati Raj LGD Districts, data.gov.in update 2026-12-20. 785 records / 36 states & UTs.
  // https://www.data.gov.in/resource/local-government-directory-lgd-districts
  const districtDirectory={"Andaman and Nicobar Islands":["Nicobars","North And Middle Andaman","South Andamans"],"Andhra Pradesh":["Alluri Sitharama Raju","Anakapalli","Ananthapuramu","Annamayya","Bapatla","Chittoor","Dr. B.R. Ambedkar Konaseema","East Godavari","Eluru","Guntur","Kakinada","Krishna","Kurnool","Nandyal","Ntr","Palnadu","Parvathipuram Manyam","Prakasam","Sri Potti Sriramulu Nellore","Sri Sathya Sai","Srikakulam","Tirupati","Visakhapatnam","Vizianagaram","West Godavari","Y.S.R."],"Arunachal Pradesh":["Anjaw","Changlang","Dibang Valley","East Kameng","East Siang","Kamle","Kra Daadi","Kurung Kumey","Leparada","Lohit","Longding","Lower Dibang Valley","Lower Siang","Lower Subansiri","Namsai","Pakke Kessang","Papum Pare","Shi Yomi","Siang","Tawang","Tirap","Upper Siang","Upper Subansiri","West Kameng","West Siang"],"Assam":["Bajali","Baksa","Barpeta","Biswanath","Bongaigaon","Cachar","Charaideo","Chirang","Darrang","Dhemaji","Dhubri","Dibrugarh","Dima Hasao","Goalpara","Golaghat","Hailakandi","Hojai","Jorhat","Kamrup","Kamrup Metro","Karbi Anglong","Karimganj","Kokrajhar","Lakhimpur","Majuli","Marigaon","Nagaon","Nalbari","Sivasagar","Sonitpur","South Salmara Mancachar","Tamulpur","Tinsukia","Udalguri","West Karbi Anglong"],"Bihar":["Araria","Arwal","Aurangabad","Banka","Begusarai","Bhagalpur","Bhojpur","Buxar","Darbhanga","Gaya","Gopalganj","Jamui","Jehanabad","Kaimur (Bhabua)","Katihar","Khagaria","Kishanganj","Lakhisarai","Madhepura","Madhubani","Munger","Muzaffarpur","Nalanda","Nawada","Pashchim Champaran","Patna","Purbi Champaran","Purnia","Rohtas","Saharsa","Samastipur","Saran","Sheikhpura","Sheohar","Sitamarhi","Siwan","Supaul","Vaishali"],"Chandigarh":["Chandigarh"],"Chhattisgarh":["Balod","Balodabazar-Bhatapara","Balrampur-Ramanujganj","Bastar","Bemetara","Bijapur","Bilaspur","Dakshin Bastar Dantewada","Dhamtari","Durg","Gariyaband","Gaurela-Pendra-Marwahi","Janjgir-Champa","Jashpur","Kabeerdham","Khairagarh-Chhuikhadan-Gandai","Kondagaon","Korba","Korea","Mahasamund","Manendragarh-Chirmiri-Bharatpur(M C B)","Mohla-Manpur-Ambagarh Chouki","Mungeli","Narayanpur","Raigarh","Raipur","Rajnandgaon","Sakti","Sarangarh-Bilaigarh","Sukma","Surajpur","Surguja","Uttar Bastar Kanker"],"Dadra and Nagar Haveli and Daman and Diu":["Dadra And Nagar Haveli","Daman","Diu"],"Delhi":["Central","East","New Delhi","North","North East","North West","Shahdara","South","South East","South West","West"],"Goa":["North Goa","South Goa"],"Gujarat":["Ahmedabad","Amreli","Anand","Arvalli","Banas Kantha","Bharuch","Bhavnagar","Botad","Chhotaudepur","Dahod","Dangs","Devbhumi Dwarka","Gandhinagar","Gir Somnath","Jamnagar","Junagadh","Kachchh","Kheda","Mahesana","Mahisagar","Morbi","Narmada","Navsari","Panch Mahals","Patan","Porbandar","Rajkot","Sabar Kantha","Surat","Surendranagar","Tapi","Vadodara","Valsad"],"Haryana":["Ambala","Bhiwani","Charki Dadri","Faridabad","Fatehabad","Gurugram","Hisar","Jhajjar","Jind","Kaithal","Karnal","Kurukshetra","Mahendragarh","Nuh","Palwal","Panchkula","Panipat","Rewari","Rohtak","Sirsa","Sonipat","Yamunanagar"],"Himachal Pradesh":["Bilaspur","Chamba","Hamirpur","Kangra","Kinnaur","Kullu","Lahaul And Spiti","Mandi","Shimla","Sirmaur","Solan","Una"],"Jammu and Kashmir":["Anantnag","Bandipora","Baramulla","Budgam","Doda","Ganderbal","Jammu","Kathua","Kishtwar","Kulgam","Kupwara","Poonch","Pulwama","Rajouri","Ramban","Reasi","Samba","Shopian","Srinagar","Udhampur"],"Jharkhand":["Bokaro","Chatra","Deoghar","Dhanbad","Dumka","East Singhbum","Garhwa","Giridih","Godda","Gumla","Hazaribagh","Jamtara","Khunti","Koderma","Latehar","Lohardaga","Pakur","Palamu","Ramgarh","Ranchi","Sahebganj","Saraikela Kharsawan","Simdega","West Singhbhum"],"Karnataka":["Bagalkote","Ballari","Belagavi","Bengaluru Rural","Bengaluru Urban","Bidar","Chamarajanagara","Chikkaballapura","Chikkamagaluru","Chitradurga","Dakshina Kannada","Davangere","Dharwad","Gadag","Hassan","Haveri","Kalaburagi","Kodagu","Kolar","Koppal","Mandya","Mysuru","Raichur","Ramanagara","Shivamogga","Tumakuru","Udupi","Uttara Kannada","Vijayanagar","Vijayapura","Yadgir"],"Kerala":["Alappuzha","Ernakulam","Idukki","Kannur","Kasaragod","Kollam","Kottayam","Kozhikode","Malappuram","Palakkad","Pathanamthitta","Thiruvananthapuram","Thrissur","Wayanad"],"Ladakh":["Kargil","Leh Ladakh"],"Lakshadweep":["Lakshadweep District"],"Madhya Pradesh":["Agar-Malwa","Alirajpur","Anuppur","Ashoknagar","Balaghat","Barwani","Betul","Bhind","Bhopal","Burhanpur","Chhatarpur","Chhindwara","Damoh","Datia","Dewas","Dhar","Dindori","Guna","Gwalior","Harda","Indore","Jabalpur","Jhabua","Katni","Khandwa (East Nimar)","Khargone (West Nimar)","Maihar","Mandla","Mandsaur","MAUGANJ","Morena","Narmadapuram","Narsimhapur","Neemuch","Niwari","Pandhurna","Panna","Raisen","Rajgarh","Ratlam","Rewa","Sagar","Satna","Sehore","Seoni","Shahdol","Shajapur","Sheopur","Shivpuri","Sidhi","Singrauli","Tikamgarh","Ujjain","Umaria","Vidisha"],"Maharashtra":["Ahmednagar","Akola","Amravati","Beed","Bhandara","Buldhana","Chandrapur","Chhatrapati Sambhajinagar","Dharashiv","Dhule","Gadchiroli","Gondia","Hingoli","Jalgaon","Jalna","Kolhapur","Latur","Mumbai","Mumbai Suburban","Nagpur","Nanded","Nandurbar","Nashik","Palghar","Parbhani","Pune","Raigad","Ratnagiri","Sangli","Satara","Sindhudurg","Solapur","Thane","Wardha","Washim","Yavatmal"],"Manipur":["Bishnupur","Chandel","Churachandpur","Imphal East","Imphal West","Jiribam","Kakching","Kamjong","Kangpokpi","Noney","Pherzawl","Senapati","Tamenglong","Tengnoupal","Thoubal","Ukhrul"],"Meghalaya":["East Garo Hills","East Jaintia Hills","East Khasi Hills","Eastern West Khasi Hills","North Garo Hills","Ri Bhoi","South Garo Hills","South West Garo Hills","South West Khasi Hills","West Garo Hills","West Jaintia Hills","West Khasi Hills"],"Mizoram":["Aizawl","Champhai","Hnahthial","Khawzawl","Kolasib","Lawngtlai","Lunglei","Mamit","Saitual","Serchhip","Siaha"],"Nagaland":["Chumoukedima","Dimapur","Kiphire","Kohima","Longleng","Mokokchung","Mon","Niuland","Noklak","Peren","Phek","Shamator","Tseminyu","Tuensang","Wokha","Zunheboto"],"Odisha":["Anugul","Balangir","Baleshwar","Bargarh","Bhadrak","Boudh","Cuttack","Deogarh","Dhenkanal","Gajapati","Ganjam","Jagatsinghapur","Jajapur","Jharsuguda","Kalahandi","Kandhamal","Kendrapara","Kendujhar","Khordha","Koraput","Malkangiri","Mayurbhanj","Nabarangpur","Nayagarh","Nuapada","Puri","Rayagada","Sambalpur","Sonepur","Sundargarh"],"Puducherry":["Karaikal","Mahe","Puducherry","Yanam"],"Punjab":["Amritsar","Barnala","Bathinda","Faridkot","Fatehgarh Sahib","Fazilka","Ferozepur","Gurdaspur","Hoshiarpur","Jalandhar","Kapurthala","Ludhiana","Malerkotla","Mansa","Moga","Pathankot","Patiala","Rupnagar","S.A.S Nagar","Sangrur","Shahid Bhagat Singh Nagar","Sri Muktsar Sahib","Tarn Taran"],"Rajasthan":["Ajmer","Alwar","Anupgarh","Balotra","Banswara","Baran","Barmer","Beawar","Bharatpur","Bhilwara","Bikaner","Bundi","Chittorgarh","Churu","Dausa","Deeg","Dholpur","Didwana-Kuchaman","Dudu","Dungarpur","Ganganagar","Gangapurcity","Hanumangarh","Jaipur","Jaipur (Gramin)","Jaisalmer","Jalore","Jhalawar","Jhunjhunu","Jodhpur","Jodhpur (Gramin)","Karauli","Kekri","Khairthal-Tijara","Kota","Kotputli-Behror","Nagaur","Neem Ka Thana","Pali","Phalodi","Pratapgarh","Rajsamand","Salumbar","Sanchore","Sawai Madhopur","Shahpura","Sikar","Sirohi","Tonk","Udaipur"],"Sikkim":["Gangtok","Gyalshing","Mangan","Namchi","Pakyong","Soreng"],"Tamil Nadu":["Ariyalur","Chengalpattu","Chennai","Coimbatore","Cuddalore","Dharmapuri","Dindigul","Erode","Kallakurichi","Kancheepuram","Kanniyakumari","Karur","Krishnagiri","Madurai","Mayiladuthurai","Nagapattinam","Namakkal","Perambalur","Pudukkottai","Ramanathapuram","Ranipet","Salem","Sivaganga","Tenkasi","Thanjavur","The Nilgiris","Theni","Thiruvallur","Thiruvarur","Thoothukkudi","Tiruchirappalli","Tirunelveli","Tirupathur","Tiruppur","Tiruvannamalai","Vellore","Viluppuram","Virudhunagar"],"Telangana":["Adilabad","Bhadradri Kothagudem","Hanumakonda","Hyderabad","Jagitial","Jangoan","Jayashankar Bhupalapally","Jogulamba Gadwal","Kamareddy","Karimnagar","Khammam","Kumuram Bheem Asifabad","Mahabubabad","Mahabubnagar","Mancherial","Medak","Medchal Malkajgiri","Mulugu","Nagarkurnool","Nalgonda","Narayanpet","Nirmal","Nizamabad","Peddapalli","Rajanna Sircilla","Ranga Reddy","Sangareddy","Siddipet","Suryapet","Vikarabad","Wanaparthy","Warangal","Yadadri Bhuvanagiri"],"Tripura":["Dhalai","Gomati","Khowai","North Tripura","Sepahijala","South Tripura","Unakoti","West Tripura"],"Uttar Pradesh":["Agra","Aligarh","Ambedkar Nagar","Amethi","Amroha","Auraiya","Ayodhya","Azamgarh","Baghpat","Bahraich","Ballia","Balrampur","Banda","Bara Banki","Bareilly","Basti","Bhadohi","Bijnor","Budaun","Bulandshahr","Chandauli","Chitrakoot","Deoria","Etah","Etawah","Farrukhabad","Fatehpur","Firozabad","Gautam Buddha Nagar","Ghaziabad","Ghazipur","Gonda","Gorakhpur","Hamirpur","Hapur","Hardoi","Hathras","Jalaun","Jaunpur","Jhansi","Kannauj","Kanpur Dehat","Kanpur Nagar","Kasganj","Kaushambi","Kheri","Kushinagar","Lalitpur","Lucknow","Mahoba","Mahrajganj","Mainpuri","Mathura","Mau","Meerut","Mirzapur","Moradabad","Muzaffarnagar","Pilibhit","Pratapgarh","Prayagraj","Rae Bareli","Rampur","Saharanpur","Sambhal","Sant Kabir Nagar","Shahjahanpur","Shamli","Shrawasti","Siddharthnagar","Sitapur","Sonbhadra","Sultanpur","Unnao","Varanasi"],"Uttarakhand":["Almora","Bageshwar","Chamoli","Champawat","Dehradun","Haridwar","Nainital","Pauri Garhwal","Pithoragarh","Rudra Prayag","Tehri Garhwal","Udam Singh Nagar","Uttar Kashi"],"West Bengal":["Alipurduar","Bankura","Birbhum","Cooch Behar","Dakshin Dinajpur","Darjeeling","Hooghly","Howrah","Jalpaiguri","Jhargram","Kalimpong","Kolkata","Malda","Murshidabad","Nadia","North 24 Parganas","Paschim Bardhaman","Paschim Medinipur","Purba Bardhaman","Purba Medinipur","Purulia","South 24 Parganas","Uttar Dinajpur"]};
  const bySlug = Object.fromEntries(areas.map(a => [a[0],a]));
  const points = areas.map(a=>[a[0],a[3],a[4],a[5]]).concat(extraPoints);
  const names = {
    "instant-photo-booth":"Instant Photo Booth",
    "magnet-photo-booth":"Magnet Photo Booth",
    "strip-photo-booth":"Strip Photo Booth",
    "360-video-booth":"360 Video Booth",
    "ai-photo-booth":"AI Photo Booth"
  };
  const normalize = v => String(v || "").normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g,"");
  function areaFor(city,state) {
    const q=normalize(city);
    if (!q) return null;
    return areas.find(a => a[2]===state && [a[1],...a[6]].some(n=>normalize(n)===q)) || null;
  }
  function dist(a,b,x,y) {
    const r=Math.PI/180;
    const h=Math.sin((x-a)*r/2)**2+Math.cos(a*r)*Math.cos(x*r)*Math.sin((y-b)*r/2)**2;
    return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
  }
  function nearest(lat,lon,state) {
    let best=null;
    for (const [slug,x,y,r] of points) {
      const a=bySlug[slug];
      if (state && a[2]!==state) continue;
      const km=dist(lat,lon,x,y);
      if (km<=r && (!best||km<best.km)) best={a,km};
    }
    return best?.a || null;
  }
  function insideRing(x,y,ring) {
    let inside=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[c,d]=ring[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a) inside=!inside;
    }
    return inside;
  }
  function stateAt(regions,latitude,longitude) {
    const found=regions.filter(([name,polygons])=>polygons.some(rings=>insideRing(longitude,latitude,rings[0])&&!rings.slice(1).some(ring=>insideRing(longitude,latitude,ring))));
    return found.length===1?found[0][0]:null;
  }
  function resolve(coords,regions) {
    const {latitude,longitude,accuracy}=coords || {};
    if (![latitude,longitude,accuracy].every(Number.isFinite) || accuracy>35000 || accuracy<0 || Math.abs(latitude)>90 || Math.abs(longitude)>180) return null;
    const state=stateAt(regions,latitude,longitude);
    const area=nearest(latitude,longitude,state);
    return state || area ? { state:state||area[2], city:area && area[1]!==area[2]?area[1]:"", slug:area?.[0]||null } : null;
  }
  // Approximate district geometry: © OpenStreetMap contributors, ODbL 1.0, see district-boundaries/README.md.
  const districtAliases={"Andaman and Nicobar Islands":{"Nicobar":"Nicobars","South Andaman":"South Andamans"},"Andhra Pradesh":{"Anantapuram":"Ananthapuramu","Konaseema":"Dr. B.R. Ambedkar Konaseema","YSR Kadapa":"Y.S.R."},"Assam":{"Kamrup Metropolitan":"Kamrup Metro","South Salmara-Mankachar":"South Salmara Mancachar"},"Bihar":{"East Champaran":"Purbi Champaran","West Champaran":"Pashchim Champaran","Kaimur":"Kaimur (Bhabua)"},"Chhattisgarh":{"Koriya":"Korea","Kabirdham":"Kabeerdham","Dantewada":"Dakshin Bastar Dantewada","Baloda Bazar":"Balodabazar-Bhatapara","Gariaband":"Gariyaband","Balrampur":"Balrampur-Ramanujganj","Manendragarh-Chirimiri-Bharatpur":"Manendragarh-Chirmiri-Bharatpur(M C B)","Mohla-Manpur-Ambagarh Chowki":"Mohla-Manpur-Ambagarh Chouki"},"Gujarat":{"Panchmahal":"Panch Mahals","Dang":"Dangs","Devbhumi Dwaraka":"Devbhumi Dwarka","Kutch":"Kachchh","Chhota Udaipur":"Chhotaudepur","Aravalli":"Arvalli"},"Haryana":{"Charkhi Dadri":"Charki Dadri"},"Jammu and Kashmir":{"Bandipore":"Bandipora"},"Jharkhand":{"Kodarma":"Koderma","East Singhbhum":"East Singhbum","Sahibganj":"Sahebganj","Seraikela-Kharsawan":"Saraikela Kharsawan"},"Karnataka":{"Chamarajanagar":"Chamarajanagara","Coorg":"Kodagu","Shimoga":"Shivamogga","Davanagere":"Davangere","Vijayanagara":"Vijayanagar"},"Madhya Pradesh":{"Khandwa":"Khandwa (East Nimar)","Khargone":"Khargone (West Nimar)","Narsinghpur":"Narsimhapur"},"Maharashtra":{"Ahilyanagar District":"Ahmednagar","Gondiya":"Gondia","Mumbai City District":"Mumbai"},"Mizoram":{"Saiha":"Siaha"},"Odisha":{"Subarnapur":"Sonepur","Debagarh":"Deogarh","Angul":"Anugul","Jajpur":"Jajapur","Nabarangapur":"Nabarangpur"},"Punjab":{"Firozpur":"Ferozepur","Shaheed Bhagat Singh Nagar":"Shahid Bhagat Singh Nagar","Sahibzada Ajit Singh Nagar":"S.A.S Nagar"},"Rajasthan":{"Sri Ganganagar":"Ganganagar","Dhaulpur":"Dholpur"},"Tamil Nadu":{"Nilgiris":"The Nilgiris","Sivagangai":"Sivaganga","Kanchipuram":"Kancheepuram","Thoothukudi":"Thoothukkudi","Tirupattur":"Tirupathur"},"Telangana":{"Jangaon":"Jangoan","Jagtial":"Jagitial"},"Tripura":{"Sipahijala":"Sepahijala"},"Uttar Pradesh":{"Badaun":"Budaun","Lakhimpur Kheri":"Kheri","Sharavasti":"Shrawasti","Sant Ravidas Nagar":"Bhadohi"},"Uttarakhand":{"Udham Singh Nagar":"Udam Singh Nagar"},"West Bengal":{"Maldah":"Malda"}};
  const districtNorm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\bdistrict\b/g,"").replace(/[^a-z0-9]/g,"");
  const stateSlug=s=>s.toLowerCase().replace(/[^a-z]+/g,"-").replace(/-$/,"");
  function officialDistrict(state,name){
    const list=districtDirectory[state]||[],alias=districtAliases[state]?.[name];
    if(alias&&list.includes(alias))return alias;
    const matches=list.filter(n=>districtNorm(n)===districtNorm(name));
    return matches.length===1?matches[0]:null;
  }
  function districtAt(features,state,coords){
    const {latitude:lat,longitude:lon,accuracy:acc}=coords||{};
    if(![lat,lon,acc].every(Number.isFinite)||acc<0||acc>10000||Math.abs(lat)>90||Math.abs(lon)>180||!Array.isArray(features)||!districtDirectory[state])return null;
    const m=(acc+1500)/111320,dx=m/Math.max(.2,Math.cos(lat*Math.PI/180));
    const samples=[[lon,lat],[lon+dx,lat],[lon-dx,lat],[lon,lat+m],[lon,lat-m],[lon+dx,lat+m],[lon-dx,lat+m],[lon+dx,lat-m],[lon-dx,lat-m]];
    function hits(x,y){return features.filter(f=>{
      const g=f.geometry;if(!g)return false;
      const polys=g.type==="Polygon"?[g.coordinates]:g.type==="MultiPolygon"?g.coordinates:[];
      return polys.some(rings=>rings.length&&insideRing(x,y,rings[0])&&!rings.slice(1).some(r=>insideRing(x,y,r)));
    });}
    const first=hits(...samples[0]);if(first.length!==1)return null;
    const feature=first[0],name=officialDistrict(state,feature.properties?.name);
    if(!name)return null;
    return samples.slice(1).every(pt=>{const found=hits(...pt);return found.length===1&&found[0]===feature;})?name:null;
  }
  function locationLabel(state,city,district) {
    return [city,district,state].filter((v,i,a)=>v && a.slice(0,i).every(x=>String(x||"").toLowerCase()!==String(v).toLowerCase())).join(", ");
  }
  function districtLink(state,city,kind,district) {
    const params=new URLSearchParams();
    if(state)params.set("state",state);
    if(city)params.set("city",city);
    if(district)params.set("district",district);
    if(names[kind])params.set("service",names[kind]);
    const q=params.toString();
    return "india-district-event-services.html"+(q?"?"+q:"")+"#district-quote";
  }
  function serviceLink(kind,base,area,selection) {
    if(!selection.state)return base;
    if(selection.district)return districtLink(selection.state,selection.city,kind,selection.district);
    if(kind!=="ai-photo-booth" && area)
      return area[0]==="hyderabad"?base+"#city-hyderabad":"photo-booths/"+area[0]+"/"+kind+".html";
    if(kind==="ai-photo-booth" && area && area[0]==="hyderabad")return base;
    return districtLink(selection.state,selection.city,kind);
  }
  // Expose pure helpers only for automated Node validation.
  if(typeof module!=="undefined" && module.exports){
    module.exports={areaFor,resolve,stateAt,serviceLink,districtLink,locationLabel,districtDirectory,districtAt,officialDistrict,stateSlug};
    if(typeof document==="undefined")return;
  }
  const root=new URL("./",document.currentScript.src);
  const $=id=>document.getElementById(id);
  const current=$("ee-location-current"),status=$("ee-location-status"),detect=$("ee-detect-location"),manual=$("ee-location-manual"),form=$("ee-location-form"),state=$("ee-location-state"),city=$("ee-location-city"),wa=$("ee-landing-wa"),quote=$("ee-landing-quote"),district=$("ee-district-quote"),ratesHeading=$("ee-rates-heading"),ratesNote=$("ee-rates-note");
  if(![current,status,detect,manual,form,state,city,district].every(Boolean))return;
  const serviceKind=form.dataset.eeServiceKind||"";
  const districtSelect=$("ee-location-district"),otherDistrict=$("ee-location-district-other"),otherLabel=$("ee-location-district-other-label");
  const cards=[...document.querySelectorAll("[data-ee-service]")];
  const allowed=new Set([...state.options].map(x=>x.value).filter(Boolean));
  let version=0, selected={state:"",city:"",district:"",slug:null}, regionPromise=null, manualDirty=false, autoCity=false;
  const otherValue="__other__";
  function toggleOther(){
    if(!districtSelect||!otherDistrict||!otherLabel)return;
    const show=districtSelect.value===otherValue;
    otherLabel.hidden=!show;
    otherDistrict.required=show;
    if(!show)otherDistrict.value="";
  }
  function renderDistricts(st,value=""){
    if(!districtSelect||!otherDistrict||!otherLabel)return;
    const names=Object.hasOwn(districtDirectory,st)?districtDirectory[st]:[];
    function option(label,val){
      const o=document.createElement("option");o.value=val;o.textContent=label;return o;
    }
    districtSelect.replaceChildren(option(st?"Select district (optional)":"Select a state first",""),...names.map(n=>option(n,n)));
    if(st)districtSelect.append(option("Other / district not listed",otherValue));
    const exact=names.find(n=>n.toLowerCase()===String(value).toLowerCase());
    districtSelect.value=exact||(st&&value?otherValue:"");
    toggleOther();
    if(districtSelect.value===otherValue)otherDistrict.value=String(value).trim().slice(0,90);
  }
  function chosenDistrict(){
    if(!districtSelect)return "";
    return districtSelect.value===otherValue?(otherDistrict?.value||""):districtSelect.value;
  }
  function syncHome(){
    if($("ee-home-landing"))window.dispatchEvent(new CustomEvent("ee:home-location",{detail:{state:selected.state,slug:selected.slug}}));
  }
  function setStatus(text){status.textContent=text}
  function setBusy(busy){detect.disabled=busy;detect.textContent=busy?"Detecting…":"Use current location";}
  function validState(s){return allowed.has(s)?s:""}
  function apply(selection,source) {
    const st=validState(selection.state);
    if(!st)return;
    const name=String(selection.city||"").trim().slice(0,90);
    const districtName=String(selection.district||"").trim().slice(0,90);
    // A manually entered town is respected, even in a state with a dedicated hub.
    const area=source==="gps"?bySlug[selection.slug]||null:areaFor(name,st)||(name==="" && ["Goa","Kerala"].includes(st)?areas.find(a=>a[1]===st):null);
    selected={state:st,city:name,district:districtName,slug:districtName&&source!=="gps"?null:area?.[0]||null};
    state.value=st;city.value=name;renderDistricts(st,districtName);autoCity=source==="gps"&&Boolean(name);
    const label=locationLabel(st,name,districtName);
    current.textContent=(source==="gps" && name?"Near ":"")+label;
    const exactHyderabad=area?.[0]==="hyderabad"&&(!districtName||source==="gps");
    if(ratesHeading)ratesHeading.textContent=exactHyderabad?"Reference prices":"Photo booth packages";
    if(ratesNote)ratesNote.textContent=exactHyderabad?"Indicative 3-hour Hyderabad prices. Transport and setup cost extra.":"Confirm availability, event duration, transport and setup for your venue. Prices depend on location.";
    for(const card of cards) {
      const kind=card.dataset.eeService, b=card.querySelector("b");
      card.href=new URL(serviceLink(kind,card.dataset.eeBase,area,selected),root).href;
      if(b)b.textContent=exactHyderabad?card.dataset.eePrice:"Get quote";
    }
    if(wa)wa.href="https://wa.me/919666744397?text="+encodeURIComponent("Hello Eternity Events, please check Photo Booth availability and share a quote for my event.\nEvent location: "+label+(districtName?"\nDistrict: "+districtName:"")+"\nEvent date: \nService: \nGuest count: ");
    const q=new URL("https://42o6y3.share-na2.hsforms.com/2jJB0g597RLKKkX1z7vOSjA");
    q.searchParams.set("event_city",label);
    if(quote)quote.href=q.href;
    district.href=new URL(districtLink(st,name,serviceKind,districtName),root).href;
    if(source==="gps"){
      if(districtName){setStatus("Estimated district: "+districtName+". Confirm or change for your event venue.");manual.open=false;}
      else if(name){setStatus("Nearby area detected. Choose your district to confirm your event location.");manual.open=false;}
      else {setStatus("State detected. Select your event district for an accurate quote.");manual.open=false;}
    }else{setStatus("Event location selected.");manual.open=false;}
    syncHome();
  }
  function locationsData(){
    if(!regionPromise)regionPromise=fetch(new URL("ee-india-regions-v1.json",root),typeof AbortSignal!=="undefined" && AbortSignal.timeout?{signal:AbortSignal.timeout(7000)}:{}).then(r=>{
      if(!r.ok)throw Error("Region data unavailable");
      return r.json();
    }).then(data=>Array.isArray(data.regions)?data.regions:[]).catch(()=>{regionPromise=null;return [];});
    return regionPromise;
  }
  async function detectDistrict(st,coords){
    if(!Number.isFinite(coords?.accuracy)||coords.accuracy>10000||!districtDirectory[st])return null;
    try{
      const response=await fetch(new URL("district-boundaries/"+stateSlug(st)+".json",root),typeof AbortSignal!=="undefined"&&AbortSignal.timeout?{signal:AbortSignal.timeout(4500)}:{});
      if(!response.ok)return null;
      return districtAt((await response.json()).features,st,coords);
    }catch{return null;}
  }
  function fail(message,token){
    if(token!==version)return;
    setBusy(false);setStatus(message);manual.open=false;syncHome();
  }
  function locate(){
    const token=++version;manualDirty=false;
    if(!navigator.geolocation){fail("Location detection is unavailable. Select your event location.",token);return;}
    setBusy(true);setStatus("Checking your current location…");
    try{
      navigator.geolocation.getCurrentPosition(async ({coords})=>{
        // Fetch public boundary data, never latitude/longitude in any request.
        const regions=await locationsData();
        if(token!==version||manualDirty)return;
        const result=resolve(coords,regions);
        if(!result||!validState(result.state)){fail("Couldn't identify your area accurately. Enter your event location.",token);return;}
        const found=await detectDistrict(result.state,coords);
        if(token!==version||manualDirty)return;
        if(found)result.district=found;
        setBusy(false);apply(result,"gps");
      },err=>fail(err.code===1?"Location permission not granted. Enter your city or district manually.":err.code===3?"Location timed out. Try again or enter your city.":"Location unavailable. Enter your event location manually.",token),
      {enableHighAccuracy:false,maximumAge:300000,timeout:12000});
    }catch{fail("Location unavailable. Enter your event location manually.",token);}
  }
  detect.addEventListener("click",locate);
  if(districtSelect){
    state.addEventListener("change",()=>{city.value="";autoCity=false;renderDistricts(state.value);});
    districtSelect.addEventListener("change",()=>{if(autoCity){city.value="";autoCity=false;}toggleOther();});
    city.addEventListener("input",()=>{autoCity=false;});
    otherDistrict?.addEventListener("input",()=>{if(autoCity){city.value="";autoCity=false;}});
    renderDistricts(state.value);
  }
  form.addEventListener("input",()=>{
    if(detect.disabled){++version;setBusy(false);}
    manualDirty=true;
  });
  form.addEventListener("submit",e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    ++version;setBusy(false);manualDirty=true;
    apply({state:state.value,city:city.value,district:chosenDistrict()},"manual");
  });
  // Explicit manual location in an enquiry URL takes priority over device location.
  const query=new URLSearchParams(location.search);
  const supplied=validState(query.get("state"));
  if(supplied)apply({state:supplied,city:query.get("city"),district:query.get("district")},"manual");
  else {
    async function auto(){
      if(document.visibilityState==="hidden"||manualDirty)return;
      document.removeEventListener("visibilitychange",auto);
      const token=version;
      try{
        if(navigator.permissions?.query){
          const permission=await navigator.permissions.query({name:"geolocation"});
          if(token!==version||manualDirty)return;
          if(permission.state==="denied"){fail("Location permission is off. Choose your city or district manually.",token);return;}
        }
      }catch{}
      if(token===version&&!manualDirty)locate();
    }
    if(document.visibilityState==="hidden")document.addEventListener("visibilitychange",auto);else auto();
  }
})();
