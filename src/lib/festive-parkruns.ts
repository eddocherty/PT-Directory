/**
 * Which UK parkruns are on for Christmas Day 2026 and New Year's Day 2027, copied from parkrun UK's own
 * special events list (https://www.parkrun.org.uk/special-events/). Only events that have declared they ARE
 * running are kept. Event teams can change their plans or cancel on the day, so the page always sends people
 * to the event's own page and says when this copy was taken.
 *
 * To refresh: open the special events page in a browser, keep rows with a tick, and rebuild DATA below in
 * the same "slug~Name~days" form, where days is 1 = Christmas Day only, 2 = New Year's Day only, 3 = both.
 * Names drop the word "parkrun". Leave out events parkrun marks as "open to authorised people only" (Black Combe,
 * Lower Drummans, Woodthorpe): nobody else can turn up, and they are missing from its events map. Then update CHECKED.
 */

export const CHECKED = "2026-12-30";
export const CHRISTMAS = "2026-12-25";
export const NEW_YEAR = "2027-01-01";
export const SPECIAL_EVENTS_URL = "https://www.parkrun.org.uk/special-events/";

/** The list stays useful as a record afterwards, but the page and town rows say so once 1 Jan has passed. */
export const festiveOver = (now = new Date()) => now.toISOString().slice(0, 10) > NEW_YEAR;

export type FestiveParkrun = {
  slug: string;
  /** "Aberdeen parkrun" */
  name: string;
  region: string;
  christmas: boolean;
  newYear: boolean;
  junior: boolean;
};

/** parkrun's own region names, in the order the page shows them. Channel Islands and Isle of Man share one. */
export const REGIONS = [
  "Greater London",
  "South East England",
  "South West England",
  "East of England",
  "East Midlands",
  "West Midlands",
  "Yorkshire and the Humber",
  "North West England",
  "North East England",
  "Wales",
  "Scotland",
  "Northern Ireland",
  "Channel Islands and Isle of Man",
] as const;

