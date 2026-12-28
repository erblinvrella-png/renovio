/* The story: picture pages between the levels, and what is said on the field.
   Pictures are painted by js/art/tales.js, looked at with js/ui/tale.js. */
(function () {
  'use strict';
  /* ---- Picture pages. A page is 100 wide and 51.4 high; a panel is [picture, x, y, w, h, words].
     Words: cap [corner, text, width], say [who, text, x, y, width, tail x in %, tail side], measured inside the panel.
     after: the level that has to be won (0 is the first); null is before everything. ---- */
  const cap = (at, text, w = 26) => ({ at, text, w }), say = (who, text, x, y, w, tail = 50, side = 'down') => ({ who, text, x, y, w, tail, side });
  const TALES = [
    { id: 'harvest', title: 'The Harvest', after: null, tune: 'title', cover: [0, 0], about: 'A good harvest, a pie on a window sill, and more goblins than anybody has ever seen.', pages: [[
      ['fields', 0, 0, 55, 25.2, [cap('tl', 'The harvest was in, and nobody in Aldermark had a care in the world.', 27)]],
      ['bush', 56, 0, 44, 25.2, [cap('tl', 'Every autumn a few goblins came out of the hills.', 21), say('goblin', 'Pie!', 29.4, 3.6, 9, 24)]],
      ['exodus', 0, 26.2, 50, 25.2, [cap('tl', 'This autumn all of them came.', 23)]],
      ['stand', 51, 26.2, 49, 25.2, [say('maren', 'They can have the pie. They can\u2019t have the gate.', 6.4, 1.4, 25, 50), cap('br', 'Nobody asked why the goblins kept looking behind them.', 30)]]
    ]] },
    { id: 'barrel', title: 'The Last Barrel', after: 3, tune: 'dusk', cover: [0, 1], about: 'What was left when the wolves had gone, and what Maren found inside.', pages: [[
      ['barrel', 0, 0, 31, 51.4, [cap('tl', 'When the wolves were gone, one barrel was left over. It was shaking.', 27)]],
      ['soup', 32, 0, 68, 25.2, [say('maren', 'Why do you keep attacking us?', 2, 2, 19, 74), say('nib', 'Attacking? We are running AWAY. You are in the way!', 42, 1.6, 24, 30)]],
      ['shadow', 32, 26.2, 68, 25.2, [say('nib', 'The dead king under the beacon is awake. He wants the last fire out.', 2, 2, 26, 66), cap('br', 'So they went north, and Nib carried the lamp. He was very good at lamps.', 26)]]
    ]] },
    { id: 'washing', title: 'Washing Day', after: 7, tune: 'dusk', cover: [0, 1], about: 'The war camp of the goblins, and what was really in it.', pages: [[
      ['camp', 0, 0, 100, 23, [cap('tl', 'This was the terrible war camp they had heard so much about.', 27), cap('br', 'There was washing on the lines.', 24)]],
      ['cradles', 0, 24, 56, 27.4, [say('pip', 'They have babies. Nobody takes babies to a war.', 27, 1.8, 24, 58)]],
      ['pot', 57, 24, 43, 27.4, [say('ma', 'Nibbling! You look thin. And is that MY POT?', 1.6, 1.6, 22, 40), say('nib', 'Hello, Ma.', 28.6, 7.4, 12, 40)]]
    ]] },
    { id: 'lid', title: 'The Lid', after: 9, tune: 'dusk', cover: [1, 2], about: 'The Hollow King has fallen. That turns out to be the problem.', pages: [[
      ['beacon', 0, 0, 44, 51.4, [cap('tl', 'The beacon burned so high that they saw it on the coast.', 24)]],
      ['crown', 45, 0, 55, 25.2, [say('king', 'Fools. I was not the danger. I was the lid.', 25, 2.4, 26, 26)]],
      ['breath', 45, 26.2, 55, 25.2, [cap('tl', 'Then the fire bent down to the ground, as if somebody below were breathing in.', 27)]]
    ], [
      ['crack', 0, 0, 42, 25.2, [say('nib', 'That. THAT is what we ran away from.', 1.6, 1.6, 21, 50)]],
      ['ember', 0, 26.2, 42, 25.2, [say('maren', 'If he wants our fire, he can come and look at it from close up.', 1.6, 1.4, 25, 26), cap('br', 'They took one ember along.', 19)]],
      ['descent', 43, 0, 57, 51.4, [cap('tl', 'Every goblin in the north had run up these stairs.', 25), cap('br', 'They went down.', 16)]]
    ]] },
    { id: 'silk', title: 'The Good Silk', after: 10, tune: 'dusk', cover: [0, 1], about: 'A cave full of sleeping goblins, and somebody who came to see for himself.', pages: [[
      ['cocoons', 0, 0, 33, 51.4, [cap('bl', 'The silk was full of goblins. All of them were asleep, and most of them snored.', 29)]],
      ['uncle', 34, 0, 66, 25.2, [say('uncle', 'Best sleep I ever had.', 3, 2.6, 17, 58), say('nib', 'She was going to EAT you, Uncle Snag!', 39, 2, 23, 34)]],
      ['alder', 34, 26.2, 66, 25.2, [say('alder', 'My roots have been talking about this place for four hundred years. I came to see for myself.', 2, 2, 31, 46, 'right')]]
    ]] },
    { id: 'oath', title: 'The Oath', after: 12, tune: 'dusk', cover: [0, 0], about: 'Why the hall was drowned, and who sits behind the door.', pages: [[
      ['kneel', 0, 0, 49, 51.4, [say('tharn', 'I drowned my own hall, so that he could never leave it.', 2, 2, 25, 62)]],
      ['mosaic', 50, 0, 50, 25.2, [cap('bl', 'He was a king once, and he was always cold. So he ate the fire in his hearth. Then he ate the others.', 33)]],
      ['door', 50, 26.2, 50, 25.2, [say('tharn', 'Go on. I will hold the water back. I have had practice.', 1.6, 1.6, 24, 22)]]
    ]] },
    { id: 'warm', title: 'Warm', after: 14, tune: 'title', cover: [1, 2], about: 'How it ended, for everybody.', pages: [[
      ['ash', 0, 0, 43, 25.2, [say('malgrath', 'So that\u2026 is what warm is.', 2, 2, 19, 60)]],
      ['release', 44, 0, 56, 25.2, [cap('tl', 'Every fire he had ever eaten went home.', 21)]],
      ['lights', 0, 26.2, 100, 25.2, [cap('tl', 'In every cold hearth in the north, something caught.', 27)]]
    ], [
      ['homeward', 0, 0, 100, 23, [cap('tl', 'The goblins went home. This time they waved.', 25)]],
      ['gatekeeper', 0, 24, 43, 27.4, [say('nib', 'Halt! Who goes there? \u2026Oh. Hello, Ma.', 1.6, 1.6, 21, 62), cap('br', 'The castle has a new gatekeeper.', 18)]],
      ['table', 44, 24, 56, 27.4, [cap('tl', 'And next autumn there was pie for everybody.', 24), cap('br', 'Almost everybody.', 21)]]
    ]] }
  ];

  /* ---- On the field. Everybody has a manner of speaking; whoever has a line of their own for somebody uses that. ---- */
  const MANNER = { maren: 'bold', bruna: 'bold', wren: 'cheeky', ottoline: 'cheeky', pip: 'cheeky', barley: 'calm', isolde: 'calm', vesna: 'calm', alder: 'calm', granny: 'dry', piper: 'dry', sable: 'dry', tock: 'dry', goran: 'goran', cinder: 'cinder' };
  /* start: before the first wave; boss: when he steps onto the road; fall: his last words. One entry a level. */
  const TALK = [
    { boss: [['grub', 'Make way for the king! No, not him. The other king! Me!'],
        ['hero', { bold: 'The road is closed, Your Majesty.', cheeky: 'Nice hat. Did you cut it out yourself?', calm: 'Turn around. Nobody has to get hurt today.', dry: 'Kings usually knock.', goran: 'Closed.', cinder: 'Mrrp?', barley: 'Bless you, my son. No.' }],
        ['grub', 'I have no time for this. I really, REALLY have no time for this!']],
      fall: [['grub', 'You don\u2019t understand! You haven\u2019t seen what is behind us!'], ['hero', { all: 'Behind you? There is nobody behind you.', goran: 'Nobody there.', cinder: 'Mrr?' }]] },
    { start: [['wren', 'I know every tree in this wood. I don\u2019t know that drum.']],
      boss: [['drummer', 'BOOM. BOOM. Never stop the drum. BOOM.'],
        ['hero', { bold: 'You are waking the whole wood.', cheeky: 'Do you take requests?', calm: 'Nobody makes you play. You can stop.', dry: 'It\u2019s past ten.', goran: 'Too loud.', cinder: '(covers its ears with its wings)', tock: 'You are two beats behind.' }],
        ['drummer', 'While it beats, it sleeps. BOOM. Do you WANT it to wake up?']],
      fall: [['drummer', 'Now it is quiet. Listen to that. Quiet is worse.'], [null, 'Far away in the north, the ground grumbles.']] },
    { start: [['ottoline', 'Two roads and one bridge. May I blow up the bridge?'], ['maren', 'No.'], ['ottoline', 'May I blow up ONE of the roads?']],
      boss: [['boulder', 'I am the rock that rolls. Nothing stops the rock.'],
        ['hero', { bold: 'We\u2019ll see. I have stopped bigger ones.', cheeky: 'How do you stop for lunch, then?', calm: 'Every rock comes to rest somewhere.', dry: 'Downhill, I believe you.', goran: 'I break rocks.', cinder: '(sits down in the middle of the road)', bruna: 'Ooh! Do I get to throw him?' }],
        ['boulder', 'I want to lie where the ground keeps still. Up there it shakes!']],
      fall: [['boulder', 'The mountain shook me off. Me! I was PART of the mountain.'], ['hero', { all: 'Mountains don\u2019t shake.', goran: 'Some do.', cinder: 'Mrr.' }]] },
    { start: [['maren', 'This wall has stood for three hundred years. Will it hold?'], ['goran', 'No.']],
      boss: [['packmaster', 'My wolves have never run from anything. You should have seen them run.'],
        ['hero', { bold: 'Then they know the way. Turn around.', cheeky: 'Do they fetch?', calm: 'Whatever frightened them, it isn\u2019t here.', dry: 'They may stop now. So may you.', goran: 'Fast dogs.', cinder: '(growls. It sounds like a kettle.)', pip: 'Duchess says your dogs are scared. Duchess is never wrong.' }],
        ['packmaster', 'Out of my way, or I blow the horn!']],
      fall: [['packmaster', 'Ask the wolves what is coming. Wolves can smell it.'], ['hero', { all: 'Wait. WHAT is coming?', goran: 'What is?', cinder: 'Mrrp?' }]] },
    { start: [['nib', 'I will hold the lamp. I am very good at lamps.'], ['maren', 'You are shaking, Nib.'], ['nib', 'The LAMP is shaking.']],
      boss: [['batqueen', 'A thousand years we slept under that mountain, little torches. Upside down.'],
        ['hero', { bold: 'And now you want to sleep here? No.', cheeky: 'You still look tired.', calm: 'What woke you up?', dry: 'So did the neighbours, until tonight.', goran: 'Go home.', cinder: '(glows a little brighter)', vesna: 'My falcon would like a word with you.' }],
        ['batqueen', 'The ceiling got too hot to hold on to. So we will have yours.']],
      fall: [['batqueen', 'Keep your roofs, then. He will come for those as well.'], ['nib', 'I was hoping she wouldn\u2019t say that.']] },
    { start: [['nib', 'Stay on the planks. My cousin didn\u2019t stay on the planks.'], ['maren', 'What happened to him?'], ['nib', 'He lives here now. He says it is nice.']],
      boss: [['bogbelly', 'Blub. My mud is boiling. WHO is boiling my mud?'],
        ['hero', { bold: 'Not us. And stay off the planks.', cheeky: 'Have you been eating beans?', calm: 'The heat comes from below, doesn\u2019t it?', dry: 'Some people pay good money for hot mud.', goran: 'Not me.', cinder: '(looks at its own feet)', barley: 'It smells like the first soup I ever made.' }],
        ['bogbelly', 'Somebody sits down there and burns. I can feel him with my belly.']],
      fall: [['bogbelly', 'Blub. Listen to an old swamp. Never go to the bottom.'], ['hero', { all: 'Nobody is going to the bottom.', goran: 'Not planning to.', cinder: 'Mrrp.' }]] },
    { start: [['ottoline', 'They left the machine running? Without ME?'], ['nib', 'We were in a hurry.']],
      boss: [['crusher', 'DIG. DIG. DIG DEEPER.'],
        ['hero', { bold: 'The shift is over.', cheeky: 'Where is the off switch?', calm: 'Who is it digging for?', dry: 'At last, somebody who likes his work.', goran: 'Loose bolt.', cinder: '(bites it, and regrets it)', tock: 'Hello, cousin.', ottoline: 'It\u2019s beautiful. I almost don\u2019t want to break it.' }],
        ['crusher', 'ORDER FROM BELOW. DIG DEEPER.']],
      fall: [['crusher', 'ORDER\u2026 DONE. DOOR\u2026 FOUND.'], ['nib', 'We never told it to look for a door. We only wanted copper.']] },
    { start: [['nib', 'That is our camp. Please don\u2019t step on the washing.']],
      boss: [['mammoth', 'Out of the road! She has never stopped before! We don\u2019t know HOW!'],
        ['hero', { bold: 'Then we\u2019ll show her.', cheeky: 'Have you tried asking nicely?', calm: 'Easy, old girl. Easy.', dry: 'A good question to ask before you climb on.', goran: 'Brakes.', cinder: '(is very small, and stands very still)', bruna: 'Is that an elephant? In a COAT?' }],
        ['mammoth', 'We have the whole kitchen up here! Who takes a kitchen to a war?']],
      fall: [['mammoth', 'There goes the kitchen.'], ['nib', 'Oh dear. Ma will be furious.']] },
    { start: [['bruna', 'Snow! Who wants to wrestle?'], ['nib', 'Nobody, Bruna.']],
      boss: [['giant', 'My mountain is crying. Look at it. Water, everywhere.'],
        ['hero', { bold: 'That happens in spring.', cheeky: 'Did somebody say something mean to it?', calm: 'It is melting from the inside.', dry: 'Somebody ought to lend it a handkerchief.', goran: 'Leak.', cinder: '(offers him a very small fire)', isolde: 'That isn\u2019t spring. That is a fire, and it isn\u2019t one of ours.' }],
        ['giant', 'You carry fire. You smell of fire. It was YOU.']],
      fall: [['giant', 'No. Not you. Your fire is small. The other one is big.'], ['hero', { all: 'Which other one?', goran: 'Other one?', cinder: '(hides its flame)' }]] },
    { start: [['tock', 'This beacon has burned for twelve hundred years. It has never once been late.'], ['nib', 'And HE lives under it. Could we whisper, please?']],
      boss: [['king', 'Put out that fire. Put it out, while you still can.'],
        ['hero', { bold: 'It has burned for twelve hundred years. It burns tonight.', cheeky: 'But we only just got warm.', calm: 'Why are you so afraid of it?', dry: 'Whoever wants the light out usually has a reason.', goran: 'No.', cinder: '(guards the beacon with both wings)', isolde: 'My flame has never gone out. This one won\u2019t either.' }],
        ['king', 'You think it keeps ME away. Fools. It calls HIM.']],
      fall: [['king', 'So. Now it is your turn to hold the door.'], ['nib', 'What door?']] },
    { start: [['nib', 'Left is the kitchen. Right is the bad dream.'], ['maren', 'And straight on?'], ['nib', 'Also the bad dream.']],
      boss: [['webmother', 'Hush. The little green ones are sleeping. They were so very afraid.'],
        ['hero', { bold: 'Let them go.', cheeky: 'Do you do scarves as well?', calm: 'And when do they wake up?', dry: 'That is a lot of beds for somebody who lives alone.', goran: 'Unwrap them.', cinder: '(is stuck to the wall)', granny: 'I knit too, dear. I don\u2019t knit PEOPLE.' }],
        ['webmother', 'I wake one whenever I am hungry.']],
      fall: [['webmother', 'Take them, then. The one below is hungrier than I am.'], ['nib', 'I know that foot! Uncle Snag!']] },
    { start: [['nib', 'Don\u2019t lick anything.'], ['maren', 'Who would lick anything in here?'], ['nib', 'There is a reason why we put up the sign.']],
      boss: [['morel', 'Zzz\u2026 who\u2026 is walking\u2026 on my\u2026 beard\u2026'],
        ['hero', { bold: 'Wake up, old man!', cheeky: 'He talks in his sleep!', calm: 'He is only dreaming. Be gentle with him.', dry: 'The people who are about to wake you up.', goran: 'Asleep.', cinder: '(yawns, and sets fire to a fern)', alder: 'I know him. He was a spore when I was a seedling.' }],
        ['morel', 'Zzz\u2026 hot feet\u2026 bad dreams\u2026 stamp on them\u2026 zzz\u2026']],
      fall: [['morel', 'Oh! Visitors. Was I walking again? I am so sorry about the children.'], ['hero', { all: 'No harm done. Well. Some harm done.', goran: 'It\u2019s fine.', cinder: 'Mrrp!' }]] },
    { start: [['maren', 'A hall for a thousand guests.'], ['nib', 'They are all still here. Don\u2019t look down.']],
      boss: [['tharn', 'I swore that nobody would pass this hall. Nobody has.'],
        ['hero', { bold: 'I keep my oaths as well, and mine goes through that door.', cheeky: 'We could all pretend that we were never here.', calm: 'Who is behind that door?', dry: 'Then you will remember this evening.', goran: 'Let us by.', cinder: '(shakes the water out of its ears)', sable: 'I have been in and out twice already. Nice spoons.' }],
        ['tharn', 'I drowned a thousand friends to keep that door shut. I do not open it for strangers.']],
      fall: [['tharn', 'You are stronger than the water. Good. Then you are the ones I waited for.']] },
    { start: [['nib', 'This is where dragons come to die. That one is late.']],
      boss: [['vharn', 'He took the fire out of my chest. I cannot even lie down without it.'],
        ['hero', { bold: 'Then let us through, and we will get it back.', cheeky: 'Have you looked behind the ribs?', calm: 'We will bring it back to you. Let us pass.', dry: 'There is a lot of that about lately.', goran: 'I\u2019ll fix it. Later.', cinder: '(very quietly) Mrrp?' }],
        ['vharn', 'YOU have a fire. I can smell it. Give it to me!']],
      fall: [['vharn', 'So small, and it warms me all the same. Keep it safe, little ones.'], ['nib', 'He is asleep. Properly, this time.']] },
    { start: [['nib', 'I ran up these stairs in one breath. Nine hundred and twelve. I counted.'], ['maren', 'And down?'], ['nib', 'Down, I have you.']],
      boss: [['malgrath', 'You have brought it to me. All the way down. The last fire in the north.'],
        ['hero', { bold: 'You may look at it. You may not have it.', cheeky: 'We thought you should see what you are missing.', calm: 'Nobody had to freeze down here. You could have asked.', dry: 'We were in the neighbourhood.', goran: 'Ours.', cinder: '(stands in front of the lantern)', barley: 'Come and sit by it, friend. It is not too late.' }],
        ['malgrath', 'I have eaten every fire under this mountain, and I am STILL COLD.']],
      fall: [['malgrath', 'It is going out. How quiet it is.']] }
  ];
  /* Shouted over the fight, without stopping it */
  const SHOUT = { king2: 'Then burn with me!', malgrath2: 'They never chained up ME. They chained up THIS!', malgrath3: 'It burns. At last it burns!' };
  /* What the echoes on the Endless Stair say */
  const ECHO = ['I have been here before.', 'Is it still autumn?', 'You again.', 'Have we met?', 'The stair never lets anybody go.', 'I was somebody once.', 'Which floor is this?'];
  /* Back on their feet */
  const BACK = { maren: 'Where were we?', wren: 'That was only a nap.', barley: 'I saw a bright light. It was the kitchen.', ottoline: 'Worth it!', isolde: 'Still burning.', goran: 'Fixed.', pip: 'Duchess wants a word with them.', vesna: 'We are both back.', granny: 'Soup helps with everything.', piper: 'Did you miss me?', bruna: 'Round two!', tock: 'Wound up again.', cinder: 'Mrrraa!', sable: 'You never saw me lying down.', alder: 'I grew back.' };

  /* What Nib says when you tap on him: with the lamp, with the ember, as keeper of the gate, when somebody comes too close, and when it is over */
  const NIB = {
    nib: ['I am helping. I am holding the lamp.', 'It is my mother\u2019s pot. I only borrowed it.', 'If they ask, you have not seen me.', 'That one over there owes me a turnip.', 'Do we get pie afterwards?', 'You are doing very well. I am watching from back here.'],
    nibember: ['I was a lot faster on the way up.', 'Careful. This is all the fire we have got.', 'I know a short cut. It goes home.', 'It crackles when it is happy.', 'Ma wants me back for supper.', 'Down here even the mushrooms stare.'],
    nibguard: ['Name? Business? Oh, it is you.', 'It is a proper helmet. You can knock on it.', 'Nobody gets past me. Except those, maybe.', 'On Sundays I am allowed to sit down.', 'Ma asked for my name, and I asked for hers.'],
    fear: ['It is looking at me!', 'I am a lamp post. I am a lamp post.', 'Would you mind standing in front of me?'],
    won: ['I knew it all the time!', 'Did you see how I held that lamp?', 'Pie! You promised pie!']
  };

  /* What this hero says where it says "hero" */
  const line = (words, id) => typeof words === 'string' ? words : words[id] || words[MANNER[id]] || words.all;
  LS.story = {
    TALES, TALK, SHOUT, ECHO, BACK, NIB, MANNER, line,
    tale: id => TALES.find(t => t.id === id),
    /* The picture story that belongs to a level, if it has one */
    after: l => TALES.find(t => t.after === l) || null,
    /* A talk, ready to be shown: [who, text] with the hero filled in. Nobody talks to themselves. */
    talk(l, when, hero) { const t = TALK[l] && TALK[l][when]; return t ? t.map(([who, words]) => who === 'hero' ? [hero, line(words, hero), true] : [who, line(words, hero)]) : []; }
  };
})();
