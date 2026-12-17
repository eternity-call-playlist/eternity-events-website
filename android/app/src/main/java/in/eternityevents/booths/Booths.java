package in.eternityevents.booths;

import java.util.*;

final class Booths {
    static final String SITE = "https://eternity-call-playlist.github.io/eternity-events-website/";
    static final String[] CITIES = {"Hyderabad","Bengaluru (Bangalore)","Chennai","Goa","Pune","Mumbai","Thane","Navi Mumbai","Vijayawada","Visakhapatnam (Vizag)","Kerala"};
    static final String[] LOCALS = {"హైదరాబాద్","బెంగళూరు","చెన్నై","గోవా","పుణే","ముంబై","థానే","నవీ ముంబై","విజయవాడ","విశాఖపట్నం","కేరళ"};
    static final String[] SLUGS = {"hyderabad","bengaluru","chennai","goa","pune","mumbai","thane","navi-mumbai","vijayawada","visakhapatnam","kerala"};
    static final String[] PAGES = {"instant-photo-booth","magnet-photo-booth","strip-photo-booth","360-video-booth"};
    static final String[] PRICE = {"₹13,350","₹22,250","₹16,020","₹8,900"};
    static final String[] LOCAL_NAME = {"ఇన్‌స్టంట్ ఫోటో బూత్","మ్యాగ్నెట్ ఫోటో బూత్","స్ట్రిప్ ఫోటో బూత్","360° వీడియో బూత్"};
    static final String[] DESC = {"Take home a printed portrait. Choose how many copies each group needs and ask about print sizes.",
        "Turn guest portraits into fridge magnets. The three-hour session includes unlimited photo magnets.",
        "Keep several poses on one strip. The three-hour session includes unlimited photo strip prints.",
        "Stand on a platform for a short video as the camera circles you. Ask how guests will receive their clips."};
    static final String[] LOCAL_DESC = {"ఫోటో తీసుకున్న వెంటనే ప్రింట్ అందుతుంది. సైజు, ఒక్కో బృందానికి ఎన్ని కాపీలు కావాలో చెప్పండి.",
        "అతిథుల ఫోటోలతో ఫ్రిజ్ మ్యాగ్నెట్లు. మూడు గంటల సెషన్‌లో అపరిమిత ఫోటో మ్యాగ్నెట్లు.",
        "ఒకే స్ట్రిప్‌పై పలు ఫోటోలు. మూడు గంటల సెషన్‌లో అపరిమిత స్ట్రిప్ ప్రింట్లు.",
        "ప్లాట్‌ఫామ్ చుట్టూ కెమెరా తిరుగుతూ వీడియో తీస్తుంది. వీడియో ఎలా అందుతుందో ముందుగా అడగండి."};
    static final String[] SETUP = {"Check power, a printer table and space for guests to collect prints. Confirm the backdrop with the venue.",
        "Keep a collection table near the booth, clear of the queue. Ask to see a magnet layout before the event.",
        "Check table space and power. Confirm the names, date and border for the strip before printing.",
        "Send a photo and measurements of the clear floor space. Allow room for the moving camera and a separate queue."};
    static final String[] LOCAL_SETUP = {"కరెంట్, ప్రింటర్ టేబుల్, బ్యాక్‌డ్రాప్, ప్రింట్లు తీసుకునే స్థలం గురించి ముందుగా మాట్లాడండి.",
        "మాగ్నెట్లు తీసుకునేందుకు ప్రత్యేక టేబుల్ ఉంచండి. డిజైన్ నమూనాను ముందే అడగండి.",
        "టేబుల్, కరెంట్ ఏర్పాటు చూసుకోండి. పేర్లు, తేదీ, స్ట్రిప్ బోర్డర్ సరిచూసుకోండి.",
        "ఖాళీ స్థలం కొలతలు, ఫోటో పంపండి. కెమెరా తిరిగే ప్రదేశానికి దూరంగా క్యూ ఉంచండి."};
    static String clean(String s) {
        String q=s.toLowerCase(Locale.ROOT).replace("‌","").replace("‍","").replace("ఫొటో","ఫోటో").replace("మాగ్నెట్","మ్యాగ్నెట్");
        for (int i=0;i<10;i++) q=q.replace((char)('౦'+i),(char)('0'+i));
        return q.replaceAll("[^\\p{L}\\p{M}\\p{N}]+","");
    }
    static final Set<String> OMIT = new HashSet<>(Arrays.asList(
        "rental","rent","price","cost","rates","hire","in","అద్దె","ధర","ఎంత","రేటు","అద్దెకు",
        "bangalore","vizag","hyd","నవీ","నవి","navi","ముంబైలో","బెంగుళూరు","బెంగుళూరులో","వైజాగ్","వైజాగ్లో"));
    static {
        for (int n=0;n<CITIES.length;n++) {
            OMIT.add(clean(SLUGS[n]));
            for(String part:LOCALS[n].split(" ")) {
                OMIT.add(clean(part));OMIT.add(clean(part+"లో"));OMIT.add(clean(part+"లోని"));
            }
        }
    }
    static final class Search {
        final String normalized;
        final List<String> terms=new ArrayList<>();
        Search(String q){
            normalized=clean(q);
            for(String token:q.split("\\s+")){
                String w=clean(token);
                if(!w.isEmpty()&&!OMIT.contains(w))terms.add(w);
            }
        }
        boolean test(String hay){
            if(normalized.isEmpty()||hay.contains(normalized))return true;
            for(String word:terms)if(!hay.contains(word))return false;
            return !terms.isEmpty();
        }
    }
    private Booths(){}
}
