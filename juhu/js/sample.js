/* SAMPLE CONTENT: invented people and scripted conversations, so the app can be tried without a server.
   When real members exist, this file and sim.js are what gets replaced. */
(function (root, make) {
  var node = typeof module !== 'undefined' && module.exports;
  var api = make((node ? require('./text.js') : root.Text).fine);
  if (node) module.exports = api; else root.Sample = api;
})(typeof window !== 'undefined' ? window : globalThis, function (fine) {
  'use strict';

  var tags = {
    film: { en: 'Film nights', de: 'Filmabende' }, techno: { en: 'Techno', de: 'Techno' }, vinyl: { en: 'Vinyl', de: 'Vinyl' },
    gigs: { en: 'Concerts', de: 'Konzerte' }, dance: { en: 'Dancing', de: 'Tanzen' }, karaoke: { en: 'Karaoke', de: 'Karaoke' },
    cook: { en: 'Cooking', de: 'Kochen' }, ramen: { en: 'Ramen', de: 'Ramen' }, bake: { en: 'Baking', de: 'Backen' },
    coffee: { en: 'Good coffee', de: 'Guter Kaffee', de_in: 'guten Kaffee' }, pub: { en: 'Pub quiz', de: 'Kneipenquiz' }, flea: { en: 'Flea markets', de: 'Flohmärkte' },
    books: { en: 'Books', de: 'Bücher' }, art: { en: 'Museums', de: 'Museen' }, photo: { en: 'Photography', de: 'Fotografieren' },
    clay: { en: 'Pottery', de: 'Töpfern' }, crafts: { en: 'Sewing', de: 'Nähen' }, lang: { en: 'Languages', de: 'Sprachen' },
    dogs: { en: 'Dogs', de: 'Hunde' }, cats: { en: 'Cats', de: 'Katzen' }, plants: { en: 'Plants', de: 'Pflanzen' },
    garden: { en: 'Gardening', de: 'Gärtnern' }, hike: { en: 'Hiking', de: 'Wandern' }, camp: { en: 'Camping', de: 'Camping' },
    climb: { en: 'Climbing', de: 'Klettern' }, bike: { en: 'Cycling', de: 'Radfahren' }, run: { en: 'Running', de: 'Laufen' },
    swim: { en: 'Lake swimming', de: 'Baden im See' }, sea: { en: 'The sea', de: 'Das Meer', de_in: 'das Meer' }, skate: { en: 'Skating', de: 'Skaten' },
    hoop: { en: 'Basketball', de: 'Basketball' }, football: { en: 'Football', de: 'Fußball' }, yoga: { en: 'Yoga', de: 'Yoga' },
    games: { en: 'Board games', de: 'Brettspiele' }, gaming: { en: 'Gaming', de: 'Gaming' }, comedy: { en: 'Stand-up', de: 'Stand-up' },
    moto: { en: 'Motorbikes', de: 'Motorräder' }, train: { en: 'Night trains', de: 'Nachtzüge' }, space: { en: 'Stargazing', de: 'Sterne gucken' }
  };

  var prompts = {
    sunday: { en: 'A good Sunday', de: 'Ein guter Sonntag' },
    ask: { en: 'Ask me about', de: 'Frag mich nach' },
    proud: { en: 'Oddly proud of', de: 'Komischerweise stolz auf' },
    never: { en: 'I will never', de: 'Ich werde nie' },
    first: { en: 'Idea for a first date', de: 'Idee fürs erste Treffen' },
    green: { en: 'You win me over with', de: 'Du hast mich mit' },
    argue: { en: 'Happy to argue about this', de: 'Darüber streite ich gern' },
    learn: { en: 'Still learning', de: 'Ich übe noch' }
  };

  var people = [];
  /* yes: seconds until this person says yes after you sent a match (0 = likes you already, null = never answers) */
  function person(id, name, age, g, km, colour, photos, list, asks, yes, en, de) {
    var side = function (x, lang) { x = x.map(function (s) { return fine(s, lang); }); return { job: x[0], bio: x[1], answers: [x[2], x[3]], ask: x[4], replies: x.slice(5) }; };
    people.push({
      id: id, name: name, age: age, g: g, km: km, colour: colour, tags: list.split(' '), prompts: asks.split(' '), yes: yes,
      photos: photos === 2 ? ['img/' + id + '.webp', 'img/' + id + '-2.webp'] : ['img/' + id + '.webp'], disc: 'img/' + id + '-disc.webp',
      en: side(en, 'en'), de: side(de, 'de')
    });
  }

  person('mia', 'Mia', 24, 'w', 3, 'tomato', 2, 'flea dogs bake hike', 'sunday ask', 7,
    ['Nurse on nights', 'I work nights, so I know every bakery that opens before six. Breakfast is my favourite dinner.',
      'Sleeping until two, then the flea market with Karl. Karl is a dog.', 'the swan that hates me', 'What did you do to the swan?',
      'Nothing! I had a pretzel. He wanted the pretzel. That was three years ago and he still knows my face.', 'Do you have an enemy in the animal kingdom too, or is it just me?', 'I\'m on shift until six. Tell me something good and I\'ll read it at four, when it\'s quiet.'],
    ['Pflegerin im Nachtdienst', 'Ich arbeite nachts und kenne jede Bäckerei, die vor sechs aufmacht. Frühstück ist mein liebstes Abendessen.',
      'Bis zwei schlafen, dann mit Karl auf den Flohmarkt. Karl ist ein Hund.', 'dem Schwan, der mich hasst', 'Was hast du dem Schwan getan?',
      'Gar nichts! Ich hatte eine Brezel, er wollte die Brezel. Das ist drei Jahre her und er erkennt mich immer noch.', 'Hast du auch einen Feind im Tierreich oder geht das nur mir so?', 'Ich hab bis sechs Dienst. Erzähl mir was Schönes, ich les es um vier, wenn es ruhig ist.']);

  person('jonas', 'Jonas', 27, 'm', 5, 'lilac', 2, 'skate film coffee vinyl', 'proud first', 14,
    ['Carpenter', 'All day I build staircases. In the evening I jump down them.',
      'a table that has survived four moves and a breakup', 'I teach you to drop in. You teach me something I can\'t do.', 'Would you really teach me to skate?',
      'Sure. Wear long trousers and say goodbye to your dignity.', 'The trick is bending your knees. That helps with most things, actually.', 'The park is empty on Saturdays until eleven. Just saying.'],
    ['Tischler', 'Tagsüber baue ich Treppen. Abends springe ich sie runter.',
      'einen Tisch, der vier Umzüge und eine Trennung überlebt hat', 'Ich zeig dir, wie man in die Rampe fährt. Du zeigst mir etwas, das ich nicht kann.', 'Bringst du mir echt Skaten bei?',
      'Klar. Zieh eine lange Hose an und verabschiede dich von deiner Würde.', 'Der Trick ist, in die Knie zu gehen. Das hilft eigentlich bei fast allem.', 'Samstags ist der Park bis elf leer. Nur so als Info.']);

  person('noor', 'Noor', 29, 'w', 2, 'sun', 2, 'vinyl dance art ramen', 'green argue', 0,
    ['Runs a record shop', 'Your five favourite songs tell me a lot about you. Mostly good things.',
      'a song I don\'t know yet', 'Live albums count. They count double.', 'Which song did you play last?',
      'A Turkish disco record from 1977. I have no idea what she\'s singing, but she\'s right.', 'Your turn. One song, no explanation.', 'Oh, that says a lot. Come by the shop, I make strong coffee and ask nosy questions.'],
    ['Hat einen Plattenladen', 'Deine fünf Lieblingslieder verraten mir viel über dich. Meistens Gutes.',
      'einem Lied, das ich noch nicht kenne', 'Live-Alben zählen. Sogar doppelt.', 'Welches Lied lief bei dir zuletzt?',
      'Eine türkische Discoplatte von 1977. Ich hab keine Ahnung, was sie singt, aber sie hat recht.', 'Du bist dran. Ein Lied, keine Erklärung.', 'Oh, das sagt viel. Komm mal im Laden vorbei, ich mache starken Kaffee und stelle neugierige Fragen.']);

  person('kofi', 'Kofi', 26, 'm', 4, 'mint', 2, 'hoop cook comedy games', 'proud sunday', 0,
    ['Basketball coach', 'I coach a team that has never won. We celebrate every basket like the finals.',
      'my jollof rice. My aunt sees it differently.', 'On the court at ten, at the market at twelve, asleep on the sofa by three.', 'What does your aunt say about the rice?',
      'She says it has potential. She has been saying that since 2016.', 'I need a neutral jury. You look neutral.', 'Spicy or not? Careful, this is a test.'],
    ['Basketballtrainer', 'Ich trainiere ein Team, das noch nie gewonnen hat. Wir feiern jeden Korb wie ein Finale.',
      'meinen Jollof-Reis. Meine Tante sieht das anders.', 'Um zehn auf den Platz, um zwölf auf den Markt, um drei auf dem Sofa eingeschlafen.', 'Was sagt deine Tante zu dem Reis?',
      'Sie sagt, er hat Potenzial. Das sagt sie seit 2016.', 'Ich brauche eine neutrale Jury. Du wirkst neutral.', 'Scharf oder nicht? Vorsicht, das ist ein Test.']);

  person('elif', 'Elif', 25, 'w', 6, 'pink', 1, 'art film crafts flea', 'never first', 11,
    ['Builds stage sets', 'I once painted a whole room red for three minutes of theatre. Worth it.',
      'paint a wall white again', 'A museum where we make up the labels ourselves.', 'What colour would you paint my room?',
      'That depends. Do you get the morning sun?', 'I\'m thinking green. Pool table green, not dentist green.', 'I\'ll bring the brushes if you take care of lunch.'],
    ['Baut Bühnenbilder', 'Ich hab mal einen ganzen Raum für drei Minuten Theater rot gestrichen. Hat sich gelohnt.',
      'wieder eine Wand weiß streichen', 'Ein Museum, in dem wir uns die Schilder selbst ausdenken.', 'Welche Farbe würdest du meinem Zimmer geben?',
      'Kommt drauf an. Hast du Morgensonne?', 'Ich denke an Grün. Billardtischgrün, nicht Zahnarztgrün.', 'Ich bring die Pinsel mit, wenn du dich ums Mittagessen kümmerst.']);

  person('ben', 'Ben', 31, 'm', 8, 'orange', 2, 'gigs vinyl games train', 'ask learn', 19,
    ['Sound engineer', 'I can hear every fridge in the room. At parties I\'m the one nodding next to the speakers.',
      'my recordings of rain from eleven countries', 'Talking less during films.', 'Which country has the best rain?',
      'Portugal. Tin roof, November. It isn\'t even close.', 'I can send you forty minutes of it. People tell me they sleep like stones.', 'What\'s your favourite sound? The first thing that comes to mind.'],
    ['Tontechniker', 'Ich höre jeden Kühlschrank im Raum. Auf Partys stehe ich neben den Boxen und nicke.',
      'meinen Regenaufnahmen aus elf Ländern', 'Beim Film weniger reden.', 'Welches Land hat den besten Regen?',
      'Portugal. Blechdach, November. Da kommt nichts ran.', 'Ich kann dir vierzig Minuten davon schicken. Angeblich schläft man damit wie ein Stein.', 'Was ist dein Lieblingsgeräusch? Das erste, das dir einfällt.']);

  person('jule', 'Jule', 28, 'w', 7, 'lime', 2, 'climb camp coffee yoga', 'sunday green', null,
    ['Physiotherapist', 'During the week I repair shoulders. At the weekend I ruin mine on the wall.',
      'A rock, a flask of coffee and someone who holds the rope.', 'a properly tied knot', 'Would you trust me with the rope?',
      'After one lesson and two snacks, yes.', 'The snacks are not optional, by the way.', 'Are you more the careful type or the let\'s-see-what-happens type?'],
    ['Physiotherapeutin', 'Unter der Woche repariere ich Schultern. Am Wochenende ruiniere ich meine an der Wand.',
      'Ein Felsen, eine Thermoskanne und jemand, der das Seil hält.', 'einem ordentlichen Knoten', 'Würdest du mir das Seil anvertrauen?',
      'Nach einer Einweisung und zwei Snacks, ja.', 'Die Snacks sind übrigens Pflicht.', 'Bist du eher vorsichtig oder eher so: mal gucken, was passiert?']);

  person('elias', 'Elias', 33, 'm', 12, 'pink', 1, 'gigs train film books', 'ask argue', 9,
    ['Plays double bass', 'My instrument needs its own ticket. We take the night train and share the window.',
      'the conductor in Ljubljana', 'Which station has the best soup. I have a list.', 'So what about the conductor in Ljubljana?',
      'He asked if the bass was travelling alone. I said no. He brought it a blanket.', 'Where would you go if your train left tonight at 22:14?', 'Good answer. I\'ll take the top bunk.'],
    ['Spielt Kontrabass', 'Mein Instrument braucht eine eigene Fahrkarte. Wir nehmen den Nachtzug und teilen uns das Fenster.',
      'dem Schaffner in Ljubljana', 'Welcher Bahnhof die beste Suppe hat. Ich führe eine Liste.', 'Und, was war mit dem Schaffner in Ljubljana?',
      'Er hat gefragt, ob der Bass allein reist. Ich hab Nein gesagt. Er hat ihm eine Decke gebracht.', 'Wohin würdest du fahren, wenn dein Zug heute um 22:14 Uhr ginge?', 'Gute Antwort. Ich nehm das obere Bett.']);

  person('lotte', 'Lotte', 23, 'w', 1, 'sun', 2, 'books cats bake art', 'never sunday', 0,
    ['Studies literature', 'I read the last page first. I know. I like to be sure that everyone makes it.',
      'lend out a book I want to see again', 'Rain, cake and a cat that isn\'t mine.', 'Whose cat is it?',
      'The neighbour\'s, officially. Unofficially she has her own cushion here.', 'What was the last book you couldn\'t put down?', 'It goes on the pile. The pile is now taller than me.'],
    ['Studiert Literatur', 'Ich lese die letzte Seite zuerst. Ich weiß. Ich will sicher sein, dass es alle schaffen.',
      'ein Buch verleihen, das ich wiedersehen will', 'Regen, Kuchen und eine Katze, die mir nicht gehört.', 'Wem gehört die Katze?',
      'Offiziell der Nachbarin. Inoffiziell hat sie hier ein eigenes Kissen.', 'Welches Buch konntest du zuletzt nicht weglegen?', 'Kommt auf den Stapel. Der Stapel ist inzwischen größer als ich.']);

  person('henrik', 'Henrik', 32, 'm', 5, 'mint', 1, 'cook ramen football coffee', 'proud argue', 16,
    ['Head chef', 'I cook for eighty people every night and eat cereal at one in the morning.',
      'a broth that takes two days', 'Pineapple. I\'m in favour.', 'Pineapple on what, exactly?',
      'On everything. Grilled, with salt and chilli. Trust me once.', 'What do you cook when nobody is watching?', 'Honest food. Respect.'],
    ['Küchenchef', 'Ich koche jeden Abend für achtzig Leute und esse um ein Uhr nachts Müsli.',
      'eine Brühe, die zwei Tage braucht', 'Ananas. Ich bin dafür.', 'Ananas worauf genau?',
      'Auf allem. Gegrillt, mit Salz und Chili. Vertrau mir ein Mal.', 'Was kochst du, wenn niemand zuguckt?', 'Ehrliches Essen. Respekt.']);

  person('amara', 'Amara', 27, 'w', 4, 'orange', 2, 'dance plants sea karaoke', 'green first', 8,
    ['Hairdresser', 'I give other people\'s curls a pep talk. Mine never needed one.',
      'dancing before the song gets good', 'Salsa class, back row, no talent required.', 'I have no talent. Which row was it?',
      'Back row, left side. That\'s where the good people are.', 'The teacher is called Ramón and he believes in everyone.', 'Thursday at eight. Bring shoes that slide.'],
    ['Friseurin', 'Ich rede fremden Locken gut zu. Meine hatten das nie nötig.',
      'Tanzen, bevor das Lied richtig losgeht', 'Salsakurs, letzte Reihe, ganz ohne Talent.', 'Ich hab kein Talent. Welche Reihe war das?',
      'Letzte Reihe, links. Da sind die guten Leute.', 'Der Lehrer heißt Ramón und glaubt an alle.', 'Donnerstag um acht. Nimm Schuhe, die rutschen.']);

  person('finn', 'Finn', 29, 'm', 2, 'sky', 1, 'pub comedy run karaoke', 'ask learn', 0,
    ['Bartender', 'I remember drinks better than names. I\'m willing to make an exception.',
      'the quiz question that split the pub', 'Jokes that already work before midnight.', 'What was the quiz question?',
      'How many legs does a table need? Two teams haven\'t spoken since.', 'My answer was one. I stand by it. So does the table.', 'What would you drink if it\'s on me?'],
    ['Barkeeper', 'Ich merke mir Getränke besser als Namen. Ich mache gern eine Ausnahme.',
      'der Quizfrage, die die Kneipe gespalten hat', 'Witze, die schon vor Mitternacht funktionieren.', 'Wie lautete die Quizfrage?',
      'Wie viele Beine braucht ein Tisch? Zwei Teams reden seitdem nicht mehr miteinander.', 'Meine Antwort war: eins. Dazu stehe ich. Der Tisch auch.', 'Was würdest du trinken, wenn es auf mich geht?']);

  person('selin', 'Selin', 26, 'w', 9, 'tomato', 1, 'sea photo yoga art', 'sunday argue', 13,
    ['Architect', 'I design houses with too many windows and take the long way home when the light is good.',
      'In the sea before breakfast, salt in my hair until dinner.', 'Ceiling lights. Nobody needs them.', 'What did ceiling lights ever do to you?',
      'They make everyone look as if they\'re waiting for exam results.', 'Three small lamps. That\'s all I ask of a person.', 'Describe your favourite corner at home. I collect those.'],
    ['Architektin', 'Ich plane Häuser mit zu vielen Fenstern und gehe Umwege, wenn das Licht schön ist.',
      'Vor dem Frühstück ins Meer, bis zum Abendessen Salz in den Haaren.', 'Deckenlampen. Die braucht niemand.', 'Was haben dir Deckenlampen getan?',
      'Darunter sehen alle aus, als würden sie auf ihre Prüfungsergebnisse warten.', 'Drei kleine Lampen. Mehr verlange ich nicht von einem Menschen.', 'Beschreib mir deine Lieblingsecke zu Hause. Ich sammle die.']);

  person('malik', 'Malik', 25, 'm', 3, 'lime', 1, 'gaming film dance cats', 'proud never', 10,
    ['Animator', 'I draw twelve pictures so that a cat can blink. Patience is my whole personality.',
      'a raccoon that gets its own fan mail', 'skip the credits', 'Tell me about the raccoon.',
      'His name is Gerd. He works at the tax office. Somehow people love him.', 'If you were a cartoon animal, which one would you be?', 'I can already picture the walk.'],
    ['Trickfilmzeichner', 'Ich zeichne zwölf Bilder, damit eine Katze blinzelt. Geduld ist meine ganze Persönlichkeit.',
      'einen Waschbären, der eigene Fanpost bekommt', 'den Abspann überspringen', 'Erzähl mir von dem Waschbären.',
      'Er heißt Gerd. Er arbeitet beim Finanzamt. Irgendwie lieben ihn alle.', 'Wenn du ein Zeichentricktier wärst, welches?', 'Ich seh den Gang schon vor mir.']);

  person('pia', 'Pia', 30, 'w', 6, 'lilac', 1, 'plants garden crafts bike', 'learn first', 17,
    ['Gardener at the botanical garden', 'At work I water 400 plants. At home I forget the one in my kitchen.',
      'Sewing. So far I own half a dress.', 'The greenhouse in winter. It\'s 26 degrees in there.', 'Is the kitchen plant all right?',
      'Her name is Doris and she has forgiven me twice.', 'Do you have plants, or are you honest with yourself?', 'If one of them looks sad, send me a photo. I do house calls.'],
    ['Gärtnerin im Botanischen Garten', 'Bei der Arbeit gieße ich 400 Pflanzen. Zu Hause vergesse ich die eine in der Küche.',
      'Nähen. Bisher besitze ich ein halbes Kleid.', 'Das Gewächshaus im Winter. Da drin sind es 26 Grad.', 'Geht es der Küchenpflanze gut?',
      'Sie heißt Doris und hat mir schon zweimal verziehen.', 'Hast du Pflanzen oder bist du ehrlich zu dir?', 'Wenn eine traurig aussieht, schick mir ein Foto. Ich mache Hausbesuche.']);

  person('tarek', 'Tarek', 30, 'm', 4, 'sky', 2, 'techno vinyl coffee football', 'sunday argue', 12,
    ['IT by day, DJ by night', 'Monday to Friday I restart computers. On Saturdays I restart dance floors.',
      'Breakfast at four in the afternoon, without a guilty conscience.', 'Sunglasses indoors. Strictly against.', 'Sunglasses indoors, really never?',
      'Never. I once tripped over a cable. In front of everyone.', 'Which song always gets you up?', 'That goes into the set on Saturday. You\'ll have to come and check.'],
    ['Tagsüber IT, nachts DJ', 'Montag bis Freitag starte ich Computer neu. Samstags Tanzflächen.',
      'Frühstück um vier am Nachmittag, ohne schlechtes Gewissen.', 'Sonnenbrillen drinnen. Streng dagegen.', 'Sonnenbrille drinnen, wirklich nie?',
      'Nie. Ich bin mal über ein Kabel gestolpert. Vor allen.', 'Bei welchem Lied stehst du immer auf?', 'Das kommt am Samstag ins Set. Musst du natürlich überprüfen kommen.']);

  person('frieda', 'Frieda', 28, 'w', 14, 'tomato', 2, 'hike dogs camp garden', 'ask green', 15,
    ['Beekeeper', 'I have about forty thousand flatmates. They make the honey, I make the tea.',
      'why bees dance', 'wellies in the hallway', 'All right, why do bees dance?',
      'To tell each other where the good flowers are. Basically a dating app with directions.', 'Have you ever been stung? How did you two leave it?', 'I\'ll put a jar aside for you. Lime blossom, that\'s the best one.'],
    ['Imkerin', 'Ich habe ungefähr vierzigtausend Mitbewohnerinnen. Sie machen den Honig, ich mache den Tee.',
      'dem Tanz der Bienen', 'Gummistiefeln im Flur', 'Also gut, warum tanzen Bienen?',
      'Um sich zu sagen, wo die guten Blumen sind. Im Grunde eine Dating-App mit Wegbeschreibung.', 'Bist du schon mal gestochen worden? Wie seid ihr verblieben?', 'Ich stell dir ein Glas zurück. Lindenblüte, das ist der beste.']);

  person('deniz', 'Deniz', 34, 'm', 11, 'sun', 2, 'moto sea cook photo', 'first proud', 18,
    ['Motorbike mechanic', 'With engines I can hear what\'s wrong. With people I have to ask.',
      'An ice cream, 80 kilometres away.', 'my grandfather\'s motorbike. It runs.', 'Which ice cream is worth 80 kilometres?',
      'Pistachio, by a lake, from a man who never smiles.', 'I have a second helmet. It\'s blue. Is blue okay?', 'How are you, by the way? I\'m practising the asking.'],
    ['Motorradmechaniker', 'Bei Motoren höre ich, was nicht stimmt. Bei Menschen muss ich fragen.',
      'Ein Eis, 80 Kilometer entfernt.', 'das Motorrad von meinem Opa. Es läuft.', 'Welches Eis ist 80 Kilometer wert?',
      'Pistazie, an einem See, von einem Mann, der nie lächelt.', 'Ich hab einen zweiten Helm. Er ist blau. Ist blau okay?', 'Wie geht es dir eigentlich? Ich übe das mit dem Fragen.']);

  person('zoe', 'Zoé', 31, 'w', 5, 'lilac', 1, 'clay art coffee dance', 'learn sunday', null,
    ['Sculptor', 'There is always plaster in my hair. If you find a nose in my bag, that\'s work.',
      'Stopping before it\'s too much.', 'Clay, coffee, radio. In that order.', 'Whose nose is in your bag?',
      'Today it belongs to a Roman. He wants it back by Friday.', 'Hands are harder than noses. Tell me something about yours.', 'I\'d need about four hours and a lot of talking. Interested?'],
    ['Bildhauerin', 'Ich habe immer Gips in den Haaren. Wenn du in meiner Tasche eine Nase findest: Das ist Arbeit.',
      'Aufhören, bevor es zu viel wird.', 'Ton, Kaffee, Radio. In dieser Reihenfolge.', 'Wessen Nase ist in deiner Tasche?',
      'Heute die von einem Römer. Er will sie bis Freitag zurück.', 'Hände sind schwerer als Nasen. Erzähl mir was über deine.', 'Ich bräuchte ungefähr vier Stunden und viel Gerede. Interesse?']);

  person('emil', 'Emil', 24, 'm', 7, 'sky', 2, 'run swim games coffee', 'never proud', 6,
    ['Studies sports science', 'Fast on the track, slow at replying. I\'m working on the second one.',
      'say no to a board game', 'a swim in the lake every month last year. Even January.', 'What was January like?',
      'Four seconds of pain, two hours of feeling like a superhero.', 'I had soup with me. That\'s the whole secret, soup.', 'See, I answered fast. You\'re a good influence.'],
    ['Studiert Sport', 'Auf der Bahn schnell, beim Antworten langsam. Am Zweiten arbeite ich.',
      'zu einem Brettspiel Nein sagen', 'zwölf Monate Baden im See. Auch im Januar.', 'Wie war der Januar?',
      'Vier Sekunden Schmerz, zwei Stunden Superheld.', 'Ich hatte Suppe dabei. Das ist das ganze Geheimnis, Suppe.', 'Siehst du, ich hab schnell geantwortet. Du tust mir gut.']);

  person('ines', 'Inès', 29, 'w', 3, 'mint', 2, 'bike photo lang plants', 'learn first', 9,
    ['City planner', 'I count bicycles for a living. Today: 4,211. One of them had a parrot on it.',
      'Swearing in German.', 'A bike ride without a plan. I make plans all week.', 'Tell me about the parrot.',
      'His name was Olaf and he rang the bell himself.', 'What is your street like? I always want to know.', 'That sounds like a street with good benches.'],
    ['Stadtplanerin', 'Ich zähle beruflich Fahrräder. Heute: 4.211. Auf einem saß ein Papagei.',
      'Auf Deutsch fluchen.', 'Eine Radtour ohne Plan. Pläne mache ich die ganze Woche.', 'Erzähl mir von dem Papagei.',
      'Er hieß Olaf und hat selbst geklingelt.', 'Wie ist deine Straße so? Das will ich immer wissen.', 'Das klingt nach einer Straße mit guten Bänken.']);

  person('luca', 'Luca', 22, 'm', 2, 'orange', 1, 'skate film ramen photo', 'ask argue', 13,
    ['Studies film', 'I always have a skateboard and a camera with me. I can operate one of them safely.',
      'my film about a pigeon', 'Good films are shorter than 90 minutes.', 'What happens in the pigeon film?',
      'She wants to take the tram. That\'s all. It\'s eleven minutes long and people cried.', 'Which film would you show someone to explain yourself?', 'Brave. I\'ll watch it tonight and report back.'],
    ['Studiert Film', 'Ich hab immer ein Skateboard und eine Kamera dabei. Eins von beiden beherrsche ich.',
      'meinem Film über eine Taube', 'Gute Filme dauern unter 90 Minuten.', 'Was passiert in dem Film mit der Taube?',
      'Sie will Straßenbahn fahren. Das ist alles. Er dauert elf Minuten und Leute haben geweint.', 'Welchen Film würdest du jemandem zeigen, um dich zu erklären?', 'Mutig. Ich guck ihn heute Abend und erstatte Bericht.']);

  person('malou', 'Malou', 26, 'w', 4, 'pink', 2, 'gigs karaoke techno comedy', 'proud green', 0,
    ['Puts on concerts', 'I\'ve seen 300 concerts from the side of the stage. I\'d like to see one from the front.',
      'the night a whole choir sang karaoke', 'knowing all the words', 'Which song did the choir sing?',
      'Dancing Queen, in four parts. Grown men wept.', 'What\'s your karaoke song? Everybody has one.', 'I knew it. There\'s a place that stays open until three on Fridays.'],
    ['Macht Konzerte', 'Ich hab 300 Konzerte vom Bühnenrand gesehen. Eins würde ich gern mal von vorne sehen.',
      'den Abend, an dem ein ganzer Chor Karaoke gesungen hat', 'Textsicherheit', 'Welches Lied hat der Chor gesungen?',
      'Dancing Queen, vierstimmig. Erwachsene Männer haben geweint.', 'Was ist dein Karaokelied? Jeder Mensch hat eins.', 'Ich wusste es. Es gibt da einen Laden, der freitags bis drei aufhat.']);

  person('theo', 'Theo', 35, 'm', 22, 'tomato', 2, 'hike camp space dogs', 'sunday learn', 14,
    ['National park ranger', 'I know where the stars are brightest and where the signal ends. It\'s the same spot.',
      'A tent, a dog, no clock.', 'Bird calls. The birds are polite about it.', 'Can you do a bird call?',
      'I can do an owl. One of them once answered. I think I said something wrong.', 'Early bird or night person? Stars work for both, just differently.', 'There are shooting stars coming up. I have a second sleeping mat.'],
    ['Ranger im Nationalpark', 'Ich weiß, wo die Sterne am hellsten sind und wo das Netz aufhört. Es ist dieselbe Stelle.',
      'Ein Zelt, ein Hund, keine Uhr.', 'Vogelstimmen. Die Vögel bleiben höflich.', 'Kannst du einen Vogelruf?',
      'Ich kann Eule. Einmal hat eine geantwortet. Ich glaube, ich hab was Falsches gesagt.', 'Frühaufstehen oder lieber nachts wach? Sterne gehen bei beidem, nur anders.', 'Bald gibt es Sternschnuppen. Ich hab eine zweite Isomatte.']);

  person('yuki', 'Yuki', 28, 'w', 3, 'lilac', 2, 'photo ramen train lang', 'sunday ask', 11,
    ['Translates subtitles', 'I translate films. If a joke works in three languages, it was a good day.',
      'The city at night, just after it has rained.', 'words that don\'t exist in English', 'Which word is missing in English?',
      'Komorebi. It\'s the sunlight that falls through leaves. You\'ve seen it, you just couldn\'t order it.', 'What does your family say that nobody else says?', 'I\'m stealing that. It goes into the next film.'],
    ['Übersetzt Untertitel', 'Ich übersetze Filme. Wenn ein Witz in drei Sprachen funktioniert, war es ein guter Tag.',
      'Die Stadt bei Nacht, kurz nach dem Regen.', 'Wörtern, die im Deutschen fehlen', 'Welches Wort fehlt im Deutschen?',
      'Komorebi. Das ist das Sonnenlicht, das durch Blätter fällt. Gesehen hast du es schon, du konntest es nur nicht bestellen.', 'Was sagt ihr in deiner Familie, das sonst niemand sagt?', 'Das klaue ich. Das kommt in den nächsten Film.']);

  person('ruben', 'Ruben', 29, 'm', 6, 'sky', 1, 'techno gaming space gigs', 'argue first', 8,
    ['Lighting technician', 'If you\'ve ever cried at a concert: the blue light was me.',
      'Purple is just shy blue.', 'Arcade. Whoever loses buys the chips.', 'What light would you give this chat?',
      'Warm, slowly getting brighter. Nothing flashing yet.', 'Which concert got to you last?', 'I probably carried a cable on that tour.'],
    ['Lichttechniker', 'Falls du mal auf einem Konzert geweint hast: Das blaue Licht war ich.',
      'Lila ist nur schüchternes Blau.', 'Spielhalle. Wer verliert, zahlt die Pommes.', 'Welches Licht würdest du diesem Chat geben?',
      'Warm, langsam heller. Noch nichts Blinkendes.', 'Welches Konzert hat dich zuletzt erwischt?', 'Bei der Tour hab ich wahrscheinlich ein Kabel getragen.']);

  person('svea', 'Svea', 32, 'w', 18, 'mint', 1, 'sea swim crafts hike', 'proud never', 16,
    ['Marine biologist', 'I know the seals by name. They don\'t know mine.',
      'a jumper I knitted in a storm', 'get used to the first cold wave', 'What are the seals called?',
      'Uwe, Madonna and The Other Uwe.', 'Do you go into cold water or do you hold the towels? Both jobs matter.', 'Good. We need people like that.'],
    ['Meeresbiologin', 'Ich kenne die Robben beim Namen. Sie meinen nicht.',
      'einen Pulli, den ich im Sturm gestrickt habe', 'mich an die erste kalte Welle gewöhnen', 'Wie heißen die Robben?',
      'Uwe, Madonna und der andere Uwe.', 'Gehst du ins kalte Wasser oder hältst du die Handtücher? Beides ist wichtig.', 'Gut. Solche Leute brauchen wir.']);

  person('kim', 'Kim', 27, 'x', 5, 'sun', 1, 'hike games cats lang', 'first argue', 7,
    ['Forecasts the weather', 'I said it would be sunny. I was wrong. That\'s why I own this raincoat.',
      'A walk in the rain with soup at the end.', 'My cat understands me. She does.', 'What will the weather be like on Saturday?',
      '70 percent chance of rain, 100 percent chance of soup.', 'Umbrella or hood? This is important.', 'We\'d get along. My cat agrees, I asked.'],
    ['Sagt das Wetter voraus', 'Ich hab Sonne angesagt. Ich lag falsch. Deshalb besitze ich diesen Regenmantel.',
      'Ein Spaziergang im Regen, am Ende gibt es Suppe.', 'Meine Katze versteht mich. Doch.', 'Wie wird das Wetter am Samstag?',
      '70 Prozent Regen, 100 Prozent Suppe.', 'Schirm oder Kapuze? Das ist wichtig.', 'Wir würden uns verstehen. Meine Katze sieht das auch so, ich hab gefragt.']);

  /* ---------- Rooms: who is there, what they say (speaker, English, German), how they react to you ---------- */
  var rooms = [
    { id: 'sunday', en: 'Sunday plans', de: 'Pläne für Sonntag', colour: 'pink', people: ['jule', 'theo', 'ines', 'emil', 'frieda', 'zoe', 'mia', 'selin', 'kim'],
      talk: [['jule', 'Who\'s up for the quarry on Sunday?', 'Wer hat Sonntag Lust auf den Steinbruch?'], ['theo', 'If someone brings cake.', 'Wenn jemand Kuchen mitbringt.'], ['ines', 'I can bring cake by bike. It arrives as crumble.', 'Ich kann Kuchen mit dem Rad bringen. Er kommt dann als Streusel an.'], ['emil', 'Crumble counts.', 'Streusel zählt.'], ['kim', 'It will rain at three. I\'m only saying.', 'Um drei regnet es. Ich sag\'s nur.'], ['zoe', 'Then we\'ll be very pretty and very wet.', 'Dann sind wir sehr schön und sehr nass.'], ['mia', 'I\'ll come straight from my night shift. Don\'t ask me anything difficult.', 'Ich komm direkt aus der Nachtschicht. Fragt mich nichts Schweres.'], ['frieda', 'I have honey for everyone.', 'Ich hab Honig für alle.'], ['selin', 'Meet at the bridge at eleven? The light is best there.', 'Treffen um elf an der Brücke? Da ist das Licht am schönsten.']],
      replies: [['jule', 'You\'re in. I\'ll put you on the list.', 'Du bist dabei. Ich schreib dich auf die Liste.'], ['emil', 'Finally someone with a plan!', 'Endlich jemand mit Plan!'], ['ines', 'Good point. Do you have a bike?', 'Guter Punkt. Hast du ein Rad?']] },
    { id: 'night', en: 'Can\'t sleep', de: 'Kann nicht schlafen', colour: 'lilac', people: ['yuki', 'finn', 'ruben', 'mia', 'kim', 'tarek', 'elias'],
      talk: [['yuki', 'Is anyone else awake because of one sentence from 2019?', 'Ist noch jemand wach wegen eines Satzes von 2019?'], ['finn', 'I told a guest "you too" when they said "enjoy your meal".', 'Ich hab einem Gast auf "Guten Appetit" mit "Gleichfalls" geantwortet.'], ['ruben', 'That\'s charming. Go to sleep.', 'Das ist doch charmant. Schlaf jetzt.'], ['mia', 'Night shift says hi. It\'s quiet here. I didn\'t say that.', 'Die Nachtschicht grüßt. Hier ist es ruhig. Das hab ich nie gesagt.'], ['elias', 'My train is standing in a field. The field is lovely.', 'Mein Zug steht auf einem Feld. Das Feld ist schön.'], ['kim', 'Clear skies. At least look out of the window.', 'Der Himmel ist klar. Guckt wenigstens mal aus dem Fenster.'], ['tarek', 'Does anyone want forty minutes of slow songs?', 'Will jemand vierzig Minuten langsame Lieder?'], ['yuki', 'Yes please. All of us.', 'Ja bitte. Wir alle.']],
      replies: [['mia', 'Welcome to the night shift.', 'Willkommen in der Nachtschicht.'], ['finn', 'Same. Every single night.', 'Same. Jede Nacht.'], ['ruben', 'I\'ll dim the lights for you.', 'Ich mach dir das Licht ein bisschen dunkler.']] },
    { id: 'jokes', en: 'Bad jokes only', de: 'Nur schlechte Witze', colour: 'sun', people: ['finn', 'malik', 'kofi', 'luca', 'ben', 'malou'],
      talk: [['finn', 'I used to be a banker, but I lost interest.', 'Was ist orange und geht über die Berge? Eine Wanderine.'], ['malik', 'Get out.', 'Raus.'], ['kofi', 'I\'m reading a book about anti-gravity. I can\'t put it down.', 'Was macht ein Clown im Büro? Faxen.'], ['malou', 'I laughed and I\'m ashamed of it.', 'Ich hab gelacht und schäme mich dafür.'], ['ben', 'Parallel lines have so much in common. It\'s a shame they\'ll never meet.', 'Was ist ein Keks unter einem Baum? Ein schattiges Plätzchen.'], ['luca', 'They should try this app.', 'Den erzähl ich meiner Oma.'], ['finn', 'Who\'s next? It has to get worse.', 'Wer ist dran? Es muss schlimmer werden.']],
      replies: [['malou', 'That was terrible. Another one!', 'Der war furchtbar. Noch einen!'], ['malik', 'Get out. But come back.', 'Raus. Aber komm wieder.'], ['kofi', 'I\'m telling my team that one tomorrow.', 'Den erzähl ich morgen meinem Team.']] },
    { id: 'techno', en: 'Techno and tea', de: 'Techno und Tee', colour: 'sky', people: ['tarek', 'malou', 'ruben', 'noor', 'malik', 'emil'],
      talk: [['tarek', 'Question for everyone: peppermint or chamomile at 140 bpm?', 'Frage an alle: Pfefferminz oder Kamille bei 140 bpm?'], ['noor', 'Chamomile. You have to balance it.', 'Kamille. Man muss das ausgleichen.'], ['ruben', 'I do the lights, you do the kettle.', 'Ich mach das Licht, ihr macht den Wasserkocher.'], ['malou', 'I know a place that has both. Saturday, entry is free until ten.', 'Ich kenn einen Laden, der beides hat. Samstag, bis zehn freier Eintritt.'], ['emil', 'I\'ll be asleep by ten. But thanks for the thought.', 'Um zehn schlafe ich. Aber danke für die Idee.'], ['malik', 'Sleep is just the bass drop of the day.', 'Schlaf ist nur der Drop des Tages.'], ['noor', 'I\'m printing that on a shirt.', 'Das druck ich auf ein Shirt.']],
      replies: [['tarek', 'That goes into the set.', 'Das kommt ins Set.'], ['malou', 'Are you coming on Saturday?', 'Kommst du am Samstag mit?'], ['noor', 'Good taste. I noticed straight away.', 'Guter Geschmack. Hab ich gleich gemerkt.']] },
    { id: 'cook', en: 'What\'s for dinner?', de: 'Was gibt\'s zu essen?', colour: 'orange', people: ['henrik', 'kofi', 'deniz', 'lotte', 'amara'],
      talk: [['lotte', 'I have one leek and big plans.', 'Ich hab eine Stange Lauch und große Pläne.'], ['henrik', 'Butter, slowly, with a lid. Twenty minutes. Don\'t touch it.', 'Butter, langsam, Deckel drauf. Zwanzig Minuten. Nicht anfassen.'], ['deniz', 'And an egg. An egg always works.', 'Und ein Ei. Ein Ei geht immer.'], ['kofi', 'I made rice for six again. I live alone.', 'Ich hab wieder Reis für sechs gekocht. Ich wohne allein.'], ['amara', 'I\'ll be there in ten minutes.', 'Ich bin in zehn Minuten da.'], ['lotte', 'The leek is touching me emotionally.', 'Der Lauch berührt mich emotional.'], ['henrik', 'That\'s how it starts.', 'So fängt es an.']],
      replies: [['henrik', 'More salt. Always more salt.', 'Mehr Salz. Immer mehr Salz.'], ['kofi', 'I have rice left. Just saying.', 'Ich hab noch Reis übrig. Nur so.'], ['lotte', 'Writing that down!', 'Schreib ich mir auf!']] },
    { id: 'film', en: 'Film club', de: 'Filmclub', colour: 'tomato', people: ['jonas', 'luca', 'elif', 'selin', 'elias'],
      talk: [['luca', 'Tonight\'s topic: films your parents showed you far too early.', 'Thema heute: Filme, die eure Eltern euch viel zu früh gezeigt haben.'], ['elif', 'The Shining. I was eleven. I still don\'t trust corridors.', 'Shining. Ich war elf. Flure sind mir bis heute verdächtig.'], ['jonas', 'E.T. I cried so hard that we had to stop.', 'E.T. Ich hab so geweint, dass wir ausmachen mussten.'], ['selin', 'But the light in the forest at the beginning!', 'Aber das Licht im Wald am Anfang!'], ['elias', 'I only remember the music. Occupational hazard.', 'Ich erinnere mich nur an die Musik. Berufskrankheit.'], ['luca', 'Open air on Friday if it stays dry. Who\'s coming?', 'Freitag Open Air, wenn es trocken bleibt. Wer kommt?']],
      replies: [['luca', 'Yes! That one goes on the list.', 'Ja! Der kommt auf die Liste.'], ['elif', 'I painted a room like that once.', 'So einen Raum hab ich mal gestrichen.'], ['jonas', 'Never seen it. Shall we?', 'Nie gesehen. Wollen wir?']] },
    { id: 'plants', en: 'Plant hospital', de: 'Pflanzenklinik', colour: 'mint', people: ['pia', 'amara', 'svea', 'frieda'],
      talk: [['amara', 'My monstera has a yellow leaf. Should I call someone?', 'Meine Monstera hat ein gelbes Blatt. Muss ich jemanden anrufen?'], ['pia', 'Put your finger in the soil. Is it wet?', 'Steck mal den Finger in die Erde. Ist sie nass?'], ['amara', 'It\'s a swamp.', 'Es ist ein Sumpf.'], ['pia', 'You love her too much. Give her two weeks of peace.', 'Du liebst sie zu sehr. Lass sie zwei Wochen in Ruhe.'], ['svea', 'That applies to seals as well.', 'Gilt auch für Robben.'], ['frieda', 'And to bees. And to me, honestly.', 'Und für Bienen. Und ehrlich gesagt auch für mich.']],
      replies: [['pia', 'Is it standing in the sun? Be honest.', 'Steht sie in der Sonne? Sei ehrlich.'], ['amara', 'We\'ll get through this together.', 'Wir schaffen das zusammen.'], ['frieda', 'Talk to it. It helps one of you.', 'Red mit ihr. Einem von euch hilft es.']] }
  ];

  rooms.forEach(function (r) {
    var both = function (x) { return [x[0], fine(x[1], 'en'), fine(x[2], 'de')]; };
    r.en = fine(r.en, 'en'); r.de = fine(r.de, 'de'); r.talk = r.talk.map(both); r.replies = r.replies.map(both);
  });

  /* Dot portraits (13 x 13 darkness values) for the people who like you. Free members see only this, not the picture. */
  var tones = { 'noor': 'db94fffa211113565bcba641011324cdca743001119cdcca3300012bbdcac65220128afbcf89970139dedef6776024accacbc4130235febc5742301248a7426212022343622331202234473323120234547643432',
    'kofi': '000012200000000017aa6000000006dddc10000000aeeec00000001a9ee8100000039067622000019702466862003b5007aeeeb426b412affc79809b648aa9aaab07cbbcddeeeed139deeffffffc1274affeeeeeb',
    'lotte': '000012211111100002794111111011377b21111111100321121122212147512212221215412421323115a81153233233ced6164232139dfca22542112dfbde22562112be8af33472126e786f7338214bf854ef549',
    'finn': 'efc78a7226657efcaac93078bdffc9aec6037cfffcadffe2268dffb7228d9220cfe9841016032dfc7875212244aab9864555341179ba97764328288987655642129998975572423a9a8a77593532bbb9a88695642',
    'malou': '00122101233421011111123363011105512203311116ddc311531111afee712631112beffa12641113cfffc125512249ed65125514556ab633355429877977774434cca899ad93727cca99aada2537ccba9aadb47' };

  return { tags: tags, prompts: prompts, people: people, rooms: rooms, tones: tones,
    guest: { name: 'Sam', birth: '1999-06-12', g: 'x', colour: 'sky', tags: ['film', 'ramen', 'flea', 'camp', 'dogs'], photos: ['img/sam.webp'], disc: 'img/sam-disc.webp',
      bio: { en: 'I bring the balloons.', de: 'Ich bring die Luftballons mit.' }, job: { en: 'Just looking around', de: 'Guckt sich nur um' } } };
});
