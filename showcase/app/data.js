// Example data only. No real businesses. One set per industry.
'use strict';
const T = {
  kafe: { label: 'Kafé', name: 'Kafé Linnéa', owner: 'Elin', guest: 'gäster', hist: { 5: 27, 4: 7, 3: 2, 2: 1, 1: 1 }, replied: 35,
    neighbours: [['Kafé Tallkotten', 212], ['Bryggan Kaffebar', 96], ['Kanelhörnan', 57]],
    reviews: [
      { n: 'Sara L.', s: 5, d: 0, t: 'Bästa kanelbullen i stan! Personalen är så trevlig.', r: 'Tack Sara! Bullarna bakas varje morgon, så det här värmer. Prova kardemummabullen nästa gång, den är personalens favorit. /Elin' },
      { n: 'Karin O.', s: 2, d: 1, t: 'Gott kaffe, men jag fick vänta 20 minuter på mackan en lördag.', r: 'Hej Karin, tack för att du säger till, och förlåt för väntan. På lördagar mellan 11 och 14 har vi varit för få bakom disken. Nu är vi en till på de passen. Hoppas du ger oss en ny chans! /Elin' },
      { n: 'Ahmed R.', s: 4, d: 2, t: 'Mysigt ställe och bra havrelatte. Lite trångt vid fönstret.', r: 'Tack Ahmed! Kul att latten föll i smak. Fönsterborden är populära, men vardagar före tio brukar det vara lugnare. /Elin' },
      { n: 'Emma W.', s: 5, d: 4, t: 'Perfekt ställe att jobba från, bra wifi och gott kaffe.', r: 'Tack Emma! Välkommen tillbaka med datorn, påfyllning av bryggkaffe ingår alltid. /Elin', pub: true },
      { n: 'Jonas P.', s: 5, d: 6, t: 'Underbar morotskaka.', r: 'Tack Jonas! Morotskakan är vår egen mormors recept. /Elin', pub: true } ],
    likes: 'Bullarna, personalen, stämningen', dislikes: 'Väntetid på lördagar', action: 'Sätt in en extra person 11–14 på lördagar',
    themes: [['Bullar och bakverk', 14, 1], ['Personalen', 11, 1], ['Väntetid', 4, 0], ['Trångt vid fönstret', 2, 0]],
    quote: 'Bästa kanelbullen i stan!', quoteBy: 'Sara',
    post: 'Sara tycker att vi har stans bästa kanelbulle, och vem är vi att säga emot? 🥐\nBullarna bakas varje morgon från kvart i sex. Kom förbi i helgen!\n#kanelbulle #fika',
    mailSubj: 'Nytt i höst: kardemummabullar varje lördag',
    mail: 'Hej!\n\nTack för att du fikar hos oss. I höst bakar vi kardemummabullar varje lördag, och på fredagar får du 10 % på en hel långpanna att ta med till jobbet.\n\nVi ses vid disken!\nElin och gänget på {name}',
    chat: [
      ['Hur får vi fler recensioner?', 'Ni har fått 12 recensioner via NFC-kortet på fyra veckor, det funkar. Ställ ett kort till vid fönsterborden där folk sitter länge, och be personalen nämna det när någon säger att det var gott. Då borde ni gå om Kanelhörnan inom ett par månader.'],
      ['Vad gör vi åt väntetiden på lördagar?', 'Fyra recensioner senaste månaden nämner väntetid, alla på lördagar mellan 11 och 14. Det är er enda tydliga klagan. En extra person de timmarna, eller färdiga mackor i disken från 11, löser det mesta.'],
      ['När ska vi posta på Instagram?', 'Era gäster är mest aktiva torsdag–fredag kl. 7–9 när de planerar helgen. Posta veckans bakverk torsdag morgon, jag har redan gjort ett utkast under Marknad.'] ] },

  rest: { label: 'Restaurang', name: 'Restaurang Bryggan', owner: 'Marco', guest: 'gäster', hist: { 5: 25, 4: 8, 3: 3, 2: 1, 1: 1 }, replied: 35,
    neighbours: [['Sjökrogen', 248], ['Trattoria Ponte', 131], ['Hamnköket', 64]],
    reviews: [
      { n: 'Lisa H.', s: 5, d: 0, t: 'Fantastisk fisksoppa och supertrevlig servering. Vi kommer tillbaka!', r: 'Tack Lisa! Fisksoppan lagas på dagens fångst, så den ändras lite från vecka till vecka. Välkomna tillbaka, fråga gärna efter veckans dessert. /Marco' },
      { n: 'Peter S.', s: 2, d: 1, t: 'Maten var god men vi väntade 45 minuter på varmrätten en fredag.', r: 'Hej Peter, tack för att du berättar, och förlåt för väntan. Köket har varit för hårt bokat på fredagar. Nu tar vi färre bord per sittning så att maten kommer i tid. Hoppas vi ses igen. /Marco' },
      { n: 'Sofia K.', s: 4, d: 2, t: 'Härlig utsikt och bra vinlista. Lite hög ljudnivå inne.', r: 'Tack Sofia! Kul att du gillade vinlistan. Vill du ha det lugnare kan du boka bord på terrassen eller före 18. /Marco' },
      { n: 'David M.', s: 5, d: 3, t: 'Bästa räkmackan på västkusten.', r: 'Tack David! Räkorna handskalas varje morgon, så det betyder mycket. /Marco', pub: true },
      { n: 'Helena G.', s: 5, d: 5, t: 'Firade vår bröllopsdag här, allt var perfekt.', r: 'Grattis Helena, och tack för att ni valde oss för en så fin dag! /Marco', pub: true } ],
    likes: 'Fisksoppan, utsikten, servicen', dislikes: 'Väntetid på fredagar', action: 'Ta färre bord per sittning på fredagar',
    themes: [['Fisk och skaldjur', 16, 1], ['Servicen', 12, 1], ['Väntetid', 5, 0], ['Ljudnivå', 3, 0]],
    quote: 'Fantastisk fisksoppa och supertrevlig servering.', quoteBy: 'Lisa',
    post: 'Lisa sa det bäst: fantastisk fisksoppa. 🐟\nVeckans soppa lagas på dagens fångst från hamnen. Boka bord via länken i bion.\n#fisksoppa #västkusten',
    mailSubj: 'Höstmenyn är här, och terrassen har värme',
    mail: 'Hej!\n\nHöstmenyn är här, med hummersoppa och veckans fångst. Terrassen är öppen med värmelampor hela oktober.\n\nBoka bord genom att svara på mejlet eller ring oss.\nMarco och köket på {name}',
    chat: [
      ['Hur får vi fler recensioner?', 'Lägg NFC-kortet i notan när ni lämnar den, då blippar gästen medan de ändå sitter kvar. Ni har fått 12 recensioner via kortet på fyra veckor. Med kortet vid varje bord borde ni gå om Hamnköket inom kort.'],
      ['Vad gör vi åt väntetiden på fredagar?', 'Fem recensioner senaste månaden nämner väntetid, nästan alla en fredag efter 19. Färre bord per sittning eller en enklare fredagsmeny skulle ta bort er vanligaste klagan.'],
      ['Vilken rätt ska vi lyfta i marknadsföringen?', 'Fisksoppan nämns i 16 recensioner, alltid positivt. Den är er starkaste rätt. Jag har gjort ett Instagram-inlägg om den under Marknad.'] ] },

  salong: { label: 'Salong', name: 'Salong Lina', owner: 'Lina', guest: 'kunder', hist: { 5: 29, 4: 5, 3: 2, 2: 1, 1: 1 }, replied: 35,
    neighbours: [['Hårstudion City', 187], ['Klipp & Färg', 92], ['Barberaren', 55]],
    reviews: [
      { n: 'Maja E.', s: 5, d: 0, t: 'Lina är en stjärna, äntligen en klippning jag är nöjd med!', r: 'Tack Maja, vad glad jag blir! Välkommen tillbaka om 6–8 veckor så håller vi formen. /Lina' },
      { n: 'Anna B.', s: 2, d: 1, t: 'Fint resultat, men jag fick vänta 25 minuter på min tid.', r: 'Hej Anna, tack för att du säger till, och förlåt att du fick vänta. Vi har lagt in mer tid mellan bokningarna så att det inte händer igen. Hoppas vi ses snart. /Lina' },
      { n: 'Omar F.', s: 4, d: 2, t: 'Bra skäggtrimning och schysst pris. Svårt att hitta parkering.', r: 'Tack Omar! Kul att du var nöjd. Tips: efter 17 finns det gratis parkering på gatan bakom salongen. /Lina' },
      { n: 'Julia S.', s: 5, d: 4, t: 'Bästa färgningen jag gjort. Tog tid att förklara allt.', r: 'Tack Julia! Det är ditt hår, så du ska veta exakt vad vi gör. /Lina', pub: true },
      { n: 'Erik L.', s: 5, d: 6, t: 'Snabbt, proffsigt och trevligt.', r: 'Tack Erik, välkommen tillbaka! /Lina', pub: true } ],
    likes: 'Klippningen, bemötandet, färgningen', dislikes: 'Förseningar på eftermiddagen', action: 'Lägg 10 minuter extra mellan bokningar efter 14',
    themes: [['Klippning och färg', 15, 1], ['Bemötandet', 12, 1], ['Förseningar', 4, 0], ['Parkering', 2, 0]],
    quote: 'Äntligen en klippning jag är nöjd med!', quoteBy: 'Maja',
    post: 'Det här gör vår vecka. Tack Maja! ✂️\nVi har lediga tider på torsdag och fredag, boka via länken i bion.\n#frisör #klippning',
    mailSubj: 'Lediga tider i december, boka innan jul',
    mail: 'Hej!\n\nDecember fylls snabbt. Boka din tid före jul nu, så bjuder vi på en inpackningsbehandling till klippningen.\n\nVarma hälsningar\nLina på {name}',
    chat: [
      ['Hur får vi fler recensioner?', 'Ha NFC-kortet vid kassan och be kunden blippa medan du tar betalt, när de precis sett sig i spegeln. Ni har fått 12 recensioner via kortet på fyra veckor. Fortsätter det så går ni om Barberaren inom ett par månader.'],
      ['Vad gör vi åt förseningarna?', 'Fyra recensioner senaste månaden nämner väntan, alla efter 14. Eftermiddagarna är överbokade. Lägg 10 minuter mellan bokningarna efter 14, så försvinner er enda tydliga klagan.'],
      ['Hur fyller vi luckor i kalendern?', 'Torsdagar och fredagar förmiddag har flest luckor. Skicka ett kort nyhetsbrev med lediga tider på måndagar. Jag har gjort ett utkast under Marknad.'] ] },

  bageri: { label: 'Bageri', name: 'Bageri Kornet', owner: 'Johan', guest: 'kunder', hist: { 5: 28, 4: 6, 3: 2, 2: 1, 1: 1 }, replied: 35,
    neighbours: [['Stadsbageriet', 203], ['Surdegsboden', 88], ['Konditori Rosen', 59]],
    reviews: [
      { n: 'Eva N.', s: 5, d: 0, t: 'Surdegsbrödet är det bästa jag ätit. Värt varje krona.', r: 'Tack Eva! Surdegen har vi matat varje dag sedan vi öppnade, så det här värmer. Prova rågbrödet på fredagar också. /Johan' },
      { n: 'Nils T.', s: 2, d: 1, t: 'Kanelbullarna var slut redan vid tio på lördagen.', r: 'Hej Nils, förlåt, det är tråkigt att gå därifrån tomhänt. Nu bakar vi en extra sats på lördagar, och du kan alltid förbeställa till dagen efter. /Johan' },
      { n: 'Lea M.', s: 4, d: 2, t: 'Supergott, men kön var lång på morgonen.', r: 'Tack Lea! Morgonrusningen är både kul och jobbig för oss. Nu öppnar vi en andra kassa mellan 8 och 9. /Johan' },
      { n: 'Fredrik A.', s: 5, d: 3, t: 'Lussekatterna är magiska.', r: 'Tack Fredrik! Saffranet köper vi från en liten odling på Gotland. /Johan', pub: true },
      { n: 'Ingrid K.', s: 5, d: 5, t: 'Trevligaste bageriet i stan.', r: 'Tack Ingrid, välkommen tillbaka! /Johan', pub: true } ],
    likes: 'Surdegsbrödet, kanelbullarna, personalen', dislikes: 'Slutsålt på lördagar', action: 'Baka en extra sats bullar på lördagar',
    themes: [['Surdegsbröd', 15, 1], ['Bullar', 12, 1], ['Slutsålt', 4, 0], ['Kö på morgonen', 3, 0]],
    quote: 'Surdegsbrödet är det bästa jag ätit.', quoteBy: 'Eva',
    post: 'När Eva säger att det är det bästa brödet hon ätit blir vi lite rörda. 🍞\nSurdegen är matad varje dag sedan vi öppnade. Förbeställ till helgen i butiken.\n#surdeg #bageri',
    mailSubj: 'Lussekatter från 1 december, förbeställ nu',
    mail: 'Hej!\n\nFrån 1 december bakar vi lussekatter med gotländskt saffran varje morgon. Förbeställ till lucia eller jobbets fika genom att svara på mejlet.\n\nHälsningar\nJohan på {name}',
    chat: [
      ['Hur får vi fler recensioner?', 'Ställ NFC-kortet vid kassan där kunden ändå väntar på växel. Ni har fått 12 recensioner via kortet på fyra veckor. Fortsätter det så går ni om Konditori Rosen inom ett par månader.'],
      ['Vad gör vi åt att det tar slut?', 'Fyra recensioner senaste månaden nämner att bullarna var slut, alla en lördag före elva. En extra sats på lördagar och förbeställning via mejl löser det.'],
      ['Vad ska vi lyfta i marknadsföringen?', 'Surdegsbrödet nämns i 15 recensioner, alltid positivt. Det är det folk kommer för. Jag har gjort ett inlägg om det under Marknad.'] ] }
};
const WEEKS = [['v. 46', 9], ['v. 47', 12], ['v. 48', 11], ['v. 49', 15]];
const NFC_REVIEWS = 12, SUBSCRIBERS = 312;
const WEB = [
  ['Lägg till julöppettider på Google', 'Många söker på öppettider i december'],
  ['Visa era bästa recensioner på hemsidan', 'Fem utvalda femstjärniga, uppdateras själv'],
  ['Lägg till en tydlig knapp: Hitta hit', 'Mobilbesökare letar efter adressen först']
];

