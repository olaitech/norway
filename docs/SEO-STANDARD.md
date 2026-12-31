# Trips Norway – Permanent SEO, AEO, GEO, sikkerhet og ytelse

Referansedato: 30.12.2026. Gjelder alle utviklingsfaser. Denne standarden skal legges i `docs/SEO-STANDARD.md` og refereres fra `AGENTS.md` og reiseplanleggerens veikart. Den supplerer eksisterende prosjektregler; den gir ikke tillatelse til push, deploy, migrasjoner eller betalte tjenester.

## 1. Utviklingsprinsipper

- Les AGENTS.md og relevant prosjekt-, sikkerhets-, design-, innholds- og SEO-dokumentasjon. Bruk eksisterende Next.js App Router og metadataarkitektur. Ingen Vite-prerendering eller ny SEO-stack.
- Integrer SEO, AEO (svarorientert innhold), GEO (synlighet i generative søk), tilgjengelighet, sikkerhet og ytelse i hver milepæl. Kontroller oppdatert offisiell Google-dokumentasjon ved relevante milepæler; dokumenter dato, endringer og konsekvenser.
- Behold Nordic Fjord Editorial-identiteten, mobile brukeropplevelser og redusert bevegelse. Grunnleggende reiseplanlegging skal være gratis.
- La funksjonell utvikling fortsette; fiks kritiske feil innen godkjent omfang, ikke start en omfattende SEO-ombygging uten dokumentert behov.

## 2. Innhold og søkekvalitet

- Mennesker først: hver indekserbar side må ha et selvstendig formål, presis lokal informasjon og reell nytte. Bruk kilder, originalt/redaksjonelt kvalitetssikret innhold og praktiske svar.
- Ikke massepubliser tynt eller duplisert innhold, AI-artikler uten merverdi, automatiske sted/aktivitet-kombinasjoner, søkeordstopping, kopierte partnertekster, oppdiktede erfaringer, anmeldelser eller manipulerende lenker. AI er et hjelpemiddel, ikke en automatisk publiseringsgodkjenning.
- Bruk faktiske innholdsendringer til å begrunne endring av publiserings-/oppdateringsdato. Vis separat når dynamiske data ble oppdatert; ikke simuler ferskhet.

## 3. Publisering og indeksering

- Kandidater: destinasjoner, byer/tettsteder, attraksjoner, kvalitetssikrede reiseruter, camping/overnatting, offentlige guider og ladestasjoner med vesentlig selvstendig verdi. Ingen automatisk indeksrett bare fordi objektet finnes i en database/API.
- Bruk en eksplisitt publiserings-/indekseringsstatus for nye sidetyper, standard ikke indekserbar inntil innhold og tilgang er godkjent. Kun kanoniske, godkjente, offentlige 200-sider i sitemap.
- Private planer, kontoer/admin, favoritter, midlertidige søk, uendelige filterkombinasjoner, test/preview og uferdige sider skal ikke indekseres som standard. Privat innhold krever autentisering og objektbasert autorisasjon; noindex er ikke tilgangskontroll. Delte planer skal være opt-in, ikke automatisk søkbare; verifiser tilgang og tilbakekalling før lansering.
- Behold `/map` som offentlig kanonisk inngang, `/routes` som rutehub og eksisterende destinasjons-URL-er/omdirigeringer. Ikke generer kombinasjoner av ruter, filtre, koordinater, zoom og sortering som egne indekserbare landingssider. Bruk klienttilstand/fragment der egnet; avgrens synlige URL-er og kontrollert crawlbarhet.

## 4. Teknisk SEO

- Gjenbruk Next.js metadata, unike relevante titler/metabeskrivelser, logisk overskriftsstruktur, URL-er, kanoniske lenker, Open Graph, interne lenker og `app/sitemap.ts`. Behold eksisterende `app/robots.txt` med mindre en konkret endring er godkjent. Bruk korrekt hreflang ved faktiske språkversjoner.
- Bruk riktige HTTP-statuskoder og 301/permanent redirect ved permanente flyttinger; unngå soft 404, løkker, ødelagte lenker og irrelevante canonical-mål. Canonical er et signal, ikke privatlivskontroll; ikke canonicaliser ulike destinasjoner til forsiden. Hold canonical i server-HTML og renderet HTML konsistent.
- Offentlige sider som skal avindekseres med noindex må være tilgjengelige for Googlebot slik at direktivet kan leses; ikke blokker dem i robots.txt samtidig. Skill håndtering av eksisterende indekserte filter-URL-er fra forebygging av nye crawl-feller. Private ressurser skal ikke åpnes for å få noindex lest.
- Sitemap lastmod må være pålitelig; bruk faktiske vesentlige sideendringer, ikke dagens dato eller lavt begrunnet standarddato. Utelat ukjent lastmod fremfor å dikte. Google ignorerer priority/changefreq; de er ikke rangeringssignaler.

