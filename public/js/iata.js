const IATA_MAP = {
  "porto":"OPO","řím":"FCO","rim":"FCO","rome":"FCO","london":"LGW","londyn":"LGW","londýn":"LGW",
  "barcelona":"BCN","madrid":"MAD","paris":"CDG","pariz":"CDG","paříž":"CDG","amsterdam":"AMS",
  "berlin":"BER","berlín":"BER","vienna":"VIE","vídeň":"VIE","viden":"VIE","ateny":"ATH",
  "atény":"ATH","athens":"ATH","lisbon":"LIS","lisabon":"LIS","dublin":"DUB","sofia":"SOF",
  "sofie":"SOF","budapest":"BUD","budapešť":"BUD","krakow":"KRK","krakov":"KRK","warsaw":"WAW",
  "varsava":"WAW","bratislava":"BTS","split":"SPU","dubrovnik":"DBV","thessaloniki":"SKG",
  "tenerife":"TFN","malaga":"AGP","alicante":"ALC","palma":"PMI","ibiza":"IBZ","nice":"NCE",
  "venice":"VCE","benátky":"VCE","milan":"MXP","milano":"MXP","miláno":"MXP","naples":"NAP",
  "neapol":"NAP","istanbul":"IST","antalya":"AYT","dubai":"DXB","bali":"DPS","cancun":"CUN",
  "new york":"JFK","bangkok":"BKK","tokio":"NRT","tokyo":"NRT","hurghada":"HRG","sharm":"SSH",
  "zakynthos":"ZTH","korfu":"CFU","kreta":"HER","crete":"HER","rhodes":"RHO","rhodos":"RHO",
  "lanzarote":"ACE","fuerteventura":"FUE","gran canaria":"LPA","sevilla":"SVQ","valencia":"VLC",
  "edinburgh":"EDI","edinburgh":"EDI","glasgow":"GLA","manchester":"MAN","birmingham":"BHX",
  "oslo":"OSL","stockholm":"ARN","helsinki":"HEL","copenhagen":"CPH","kodaň":"CPH",
  "brusel":"BRU","brussels":"BRU","zurich":"ZRH","curych":"ZRH","geneva":"GVA","ženeva":"GVA",
  "milano":"MXP","florencie":"FLR","florence":"FLR","bologna":"BLQ","catania":"CTA",
  "palermo":"PMO","cagliari":"CAG","bari":"BRI","brindisi":"BDS","řecko":"ATH",
  "kypr":"LCA","cyprus":"LCA","malta":"MLA","minorka":"MAH","menorca":"MAH",
  "mykonos":"JMK","santorini":"JTR","thira":"JTR","lesbos":"MJT","kos":"KGS",
  "skiathos":"JSI","kavala":"KVA","preveza":"PVK","kefalonia":"EFL","zakyntos":"ZTH",
  "pula":"PUY","rijeka":"RJK","zadar":"ZAD","zagreb":"ZAG","sarajevo":"SJJ",
  "ohrid":"OHD","skopje":"SKP","pristina":"PRN","tirana":"TIA","podgorica":"TGD",
  "bukurest":"OTP","bucharest":"OTP","cluj":"CLJ","timisoara":"TSR","iasi":"IAS",
  "varna":"VAR","burgas":"BOJ","chisinau":"KIV","kyjev":"KBP","kiev":"KBP",
  "lviv":"LWO","tbilisi":"TBS","jerevan":"EVN","baku":"GYD","almaty":"ALA",
  "taschkent":"TAS","tashkent":"TAS","dushanbe":"DYU","askhabad":"ASB",
  "teheran":"IKA","tehran":"IKA","tel aviv":"TLV","tel-aviv":"TLV","cairo":"CAI",
  "káhira":"CAI","casablanca":"CMN","marrakech":"RAK","marakéš":"RAK","tunis":"TUN",
  "tunis":"TUN","alžír":"ALG","algiers":"ALG","dakar":"DSS","nairobi":"NBO",
  "johannesburg":"JNB","kapské město":"CPT","cape town":"CPT","lagos":"LOS",
  "mumbai":"BOM","bombaj":"BOM","delhi":"DEL","bangalore":"BLR","hyderabad":"HYD",
  "chennai":"MAA","kolkata":"CCU","colombo":"CMB","kathmandu":"KTM","káthmándú":"KTM",
  "singapur":"SIN","singapore":"SIN","kuala lumpur":"KUL","jakarta":"CGK","manila":"MNL",
  "ho chi minh":"SGN","hanoi":"HAN","seoul":"ICN","Soul":"ICN","peking":"PEK","beijing":"PEK",
  "shanghai":"PVG","hongkong":"HKG","hong kong":"HKG","taipei":"TPE","osaka":"KIX",
  "sydney":"SYD","melbourne":"MEL","brisbane":"BNE","auckland":"AKL",
  "los angeles":"LAX","san francisco":"SFO","miami":"MIA","chicago":"ORD",
  "toronto":"YYZ","montreal":"YUL","mexico city":"MEX","mexiko":"MEX",
  "bogota":"BOG","lima":"LIM","santiago":"SCL","buenos aires":"EZE","rio":"GIG",
  "sao paulo":"GRU","são paulo":"GRU"
};

function toIATA(val) {
  val = val.trim();
  if (/^[A-Z]{3}$/.test(val)) return val;
  const key = val.toLowerCase();
  return IATA_MAP[key] || val.toUpperCase().slice(0, 3);
}