// "Vad ska jag göra den här veckan?" (used by the sales presentation's advisor scene: ?film=advisor&ask=3)
Object.entries({
  kafe: 'Tre saker, tio minuter. Godkänn de 3 svaren som väntar. Sätt in en extra person 11–14 på lördag, väntetiden är er enda tydliga klagan. Och posta inlägget om Saras kanelbulle på torsdag morgon. Resten sköter jag 😊',
  rest: 'Tre saker, tio minuter. Godkänn de 3 svaren som väntar. Ta färre bord per sittning på fredag, väntetiden är er vanligaste klagan. Och posta inlägget om Lisas fisksoppa på torsdag. Resten sköter jag 😊',
  salong: 'Tre saker, tio minuter. Godkänn de 3 svaren som väntar. Lägg 10 minuter extra mellan bokningarna efter 14, förseningarna är er enda tydliga klagan. Och posta Majas recension på torsdag. Resten sköter jag 😊',
  bageri: 'Tre saker, tio minuter. Godkänn de 3 svaren som väntar. Baka en extra sats bullar på lördag, slutsålt är er vanligaste klagan. Och posta Evas recension om surdegsbrödet på torsdag. Resten sköter jag 😊'
}).forEach(([k, a]) => T[k].chat.push(['Vad ska jag göra den här veckan?', a]));