const DATA = `Wales
aberdare~Aberdare~1|aberfields~Aberfields~2|aberystwyth~Aberystwyth~3|barryisland~Barry Island~3|brynaman~Brynaman~1|brynbach~Bryn Bach~1|cardiff~Cardiff~3|chippenhamplayingfields~Chippenham Playing Fields, Monmouth~2|cwmbran~Cwmbran~3|cycleroute43ystalyfera~Cycle Route 43, Ystalyfera~2|dolgellau~Dolgellau~1|erddig~Erddig~2|gnoll~Gnoll~1|greenfieldvalley~Greenfield Valley~2|groe~Groe~2|hafanpwllheli~Hafan Pwllheli~2|haverfordwest~Haverfordwest~3|llanfoistcrossing~Llanfoist Crossing~3|llanishenpark~Llanishen Park~2|llwybrdyffryntywinantgaredig~Llwybr Dyffryn Tywi, Nantgaredig~2|llynllechowain~Llyn Llech Owain~1|merthyr~Merthyr~2|milfordwaterfront~Milford Waterfront~3|newboroughforest~Newborough Forest~2|newport~Newport~3|newtown~Newtown~2|novaprestatyn~Nova Prestatyn~1|oldrailwaytrailllangollen~Old Railway Trail, Llangollen~2|parccoedgwilym~Parc Coed Gwilym~1|pontybala~Pont y Bala~2|pontypridd~Pontypridd~3|riverfront~Riverfront~3|rogiet~Rogiet~3|ruthinmemorialplayingfields~Ruthin Memorial Playing Fields~3|swanseabay~Swansea Bay~2|teifimarshesnaturereserve~Teifi Marshes Nature Reserve~3|trelaipark~Trelai Park~2|wepre~Wepre~2|ypromenadabermaw~Y Promenâd, Abermaw~2|ypromenadllandrilloynrhos~Y Promenâd, Llandrillo-yn-Rhos~3
Scotland
aberdeen~Aberdeen~3|aeforest~Ae Forest~1|agnew~Agnew~3|anagachwoods~Anagach Woods~2|auldcathiedistrict~Auldcathie District~3|aviemore~Aviemore~1|ayr~Ayr~3|belladrum~Belladrum~3|bonessforeshore~Bo'ness Foreshore~2|camperdown~Camperdown, Dundee~3|castlewoods~Castle Woods~1|crathescastle~Crathes Castle~1|crichton~Crichton~2|cuningarloop~Cuningar Loop~1|deancastlecountrypark~Dean Castle Country Park~3|drumchapel~Drumchapel~2|drumpelliercountry~Drumpellier Country~1|duloch-juniors~Duloch junior~2|dunfermline~Dunfermline~2|edinburgh~Edinburgh~3|eglinton~Eglinton~2|elderpark~Elder Park~3|elgin~Elgin~3|ellon~Ellon~3|erskinewaterfront~Erskine Waterfront~1|falkirk~Falkirk~1|faskallyforest~Faskally Forest~2|forfarloch~Forfar Loch~2|fortwilliam~Fort William~3|ganavansands~Ganavan Sands~3|girvanprom~Girvan Prom~2|greenock~Greenock~3|haylodge~Hay Lodge~3|hazlehead~Hazlehead, Aberdeen~3|holyrood~Holyrood~1|kirkcaldy~Kirkcaldy~3|kirkwall~Kirkwall~3|ladymaryswalk~Lady Mary's Walk~1|lanarkmoor~Lanark Moor~2|largsprom~Largs Prom~3|lewscastle~Lews Castle~2|linwood~Linwood~3|livingston~Livingston~3|lochendwoods~Lochend Woods~3|lochleven~Loch Leven~2|meadowmill~Meadowmill~2|montrose~Montrose~3|nairnlinks~Nairn Links~3|oriam~Oriam~1|perth~Perth~3|plean~Plean~2|polkemmetcountry~Polkemmet Country~3|pollok~Pollok, Glasgow~3|portobello~Portobello, Edinburgh~3|riversideparkglenrothes~Riverside Park, Glenrothes~2|skinadin~Skinadin~2|springburn~Springburn, Glasgow~2|standrews~St Andrews~1|stonehaven~Stonehaven~3|strathclyde~Strathclyde~2|thurso~Thurso~2|tollcross~Tollcross, Glasgow~3|torvean~Torvean~3|troon~Troon~3|victoria~Victoria, Glasgow~3|wallaceneuk~Wallaceneuk~2|westbaydunoon~West Bay, Dunoon~3|westlinks~West Links~3
North East England
albert~Albert, Middlesbrough~3|ashingtoncommunitywoodland~Ashington Community Woodland~1|blythlinks~Blyth Links~3|darlingtonsouthpark~Darlington South Park~3|dentondene~Denton Dene~2|druridgebay~Druridge Bay~3|durham~Durham~3|elemorepark~Elemore Park~1|gateshead~Gateshead~1|hartlepool~Hartlepool~3|heritagecoastalpatheasington~Heritage Coastal Path, Easington~2|herringtoncountry~Herrington Country~3|jesmonddene~Jesmond Dene~1|jubilee~Jubilee~2|leazes~Leazes~1|newbigginbythesea~Newbiggin-by-the-Sea~2|prudhoeriverside~Prudhoe Riverside~3|redcar~Redcar~3|riverside~Riverside~2|sedgefield~Sedgefield~3|silksworth~Silksworth~2|southshields~South Shields~1|thedemesnes~The Demesnes~1|thepastures~The Pastures~1|tynegreen~Tyne Green~2|whitleybay~Whitley Bay~3|wynyardwoodland~Wynyard Woodland~2
West Midlands
alderfordlake~Alderford Lake~3|babbsmill~Babbs Mill~3|beacon~Beacon~1|bedworth~Bedworth~2|brueton~Brueton~3|cannockchase~Cannock Chase~1|cannonhill~Cannon Hill, Birmingham~3|chasewater~Chasewater~2|coventry~Coventry~3|eastpark~East Park~1|evesham~Evesham~1|hanley~Hanley~3|hereford~Hereford~3|kingsburywater~Kingsbury Water~2|leamington~Leamington~3|mortimerforest~Mortimer Forest~2|oaklands~Oaklands~3|pertonplayingfields~Perton Playing Fields~1|rugby~Rugby~3|severnvalleycountry~Severn Valley Country~3|shrewsbury~Shrewsbury~1|shrewsbury-juniors~Shrewsbury junior~2|stratforduponavon~Stratford-upon-Avon~2|suttonpark~Sutton Park~3|tamworthcastlegrounds~Tamworth Castle Grounds~1|telford~Telford~3|thewammy~The Wammy~3|trenthamgardens~Trentham Gardens~2|walsall~Walsall Arboretum~1|warwickracecourse~Warwick Racecourse~3|wolverhampton~Wolverhampton~2|woodgatevalleycountrypark~Woodgate Valley Country Park~2|worcester~Worcester~1|worcesterpitchcroft~Worcester Pitchcroft~2|wyreforest~Wyre Forest~2
North West England
alderleypark~Alderley Park~1|alexandra~Alexandra, Moss Side~3|barrow~Barrow~3|blackpool~Blackpool~3|bolton~Bolton~1|bramhall~Bramhall~3|burnley~Burnley~3|carlisle~Carlisle~3|chaddertonhall~Chadderton Hall~3|clarence~Clarence~2|clitheroecastle~Clitheroe Castle~1|congleton~Congleton~3|crewe~Crewe~3|crosby~Crosby~2|croxtethhall~Croxteth Hall~2|delamere~Delamere~3|fellfoot~Fell Foot, Newby Bridge~2|ford~Ford~3|haighwoodland~Haigh Woodland~2|heaton~Heaton~3|hyde~Hyde~3|hyndburn~Hyndburn~3|keswick~Keswick~3|lancaster~Lancaster~1|macclesfield~Macclesfield~1|marple~Marple~3|millom~Millom~2|morecambeprom~Morecambe Prom~2|northwich~Northwich~3|oldham~Oldham~3|ormskirk~Ormskirk~3|penningtonflash~Pennington Flash~2|salewater~Sale Water~2|southmanchester~South Manchester~3|southport~Southport~3|stamfordpark~Stamford Park~1|sthelens~St Helens~3|stretford~Stretford~2|tawdvalley~Tawd Valley~2|victoriaparkhaslingden-juniors~Victoria Park junior, Haslingden~2|warrington~Warrington~3|whinlatterforest~Whinlatter Forest~2|whitehaven~Whitehaven~3|widnes~Widnes~3|wilmslow~Wilmslow~3|witton~Witton~1|woodbank~Woodbank~2|worden~Worden~2|worsleywoods~Worsley Woods~1
South East England
aliceholt~Alice Holt~2|andover~Andover~3|ashford~Ashford~1|aylesbury~Aylesbury~3|banbury~Banbury~3|banstead~Banstead Woods~2|basingstoke~Basingstoke~3|bevendeandown~Bevendean Down~2|bicester~Bicester~3|blackpark~Black Park~2|bognorregis~Bognor Regis~3|bracknell-juniors~Bracknell junior~3|broadwater~Broadwater~1|buckingham~Buckingham~3|californiacountry~California Country~3|canterbury~Canterbury~2|chichester~Chichester~3|churchmead~Church Mead~3|clair~Clair~1|cranleigh~Cranleigh~3|dartfordheath~Dartford Heath~2|didcot~Didcot~1|dintonpastures~Dinton Pastures~3|eastbourne~Eastbourne~3|eastleigh~Eastleigh~3|edenbrookcountry~Edenbrook Country~3|fareham~Fareham~3|folkestone~Folkestone~3|fordingbridgerecreationground~Fordingbridge Recreation Ground~2|frimleylodge~Frimley Lodge~3|greatlines~Great Lines, Medway~1|greatsalterns~Great Salterns~3|greenhamcommon~Greenham Common, Newbury~1|greenpark~Green Park~3|guildford~Guildford~3|hastings~Hastings~3|havant~Havant~2|hernebaymemorialpark-juniors~Herne Bay Memorial Park junior~2|higginsonmarlow~Higginson, Marlow~3|hogmoorinclosure~Hogmoor Inclosure~3|horsham~Horsham~3|horspath~Horspath~2|hovepromenade~Hove Promenade~2|itchenvalleycountry~Itchen Valley Country~3|jeskynscommunitywoodland~Jeskyns Community Woodland~2|kilkennylanecountry~Kilkenny Lane Country~2|leeonthesolent~Lee-on-the-Solent~3|leybournelakes~Leybourne Lakes~1|linfordwood~Linford Wood~3|littlehamptonprom~Littlehampton Prom~3|lymingtonwoodside~Lymington Woodside~3|maidenhead~Maidenhead~3|maidstoneriverpark~Maidstone River Park~3|mallingrec~Malling Rec~2|margate~Margate~1|medina~Medina I.O.W.~1|meonvalleytrailwickham~Meon Valley Trail, Wickham~3|miltonkeynes~Milton Keynes~3|molevalley~Mole Valley~3|motepark~Mote Park~2|netleyabbey~Netley Abbey~3|nonsuch~Nonsuch~3|oxford~Oxford~2|peacehaven~Peacehaven~3|pegwellbay~Pegwell Bay~2|prestonpark~Preston Park, Brighton~1|prospect~Prospect~3|queenelizabeth~Queen Elizabeth~3|reading~Reading~3|reigatepriory~Reigate Priory~3|royaltunbridgewells~Royal Tunbridge Wells~1|rushmere~Rushmere~2|rushmoor~Rushmoor~3|sandhurstmemorial~Sandhurst Memorial~2|seafordbeach~Seaford Beach~3|shornewoods~Shorne Woods~2|sittingbourne~Sittingbourne~2|southampton~Southampton~3|southerntown-juniors~Southern Town junior~2|southsea~Southsea~3|swanley~Swanley~2|tilgate~Tilgate~3|tonbridge~Tonbridge~2|uckfield~Uckfield~1|universityparks~University Parks~3|walmeranddealseafront~Walmer and Deal Seafront~3|wendoverwoods~Wendover Woods~2|whitecliffelake~Whitecliffe Lake~3|whiteley~Whiteley~3|whitstable~Whitstable~3|winchester~Winchester~3|witney~Witney~1|woodley~Woodley~3|worthing~Worthing~1|wycomberye~Wycombe Rye~2
Greater London
allypally~Ally Pally~2|averyhill~Avery Hill~3|barking~Barking~1|beckenhamplace~Beckenham Place~1|beckton~Beckton~1|bethlemroyalhospital~Bethlem Royal Hospital~1|bexley~Bexley~3|bromley~Bromley~3|burgess~Burgess~2|bushy~Bushy~1|canonspark~Canons Park~3|catford~Catford~3|charlton~Charlton~3|claphamcommon~Clapham Common~1|crane~Crane Park~1|dulwich~Dulwich~3|finsbury~Finsbury~1|fulhampalace~Fulham Palace~3|gladstone~Gladstone~3|grovelands~Grovelands, Enfield~3|gunnersbury~Gunnersbury~3|hackneymarshes~Hackney Marshes~1|harrow~Harrow~2|harrowlodge~Harrow Lodge~2|harrowlodge-juniors~Harrow Lodge junior~1|highburyfields~Highbury Fields~3|hillyfields~Hilly Fields~3|hoblingwell~Hoblingwell~3|lloyd~Lloyd, Croydon~3|lordshiprecreationground~Lordship Recreation Ground~3|northalafields~Northala Fields~1|oakhill~Oak Hill~3|olddeerpark~Old Deer Park~3|orpington~Orpington~2|osterley~Osterley~2|peckhamrye~Peckham Rye~3|pymmes~Pymmes~3|raphael~Raphael~2|richmond~Richmond~3|riddlesdown~Riddlesdown~3|roundshaw~Roundshaw Downs~3|southnorwood~South Norwood~2|stockleycountry~Stockley Country~1|sunnyhill~Sunny Hill~1|sutcliffe~Sutcliffe~3|thamespathwoolwich~Thames Path, Woolwich~2|tootingcommon~Tooting Common~2|wansteadflats~Wanstead Flats~3|wimbledon~Wimbledon Common~2
East of England
altonwater~Alton Water~2|aruwrittle~ARU Writtle~3|barclay~Barclay~2|basildon~Basildon~1|bedford~Bedford~3|bensyardely~Ben's Yard, Ely~3|billericay~Billericay~3|blickling~Blickling~2|brandoncountrypark~Brandon Country Park~3|brentwood~Brentwood~2|brookleys~Brook Leys~2|bughunterwaters~Bug Hunter Waters~2|burnhamoncrouch~Burnham-on-Crouch~3|cassiobury~Cassiobury~3|castlepark~Castle Park~3|chalkwellbeach~Chalkwell Beach~3|chelmsfordcentral~Chelmsford Central~1|christchurchpark~Christchurch Park~3|clactonseafront~Clacton Seafront~2|clarecastle~Clare Castle~2|colchestercastle~Colchester Castle~1|coldhamscommon~Coldham's Common~1|downhammarketacademy~Downham Market Academy~1|dunstabledowns~Dunstable Downs~2|felixstowe~Felixstowe~2|ferrymeadows~Ferry Meadows~1|gadebridge~Gadebridge~1|gadebridgepark-juniors~Gadebridge Park junior~2|gorleston~Gorleston Cliffs~2|greatcornard~Great Cornard~3|greatdenham~Great Denham~3|greatnotley~Great Notley~3|gunpowder~Gunpowder~3|harlestonmagpies~Harleston Magpies~1|harlow~Harlow~3|harwich~Harwich~3|highwoods~Highwoods~3|hockleywoods~Hockley Woods~2|holkham~Holkham~2|houghtonhall~Houghton Hall~1|huntingdon~Huntingdon~3|jubileebedford~Jubilee, Bedford~2|kesgrave~Kesgrave~3|kingslynn~King's Lynn~3|letchworth~Letchworth~2|lowestoft~Lowestoft~2|lutonwardown~Luton Wardown~3|maldonprom~Maldon Prom~3|mildenhallhub~Mildenhall Hub~1|millenniumcountry~Millennium Country, Forest of Marston Vale~2|miltoncountry~Milton Country~2|panshanger~Panshanger~3|rendleshamforest~Rendlesham Forest~3|rickmansworth~Rickmansworth~3|rodingvalley~Roding Valley~3|sandringham~Sandringham~2|sheringham~Sheringham~2|sohamvillagecollege~Soham Village College~2|southend~Southend~2|southwoodhamferrers~South Woodham Ferrers~3|stalbans~St Albans~2|stanborough~Stanborough~2|stevenage~Stevenage~3|thetford~Thetford~3|thurrock~Thurrock, Orsett Heath~2|waltonpromenade~Walton Promenade~1|westmill~Westmill~2|wickfordmemorial~Wickford Memorial~3|wimpoleestate~Wimpole Estate~2|wisbech~Wisbech~2|wisbech-juniors~Wisbech junior~1
East Midlands
alvaston~Alvaston~1|ashbournerecreationground~Ashbourne Recreation Ground~2|beaconhillcountrypark~Beacon Hill Country Park~2|beeston~Beeston~1|bestwoodvillage~Bestwood Village~3|bittesbycountrypark~Bittesby Country Park~2|blackrocks~Black Rocks~3|boston~Boston~1|brackenhurstcampus~Brackenhurst Campus~2|braunstone~Braunstone~3|brierleyforest~Brierley Forest~2|brixworthcountry~Brixworth Country~2|colwick~Colwick~3|conkers~Conkers~3|corby~Corby~1|daventrycountrypark-juniors~Daventry Country Park junior~2|dishleyloughborough~Dishley, Loughborough~2|doddingtonhall~Doddington Hall~3|forestrec~Forest Rec~3|gedling~Gedling~2|glossop~Glossop~3|hastingshighschool~Hastings High School~1|irchestercountry~Irchester Country~2|kettering~Kettering~2|leicestervictoria~Leicester Victoria~2|lincoln~Lincoln~3|longeaton~Long Eaton~3|markeaton~Markeaton~2|marketbosworthcountrypark~Market Bosworth Country Park~2|marketharborough~Market Harborough~1|meltonmowbray~Melton Mowbray~3|monsaltrail~Monsal Trail~3|newark~Newark~3|northampton~Northampton~2|paviliongardens~Pavilion Gardens~3|poolsbrook~Poolsbrook~3|queenelizabethsgrammarschool~Queen Elizabeth's Grammar School~3|rosliston~Rosliston~3|rushcliffe~Rushcliffe~3|rutlandwater~Rutland Water~2|salceyforest~Salcey Forest~2|shipleycountry~Shipley Country~2|sixfieldsupton~Sixfields Upton~2|snowdenfield~Snowden Field~2|thonocklanefarm~Thonock Lane Farm~1|universityofnorthampton~University of Northampton~1|victoriaembankment~Victoria Embankment, Nottingham~2|watermeadcountrypark~Watermead Country Park~2|watermeadows~Watermeadows~3
Yorkshire and the Humber
armley~Armley~3|barnsley~Barnsley~3|baysgarthpark~Baysgarth Park~2|bramley~Bramley~1|chevinforest~Chevin Forest~3|cleethorpes~Cleethorpes~1|cliffecastle~Cliffe Castle~3|concord~Concord, Sheffield~1|conynghamhall~Conyngham Hall~1|crossflatts~Cross Flatts~2|dalbyforest~Dalby Forest~3|dewsbury~Dewsbury~3|eastholmesfield~East Holmes Field~3|goole~Goole~3|graves~Graves~2|halifax~Halifax~1|harrogate~Harrogate~1|harrogate-juniors~Harrogate junior~1|hillsborough~Hillsborough~2|hortonpark~Horton Park~3|huddersfield~Huddersfield~3|hull~Hull~3|humberbridge~Humber Bridge~2|listerpark~Lister Park, Bradford~1|middletonwoods~Middleton Woods~2|millfield~Millfield~3|millhouses~Millhouses~2|myrtle~Myrtle~1|normanbyhall~Normanby Hall~2|northallerton~Northallerton~1|penistone~Penistone~1|peterpan~Peter Pan~2|pontefract~Pontefract~3|potternewton~Potternewton~2|robertspark~Roberts Park~3|rothwell~Rothwell~3|roundhay~Roundhay~1|sandallpark~Sandall Park~1|scunthorpe~Scunthorpe~3|selby~Selby~3|sheffieldcastle~Sheffield Castle~2|skipton~Skipton~3|thecindertrack~The Cinder Track, Whitby~3|thorpperrow~Thorp Perrow~2|wakefieldthornes~Wakefield Thornes~1|waverleylakes~Waverley Lakes~3|woodhousemoor~Woodhouse Moor~3|woodlandsscarborough~Woodlands, Scarborough~3|york~York~3
South West England
ashtoncourt~Ashton Court~2|barnstaple~Barnstaple~2|bathskyline~Bath Skyline~3|bideford~Bideford~3|bournemouth~Bournemouth~2|brickfieldspark~Brickfields Park~1|burrowsfield-juniors~Burrow's Field junior~2|centralplymouth~Central, Plymouth~3|cheltenham~Cheltenham~1|chippenham~Chippenham~3|chippingsodbury~Chipping Sodbury~1|cirencester~Cirencester~2|clevedonsalthousefields~Clevedon Salthouse Fields~2|collettpark-juniors~Collett Park junior~2|cranbrookcountrypark~Cranbrook Country Park~2|eastville~Eastville~2|exeterriverside~Exeter Riverside~1|exmouth~Exmouth~2|forestofdean~Forest of Dean~3|gloucestercity~Gloucester City~2|greendalefarmshop~Greendale Farm Shop~2|heartlands~Heartlands~3|highcliffebeach~Highcliffe Beach~2|landsend~Land's End~2|longrunmeadow~Longrun Meadow~1|lydiard~Lydiard~2|lydney~Lydney~3|marlboroughcommon~Marlborough Common~3|melksham~Melksham~2|minehead~Minehead~1|plymvalley~Plymvalley~3|pomphreyhill~Pomphrey Hill~3|poole~Poole~1|quakerswalk~Quakers Walk~3|salisbury~Salisbury~3|seaton~Seaton~1|sevenfields~Seven Fields~3|sharphamestate~Sharpham Estate~3|simmonspark~Simmons Park~2|southwickcountrypark~Southwick Country~2|stmarys~St Mary's~1|tamarlakes~Tamar Lakes~2|tamartrails~Tamar Trails~3|tetburygoodsshed~Tetbury Goods Shed~3|thegreatfield~The Great Field~3|threebrooks~Three Brooks~2|tidworth~Tidworth~3|torbayvelopark~Torbay Velopark~3|uptonhouse~Upton House~2|weymouth~Weymouth~1|woolacombedunes~Woolacombe Dunes~3|wotton~Wotton~1
Northern Ireland
belvoirforest~Belvoir Forest~2|castlewellan~Castlewellan~2|citypark~Citypark, Craigavon~2|claudycountrypark~Claudy Country Park~2|comber~Comber~3|crawfordsburncountry~Crawfordsburn Country~2|derrycity~Derry City~1|derrynoidforest~Derrynoid Forest~2|ecos~Ecos, Ballymena~1|enniskillen~Enniskillen~2|loughmacrory~Loughmacrory~3|lurganpark~Lurgan Park~1|montaltoestate~Montalto Estate~2|newrygreenway~Newry Greenway~3|orangefield~Orangefield~2|ormeau~Ormeau~2|portrush~Portrush~2|portrush-juniors~Portrush junior~1|stormont~Stormont~3|thefishermanswalk~The Fisherman's Walk~3|valley~Valley, Newtownabbey~3|wallace~Wallace, Lisburn~1|waterworks~Waterworks, Belfast~3
Channel Islands and Isle of Man
guernsey~Guernsey~1|jersey~Jersey~3|nobles~Nobles~1`;