## 5. Kart og JavaScript

- Behold viktig, offentlig destinasjons- og ruteinformasjon som lesbar HTML med SSR/SSG der egnet; ikke legg all verdi i markører, canvas eller klientbaserte API-kall. Kartet kan være interaktivt og lastes dynamisk.
- Behold fungerende navigasjon, tilgjengelige listealternativer, tastaturbetjening, fokus, mobil layout og lesbare etiketter. Sikkerhet og redusert bevegelse gjelder også kart.
- Unngå ukontrollerte kart- og filter-URL-er, crawlerutløste dyre beregninger og utilsiktede offentlige reiseplaner.

## 6. AEO/GEO

- Følg Googles AI Optimization Guide: konkret svar på faktiske reisespørsmål, lokal ekspertise og original nytte, etterprøvbare kilder, relevant bilde-/videoinnhold, praktiske råd, tabeller og oppdaterte fakta.
- Vanlige SEO-prinsipper gjelder for AI-søk. Ingen spesialmarkup eller masseproduserte AI-spørsmålsvarianter for å manipulere resultater. `llms.txt` og spesielle AI-tagger er ikke Google-krav eller dokumenterte Google-rangeringsfordeler. Behold eksisterende llms-filer der prosjektet bruker dem av andre grunner; ikke fjern eller bygg dem om uten behov.
- Ingen løfter om rangering, rich results, AI-sitering eller trafikk.

## 7. Strukturerte data

- Vurder Organization, WebSite, BreadcrumbList, Place, TouristAttraction, TouristDestination, TouristTrip, Hotel, Campground, Event og Article når de presist beskriver synlig og korrekt innhold. Schema.org-gyldighet betyr ikke Google rich-result-støtte. Bruk Googles aktuelle støtteliste og relevant validator; ingen falske stjerner eller anmeldelser.
- FAQ kan beholdes for brukerverdi. Google sluttet å vise FAQ-rich-results 07.05.2026. Eksisterende ekte FAQ-innhold skal ikke fjernes bare av denne grunn; unngå ny markup kun for den avviklede funksjonen.

## 8. Core Web Vitals og tilgjengelighet

- Mål god LCP (≤ 2,5 s), INP (≤ 200 ms) og CLS (≤ 0,1) ved 75-persentilen for feltdata, når tilstrekkelige data finnes; vurder mobil og desktop. Lighthouse/lokal test er labindikatorer, ikke feltbevis.
- Mål baseline før endringer; mål relevante regresjoner etterpå. Dokumenter eksperiment, utstyr og begrensninger. Ikke lov feltmål uten data.
- Dynamisk last tunge kartkomponenter, optimaliser bilder, reserver plass, begrens JavaScript/API-kall og kostnader, cache innen ferskhets- og lisenskrav, optimaliser databaseoppslag. Unngå horisontal scrolling. Test tastatur, fokus, kontrast, skjermleserrelevante navn og redusert bevegelse.

## 9. Datakvalitet, personvern og sikkerhet

- Kilde, lisens, kildeoppdatering, hentetidspunkt, eventuell utløpsdato og datastatus på relevante data. Skill estimert, observert, planlagt, bekreftet, utdatert og utilgjengelig informasjon. Ikke oppdikt priser, åpningstider, ladekapasitet/ledighet, fergeavganger eller kjøretid. Testdata skal merkes og aldri presenteres som live.
- For NOBIL, MET, vegdata, ferger og andre leverandører: respekter vilkår, autentisering, kvoter, begrenset cache, attribusjon og gjenbruk. Hold private planer og GPS utenfor delte cacher og logger; GPS krever eksplisitt tillatelse og skal ikke spore kontinuerlig uten formål/samtykke.
- Server-side nøkler og validering, minst mulig tilgang, objektkontroll, fornuftige kvoter og kontrollert nedetidsoppførsel. Aldri eksponer hemmeligheter eller bruk autentisering/noindex som erstatning for hverandre.
- Farevarsler skal beholde vesentlig kildekontekst, gyldighet og geografisk presisjon. Ingen garanti om sikker rute eller tilgjengelighet.

