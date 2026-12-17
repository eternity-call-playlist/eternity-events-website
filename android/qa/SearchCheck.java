package in.eternityevents.booths;

import static in.eternityevents.booths.Booths.*;

public class SearchCheck {
    public static void main(String[] args) {
        String[] names={"Instant Photo Booth","Magnet Photo Booth","Strip Photo Booth","360° Video Booth"};
        int total=0;
        for(int i=0;i<4;i++) {
            String entry=Booths.clean(names[i]+LOCAL_NAME[i]);
            for(int c=0;c<CITIES.length;c++) {
                for(String str:new String[]{LOCAL_NAME[i], names[i], LOCAL_NAME[i]+" ధర",
                        names[i]+" rental in "+SLUGS[c], LOCALS[c]+"లో "+LOCAL_NAME[i]}) {
                    if(!new Search(str).test(entry)) throw new IllegalStateException(str);
                    total++;
                }
            }
        }
        System.out.println(total+" matching queries passed");
    }
}
