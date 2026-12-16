// Hinglish for the thaat lessons (data/thaatLessons.js): the same template, step for step.
import { THAAT_SPECS, thaatLessonId, thaatName, thaatSwaras, thaatChanged, thaatNotes, thaatShapes, andList } from "../thaatLessons.js";

const HI_SPECS = {
  bilawal: {
    feel: "Khula aur ujla: saare swar shuddha, wahi saptak jisse tumne shuru kiya tha. Western major scale yahi hai.",
    change: "Kuch badalna nahi — Bilawal hi reference hai. Baaki har thaat Bilawal hi hai, bas ek ya zyada swar komal (neeche) ya tivra (upar) kiye hue, aur Pa aur Sa kabhi nahi badalte.",
    raags: "Durga aur Bihag (path mein aage) Bilawal se aate hain, aur Alhaiya Bilawal bhi, jiske naam pe ye thaat hai.",
    ready: "Main samjha sakta hoon ki thaat kya hota hai, aur drone ke saath Bilawal ke swar gaa sakta hoon.",
    mistakes: ["Thaat ko raag samajhna: thaat bas parent scale hai, seedha upar-neeche; raag usme se swar chunta hai aur apni chaal jodta hai.", "Scale mein jaldi karna: agle swar pe jaane se pehle har swar drone ke saath baithna chahiye."],
    why: "Tum jo bhi raag bajaoge, woh apne swar das parent scales — thaaton — mein se kisi ek se leta hai. Inhe jaan liya to naya raag milte hi pata hoga kaunse swar komal ya tivra hain aur fingers kahan jaayengi — phir raag ka lesson iske baare mein ho sakta hai ki woh chalta kaise hai, note dhoondhne ke baare mein nahi. Bilawal woh reference hai jisse baaki sab naape jaate hain: saada saptak, Western major scale.",
  },
  kalyan: {
    feel: "Ujla aur utha hua, tivra Ma ki halki chamak ke saath. Western Lydian mode yahi hai.",
    change: "Bilawal se bas ek badlaav: Ma tivra (M) ho jaata hai. Wahi ek upar wala swar Kalyan ko chamak deta hai.",
    raags: "Agla lesson Yaman, Kalyan ka sabse mashhoor raag. Bhoopali, jo tum baja chuke ho, bhi Kalyan mein gina jaata hai, par usme Ma hai hi nahi.",
    ready: "Main Kalyan aise baja sakta hoon ki tivra Ma kabhi wapas shuddha m pe na khiske.",
    mistakes: ["Aadat se tivra Ma ka wapas shuddha m pe khisakna — Kalyan ki pehchaan yahi ek swar hai.", "Tivra Ma ke chakkar mein Pa ka upar khinch jaana: Pa kabhi nahi badalta, use open string se milaao."],
    why: "Kalyan Bilawal se sirf ek swar badalta hai — Ma tivra ho jaata hai — aur yahi ek badlaav Yaman aur bahut se shaam ke raagon ka poora rang hai. Pehle thaat ko akele, do keys mein seekhne se high 3rd finger haath mein baith jaati hai, raag ke phrases ki chinta karne se pehle.",
  },
  kafi: {
    feel: "Garm aur lok-geet jaisa. Western Dorian mode yahi hai.",
    change: "Bilawal se do swar komal ho jaate hain: Ga (g) aur Ni (n). Re aur Dha shuddha rehte hain — naram aur ujle ka yahi mel Kafi ka rang hai.",
    raags: "Agla lesson Raag Kafi, aur aage Bageshri. Holi ke bahut se geet aur lok-dhunein Kafi thaat mein hain.",
    ready: "Main Kafi ko komal ga aur ni ke liye low 2 ke saath baja sakta hoon, aur khisakte hi sun leta hoon.",
    mistakes: ["Ga ya Ni ke liye high 2 ka wapas aa jaana — Kafi mein dono low hain.", "Dha ko bhi komal kar dena: Kafi ka Dha shuddha hai."],
    why: "Kafi ke do komal swar, ga aur ni, Holi ke geeton, Raag Kafi aur Bageshri ki garm lok awaaz dete hain. Ye Western Dorian mode bhi hai, isliye yahi haath ka shape jazz aur folk music mein bhi milta hai. Pehle saada scale bajane se low 2nd finger galat nahi, normal lagne lagti hai.",
  },
  khamaj: {
    feel: "Halka-phulka aur geet jaisa — thumri aur light music ka rang. Western Mixolydian mode yahi hai.",
    change: "Bilawal se bas ek badlaav: Ni komal (n) ho jaata hai. Baaki sab shuddha.",
    raags: "Aage Khamaj aur Desh. Inke raag upar jaate aksar shuddha Ni wapas le aate hain — thaat bas shuruaat hai.",
    ready: "Main Khamaj thaat saaf komal ni ke saath baja sakta hoon, aur bata sakta hoon ki ye Bilawal aur Kafi se kaise alag hai.",
    mistakes: ["Aadat se shuddha N bajana — thaat mein Ni dono taraf komal hai.", "Ise Kafi samajh lena: Khamaj ka Ga shuddha hai, sirf Ni komal."],
    why: "Khamaj Bilawal hi hai, bas Ni komal — thumri, light classical music aur anginat film songs ki awaaz. Iske raag upar jaate shuddha Ni aur neeche aate komal ni lena pasand karte hain, isliye pehle saade scale mein komal ni ko pakka kar lena un raagon ko bahut aasaan bana deta hai.",
  },
  bhairav: {
    feel: "Gambhir, subah-subah wala. Koi Western mode isse mel nahi khaata — komal re aur Ga, komal dha aur Ni ke beech ke gap hi iski awaaz hain.",
    change: "Bilawal se Re aur Dha komal (r, d) ho jaate hain, jabki Ga aur Ni shuddha rehte hain. Isse do chaude gap bante hain — dedh step ke — r aur G ke beech, aur d aur N ke beech.",
    raags: "Agla lesson Raag Bhairav, subah ka bada raag.",
    ready: "Main Bhairav thaat komal re aur dha ke liye low 1 ke saath baja sakta hoon, aur dono chaude gap sur mein.",
    mistakes: ["1st finger ka komal r ya d se khisak ke shuddha pe pahunch jaana — use nut ke paas rakho.", "Chaude gap chhote kar dena: Ga aur Ni ke liye 2nd finger ko aage pahunchna hai."],
    why: "Bhairav kuch naya laata hai: do chaude gap, har ek dedh step ka, komal re aur Ga ke beech aur komal dha aur Ni ke beech. Kisi Western scale ka aisa shape nahi hai, aur yahi subah ke raagon ki awaaz hai. Raag apni dheemi lehrein jode, usse pehle fingers ko ye khinchaav sur mein seekhne chahiye.",
  },
  bhairavi: {
    feel: "Naram aur bhakti bhara, jo swar komal ho sakta hai woh komal. Western Phrygian mode yahi hai.",
    change: "Bilawal se chaar swar komal ho jaate hain: re, ga, dha aur ni. Sirf Ma aur Pa (aur Sa) bachte hain — har 1st aur 2nd finger neeche baithti hai.",
    raags: "Agla lesson Raag Bhairavi, aur aage Malkauns bhi Bhairavi mein gina jaata hai.",
    ready: "Main Bhairavi thaat chaaron komal swaron ko neeche aur sur mein rakh ke baja sakta hoon.",
    mistakes: ["Kisi komal swar ka wapas upar khisakna — har ek ko drone se milaao.", "Haath ka frame nut ki taraf khisak jaana: fingers hilti hain, haath nahi."],
    why: "Bhairavi har woh swar komal kar deta hai jo komal ho sakta hai — re, ga, dha aur ni — isliye har 1st aur 2nd finger neeche baithti hai. Ye Raag Bhairavi, Malkauns aur bahut se bhajanon ka scale hai, aur saada scale ek aisa haath ka frame banane ka sabse saaf tarika hai jo neeche aur dheela rahe.",
  },
  todi: {
    feel: "Tez aur khojta hua. Koi Western mode isse mel nahi khaata.",
    change: "Bilawal se: re, ga aur dha komal, aur Ma tivra (M). Sirf Pa aur Ni waise ke waise — dason mein sabse zyada badla hua.",
    raags: "Agla lesson Raag Todi, subah ke sabse gambhir raagon mein se ek.",
    ready: "Main Todi thaat dheere, har badle hue swar ko sur mein rakh ke baja sakta hoon.",
    mistakes: ["Komal re aur ga kaafi neeche nahi.", "Shuddha m ka ghus jaana jahan Todi ka Ma tivra hai."],
    why: "Todi kisi bhi aur thaat se zyada swar badalta hai: komal re, ga aur dha ke saath tivra Ma. Ise do keys mein dheere, saade scale ki tarah bajana un sab fingers ko sur mein laane ka sabse achha tarika hai, usse pehle ki Raag Todi tumse unhe bhaav ke saath bajane ko kahe.",
  },
  asavari: {
    feel: "Gambhir aur bhaari. Western natural minor scale (Aeolian) yahi hai — Minor scales mein tum isse mil chuke ho.",
    change: "Bilawal se ga, dha aur ni komal ho jaate hain. Kafi se milaao: sirf Dha alag hai.",
    raags: "Aage tum ise Jaunpuri, Adana aur shaandaar Darbari Kanada jaise raagon mein miloge.",
    ready: "Main Asavari thaat baja sakta hoon aur bata sakta hoon ki ye Kafi aur Bhairavi se kaise alag hai.",
    mistakes: ["Kafi ki aadat se shuddha Dha bajana — Asavari ka Dha komal hai.", "Komal re ghus aana: Asavari ka Re shuddha hai."],
    why: "Asavari Western natural minor scale hi hai, Hindustani naam ke saath, aur Jaunpuri aur Darbari Kanada jaise gambhir raagon ka parent. Kafi aur Bhairavi ke saath rakh ke dekhne se samajh aata hai ki ek swar ko aadha step hilaane se mood kaise badal jaata hai — kisi bhi raag ko sunne ka asli hunar.",
  },
  poorvi: {
    feel: "Udaas aur shaam wala. Koi Western mode isse mel nahi khaata.",
    change: "Bhairav, ek aur badlaav ke saath: Ma bhi tivra ho jaata hai. Yaani re aur dha komal, aur Ma tivra.",
    raags: "Aage tum ise Puriya Dhanashri, Shree aur Basant jaise raagon mein miloge.",
    ready: "Main Poorvi thaat baja sakta hoon aur bata sakta hoon ki ye Bhairav se kaise alag hai.",
    mistakes: ["Bhairav ki aadat se shuddha m — Poorvi ka Ma tivra hai.", "Komal re ka upar khisakna: low 1 ko nut ke paas rakho."],
    why: "Poorvi Bhairav hi hai, tivra Ma jod ke: komal re aur dha, tivra Ma. Ye Puriya Dhanashri aur Shree jaise udaas shaam ke raagon ka parent hai. Iska shape abhi jaan loge to jab woh raag milenge, tab tak woh haath mein baithe honge.",
  },
  marwa: {
    feel: "Bechain aur suraj dhalne ke waqt wala. Koi Western mode isse mel nahi khaata.",
    change: "Poorvi jaisa par shuddha Dha ke saath: komal re aur tivra Ma, baaki sab shuddha.",
    raags: "Aage tum ise Marwa, Puriya aur Sohni jaise raagon mein miloge.",
    ready: "Main Marwa thaat baja sakta hoon aur bata sakta hoon ki ye Poorvi se kaise alag hai.",
    mistakes: ["Poorvi ki aadat se komal dha — Marwa ka Dha shuddha hai.", "Tivra Ma ka wapas shuddha pe khisakna."],
    why: "Marwa komal re aur tivra Ma rakhta hai par Dha ko wapas shuddha kar deta hai — Marwa, Puriya aur Sohni ki bechain shaam wali awaaz. Iske saath tumne dason thaat baja liye, to aage jo bhi raag mile, woh aise scale se shuru hoga jo tumhari fingers pehle se jaanti hain.",
  },
};