/** Puts "parkrun" back where parkrun's own names have it: before any ", Town" part. */
const fullName = (short: string) => {
  const [head, ...rest] = short.split(", ");
  return [`${head} parkrun`, ...rest].join(", ");
};

export const FESTIVE_PARKRUNS: FestiveParkrun[] = (() => {
  const lines = DATA.split("\n");
  const out: FestiveParkrun[] = [];
  for (let i = 0; i < lines.length; i += 2) {
    const region = lines[i];
    for (const item of lines[i + 1].split("|")) {
      const [slug, short, days] = item.split("~");
      const d = Number(days);
      out.push({ slug, name: fullName(short), region, christmas: (d & 1) === 1, newYear: (d & 2) === 2, junior: slug.endsWith("-juniors") });
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, "en"));
})();

const BY_SLUG = new Map(FESTIVE_PARKRUNS.map((p) => [p.slug, p]));

/** Whether an event is on for Christmas Day and/or New Year's Day (undefined when it is on for neither). */
export const festiveFor = (slug: string) => BY_SLUG.get(slug);

export const festiveCounts = () => ({
  christmas: FESTIVE_PARKRUNS.filter((p) => p.christmas).length,
  newYear: FESTIVE_PARKRUNS.filter((p) => p.newYear).length,
  both: FESTIVE_PARKRUNS.filter((p) => p.christmas && p.newYear).length,
  all: FESTIVE_PARKRUNS.length,
});

export const parkrunCourseUrl = (slug: string) => `https://www.parkrun.org.uk/${slug}/`;