## 10. Kommersielle funksjoner

- Forbered affiliate, sponsede oppføringer, bestilling, lokale partnere, fremtidig premium/B2B og personvernvennlig statistikk. Tydelig merk kommersielle samarbeid. Bruk `rel="sponsored"` for betalte lenker og `rel="ugc"` for relevante brukergenererte lenker.
- Uavhengig reiseinformasjon og sikkerhet skal ikke forringes av sponsing. Ingen tynne affiliate-sider eller falsk anbefaling. Ingen betaling, abonnement, ny betalt tjeneste eller produksjonsendring uten eksplisitt godkjenning.

## 11. Automatiserte kvalitetsporter

- Gjenbruk `npm run check:seo`, `npm run check:aeo` og relevante eksisterende crawlbarhets-, lint-, type-, build- og testkommandoer etter verifisering i package.json. Live crawl krever godkjent mål og skal være lesende. Ikke svekk eksisterende sikkerhetstester.
- For berørte ruter: sjekk metadata, canonical, sitemap, robots/noindex, statuskoder, interne lenker, synlig HTML, strukturert data, private/offentlige tilgangsregler, responsive layout og ytelse. Test at tilfeldige zoom-/filterkombinasjoner ikke blir indekserbare og at nye ikke-godkjente sider er utelatt fra sitemap.
- Dokumenter testresultater, historiske versus nye avvik og gjenstående verifikasjon i prosjektstatus. Kritisk ny tilgangslekkasje, feilindeksering, uriktig data eller alvorlig regresjon stopper berørt release; andre uavhengige oppgaver kan fortsette.

## 12. Search Console og oppfølging

- Følg dekning/indeksering, sitemap, Core Web Vitals, søketrafikk, strukturerte data og generative søk der rapportene er tilgjengelige for eiendommen. Google annonserte 01.12.2026 nye AI-målinger, inkludert klikk/CTR, samt gradvis utrulling av søkegrupper og impression share. Ikke påstå at Trips Norway allerede har tilgang; verifiser faktisk eiendom og tilgang før bruk.
- Ikke opprett kontoer, koble nye tjenester eller endre produksjonskonfigurasjon uten godkjenning. Ikke konkluder med årsak til trafikkfall fra tidsmessig korrelasjon alene.

## 13. Gjennomføring i lokal arbeidsgren

1. Les lokal AGENTS.md og dokumentasjonen; behold eksisterende regler og Next.js-genererte blokker. Legg inn en kort permanent henvisning til denne filen for alle fremtidige utviklingsoppgaver. Oppdater veikartet med samme kvalitetsport i hver fase.
2. Gjør en avgrenset baseline av eksisterende kode og skriv funn som kritisk nå / løpende / før lansering. Bevar eksisterende god SEO/AEO-funksjonalitet og kanoniske URL-er.
3. Gjennomfør godkjente, målrettede kontroller og nødvendige avgrensede forbedringer i aktuell fase. Ikke stopp reiseplanleggeren for en generell redesign eller SEO-rebuild.
4. Rapportér endrede filer, tester, avvik, uavklarte produksjonskontroller og neste steg. Ingen push, merge, deploy, betalte tjenester, migrasjoner, masseproduksjon av sider eller infrastrukturendringer uten særskilt godkjenning.

## Offisielle referanser (kontrollert 30.12.2026)

- [Google Search Essentials](https://developers.google.com/search/docs/essentials)
- [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [AI Optimization Guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google Search documentation updates](https://developers.google.com/search/updates)
- [Noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
- [Faceted navigation](https://developers.google.com/crawling/docs/faceted-navigation)
- [Structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
- [Generative AI reporting, 01.12.2026](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights)
- [Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Qualifying outbound links](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links)