// The hand-shape phrases come from lib/scales.js in English; music words stay English, the rest in Hinglish.
const shapeHi = (s) => String(s)
  .replace(/low 1 \(a half step above the open string\)/g, "low 1 (open string se aadha step upar)")
  .replace(/(\d) reaches back to /g, "$1 peeche jaake ")
  .replace(/ a step and a half apart/g, " dedh step door")
  .replace(/ together/g, " saath")
  .replace(/all whole steps/g, "saare poore step")
  .replace(/ and /g, " aur ");

function overlay(spec) {
  const hi = HI_SPECS[spec.thaat];
  const name = thaatName(spec);
  const changed = thaatChanged(spec);
  const sh = thaatShapes(spec);
  return {
    goal: `${name} thaat bajana — ${thaatSwaras(spec)} — Sa = D aur Sa = G se, aur jaanna ki ise ${name} kya banata hai.`,
    why: hi.why,
    steps: [
      spec.thaat === "bilawal"
        ? "Thaat ek parent scale hai: saat swar, har ek ek baar, seedhe upar aur neeche. Hindustani music apne raagon ko das thaaton mein baant-ta hai. Raag apne swar ek thaat se leta hai aur apne niyam jodta hai — kaunse swar chhodne hain, kis pe tikna hai, kaise chalna hai. Pehle thaat seekh lo, to raag ke note pehle se haath mein honge."
        : `${name} thaat: ${thaatSwaras(spec)}. ${hi.feel}`,
      spec.thaat === "bilawal" ? `Bilawal: ${thaatSwaras(spec)}. ${hi.feel} ${hi.change}` : hi.change,
      `Sa = D ke saath: ${thaatNotes(spec, "D")}. Haath ka shape — D string: ${shapeHi(sh.D)}; A string: ${shapeHi(sh.A)}. Ise Scale studio mein kholo aur drone ke saath bajao, 60 pe har note ke liye ek bow.`,
      changed.length
        ? `Har swar bajane se pehle gaao, aur ${andList(changed, "aur")} pe tab tak ruko jab tak ${changed.length === 1 ? "woh" : "woh sab"} drone ke saath baith na jaayein. Yahi swar thaat ko banate hain.`
        : "Har swar bajane se pehle gaao, aur tab tak roko jab tak woh drone ke saath baith na jaaye. Phir scale ko thirds mein bajao.",
      `Phir Sa ko G pe le jao: ${thaatNotes(spec, "G")}. Naye haath ke shape, wahi swar — thaat yahi hai: swaron ka ek pattern jo kisi bhi Sa se kaam karta hai.`,
      hi.raags,
    ],
    mistakes: hi.mistakes,
    ready: [null, null, hi.ready],
  };
}

export default Object.fromEntries(THAAT_SPECS.map((spec) => [thaatLessonId(spec), overlay(spec)]));