// the agent's morning shift, built from each business's own data
function agentPlan(d, name) {
  const st = stats0(d), wait = d.reviews.filter((r) => !r.pub);
  const nb = d.neighbours.map((n) => n[0]);
  return {
    tasks: [
      { k: 'rev', name: 'Svar på recensioner', steps: [`Läser ${wait.length} nya recensioner`, ...wait.map((r) => `Skriver svar till ${r.n}`)], result: `${wait.length} svar väntar på ditt ok`, wait: true, at: '06:02' },
      { k: 'nb', name: 'Grannarna', steps: [`Hämtar ${nb.length} grannar på Google`, 'Jämför antal recensioner'], result: `${st.gap} recensioner kvar till ${st.next[0]}`, at: '06:04' },
      { k: 'rep', name: 'Veckorapport', steps: [`Läser alla ${st.n} recensioner`, 'Letar mönster'], result: `Klagan v. 49: ${d.dislikes.toLowerCase()}`, at: '06:06' },
      { k: 'mkt', name: 'Instagram och nyhetsbrev', steps: ['Väljer veckans bästa recension', 'Gör inlägget', `Skriver nyhetsbrev till ${SUBSCRIBERS}`], result: '2 utkast väntar på ditt ok', wait: true, at: '06:11' },
      { k: 'web', name: 'Hemsidan', steps: ['Kollar Google-profilen', 'Testar hemsidan i mobilen'], result: `${WEB.length} förslag`, at: '06:14' }
    ],
    log: [
      ['06:00', 'Startade morgonpasset'],
      ['06:01', `Hämtade ${wait.length} nya recensioner från Google`],
      ['06:02', `Skrev ${wait.length} svar, ett med en ursäkt till ${wait[1].n}`],
      ['06:04', `Jämförde med ${nb.slice(0, -1).join(', ')} och ${nb[nb.length - 1]}`],
      ['06:06', 'Skrev veckorapporten för v. 49'],
      ['06:09', `Gjorde Instagram-inlägg av ${d.quoteBy}s femstjärniga recension`],
      ['06:11', `Skrev nyhetsbrev till ${SUBSCRIBERS} ${d.guest}`],
      ['06:14', `Hittade ${WEB.length} förbättringar för hemsidan`]
    ]
  };
}
function stats0(d, reviews = d.reviews) {
  const h = d.hist, n = Object.values(h).reduce((a, b) => a + b, 0);
  const avg = Object.entries(h).reduce((a, [k, v]) => a + k * v, 0) / n;
  const replied = d.replied + reviews.filter((r) => r.pub && r.mine).length;
  const nb = d.neighbours, next = nb[nb.length - 1];
  return { n, avg: avg.toFixed(1).replace('.', ','), waiting: reviews.filter((r) => !r.pub).length, replied, rate: Math.round(replied / n * 100), next, gap: next[1] - n + 1 };
}
console.assert(Object.values(T).every((d) => Object.values(d.hist).reduce((a, b) => a + b, 0) === 38), 'each industry has 38 reviews');
console.assert(Object.values(T).every((d) => d.replied + d.reviews.filter((r) => !r.pub).length === 38), 'replied + waiting = all reviews');
console.assert(WEEKS.reduce((a, w) => a + w[1], 0) === 47, 'blipps add up');
