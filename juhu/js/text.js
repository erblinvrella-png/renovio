/* Every word of the interface. {curly} parts are filled in, {app} is the name from config.js.
   Keys ending in _1 are used when the number is one. Quotes are typed straight here and shown properly. */
(function (root, make) {
  var api = make();
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Text = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  var all = {
    /* general */
    back: ['Back', 'Zurück'], close: ['Close', 'Schließen'], cancel: ['Cancel', 'Abbrechen'], go_on: ['Continue', 'Weiter'], save: ['Save', 'Speichern'],
    years: ['{n} years old', '{n} Jahre alt'], km_away: ['{km} km away', '{km} km entfernt'],
    women: ['Women', 'Frauen'], men: ['Men', 'Männer'], nonbinary: ['Non-binary people', 'Nichtbinäre Menschen'],
    i_woman: ['A woman', 'Eine Frau'], i_man: ['A man', 'Ein Mann'], i_nonbinary: ['Non-binary', 'Nichtbinär'],
    nav_meet: ['Meet', 'Treffen'], nav_rooms: ['Rooms', 'Räume'], nav_chats: ['Chats', 'Chats'], nav_me: ['Me', 'Ich'],
    nav_label: ['Main menu', 'Hauptmenü'], unread: ['{n} unread messages', '{n} ungelesene Nachrichten'], unread_1: ['1 unread message', '1 ungelesene Nachricht'],

    /* welcome */
    tagline: ['Bump into someone nice.', 'Hier läuft man sich über den Weg.'],
    create: ['Create your profile', 'Profil anlegen'], look: ['Look around first', 'Erst mal umschauen'],
    adults: ['Only for people 18 and over.', 'Nur für Menschen ab 18.'], switch_lang: ['Auf Deutsch', 'In English'],

    /* sign-up */
    step: ['Step {n} of {of}', 'Schritt {n} von {of}'],
    bday_title: ['When is your birthday?', 'Wann hast du Geburtstag?'], bday_help: ['Other people only see your age.', 'Andere sehen nur dein Alter.'],
    day: ['Day', 'Tag'], month: ['Month', 'Monat'], year: ['Year', 'Jahr'],
    bday_bad: ['This date doesn\'t exist. Please check it.', 'Dieses Datum gibt es nicht. Bitte prüf es noch mal.'],
    young_title: ['See you on {date}', 'Bis zum {date}'],
    young_text: ['{app} is only for people 18 and over. That\'s your 18th birthday, and we\'ll be happy to have you.', '{app} ist erst ab 18. An dem Tag wirst du 18, und wir freuen uns auf dich.'],
    young_retry: ['Preview only: change the date', 'Nur Vorschau: Datum ändern'],
    name_title: ['What\'s your name?', 'Wie heißt du?'], name_field: ['First name', 'Vorname'], name_missing: ['Please enter your first name.', 'Bitte gib deinen Vornamen ein.'],
    colour_title: ['Pick your colour', 'Such dir deine Farbe aus'],
    colour_help: ['Everyone here has one. When two people match, their colours mix.', 'Hier hat jeder eine. Bei einem Match mischen sich die beiden Farben.'],
    c_tomato: ['Tomato', 'Tomate'], c_orange: ['Orange', 'Orange'], c_sun: ['Sunny yellow', 'Sonnengelb'], c_lime: ['Lime', 'Limette'],
    c_mint: ['Mint', 'Minze'], c_sky: ['Sky blue', 'Himmelblau'], c_lilac: ['Lilac', 'Flieder'], c_pink: ['Pink', 'Rosa'],
    photo_title: ['Add a photo of you', 'Füg ein Foto von dir hinzu'], photo_help: ['In this preview it stays on your device.', 'In dieser Vorschau bleibt es auf deinem Gerät.'],
    photo_pick: ['Choose a photo', 'Foto aussuchen'], photo_change: ['Choose a different one', 'Anderes aussuchen'], photo_skip: ['Use my initial for now', 'Erst mal nur mein Buchstabe'],
    photo_bad: ['This file can\'t be opened as a photo. Please try a JPG or PNG.', 'Diese Datei lässt sich nicht als Foto öffnen. Bitte nimm ein JPG oder PNG.'],
    tags_title: ['What do you like?', 'Was magst du?'], tags_help: ['Pick at least {n}. You\'ll see who likes the same things.', 'Such dir mindestens {n} aus. Du siehst dann, wer dasselbe mag.'],
    tags_more: ['{n} more to go', 'Noch {n}'],
    who_title: ['Who do you want to meet?', 'Wen möchtest du treffen?'], who_am: ['And you are', 'Und du bist'], who_missing: ['Please choose at least one.', 'Bitte wähl mindestens eine Antwort.'],
    finish: ['Meet people', 'Leute treffen'],

    /* meet */
    send_match: ['Send match', 'Match senden'], send_short: ['Send', 'Senden'], pass_short: ['Pass', 'Weiter'],
    send_to: ['to {name}, {n} left today', 'an {name}, noch {n} heute'], send_to_pro: ['to {name}', 'an {name}'],
    pass_label: ['Pass on {name}', '{name} überspringen'], undo_label: ['Bring back the last person', 'Letzte Person zurückholen'],
    filters: ['Filters', 'Filter'], open_profile: ['Open {name}\'s profile', 'Profil von {name} öffnen'],
    hint_title: ['Drag right, drag left', 'Nach rechts, nach links'],
    hint_text: ['Right sends a match, left moves on. You have {n} matches a day. The people in this preview are made up.', 'Rechts sendet ein Match, links geht es weiter. Du hast {n} Matches am Tag. Die Leute in dieser Vorschau sind erfunden.'],
    hint_ok: ['Got it', 'Alles klar'],
    left_toast: ['{n} matches left today', 'Noch {n} Matches heute'], left_toast_1: ['1 match left today', 'Noch 1 Match heute'],
    both_like: ['You both like', 'Ihr mögt beide'], likes: ['Likes', 'Mag'], likes_too: ['Also likes', 'Mag außerdem'],
    sample_person: ['{name} is made up for this preview.', '{name} ist für diese Vorschau erfunden.'],
    limit_title: ['That\'s your {n} for today', 'Das waren deine {n} für heute'],
    limit_next: ['{n} new ones in', '{n} neue gibt es in'], limit_note: ['You can keep looking, chatting and joining rooms.', 'Umschauen, chatten und in Räume gehen kannst du weiterhin.'],
    get_pro: ['Get Pro, {price} €', 'Pro holen, {price} €'], go_rooms: ['Go to Rooms', 'Zu den Räumen'], keep_looking: ['Keep looking', 'Weiter umschauen'],
    empty_title: ['You\'ve seen everyone', 'Du hast alle gesehen'],
    empty_text: ['Widen your filters, or have a second look at the people who haven\'t answered yet.', 'Stell deine Filter weiter ein oder schau dir die Leute ohne Antwort noch mal an.'],
    empty_filters: ['Change filters', 'Filter ändern'], empty_again: ['Show them again', 'Noch mal zeigen'],
    undo_title: ['Bring {name} back?', '{name} zurückholen?'], undo_text: ['Going back one person is part of Pro.', 'Eine Person zurückgehen gehört zu Pro.'],
    undo_none: ['There is nobody to bring back.', 'Es gibt niemanden zum Zurückholen.'], undo_match: ['You already matched. You\'ll find {name} in Chats.', 'Ihr habt schon ein Match. {name} ist in den Chats.'],

    /* filters */
    f_show: ['Show me', 'Zeig mir'], f_age: ['Age {a} to {b}', 'Alter {a} bis {b}'], f_age_open: ['Age {a} and up', 'Alter ab {a}'],
    f_min: ['Youngest', 'Jüngste'], f_max: ['Oldest', 'Älteste'], f_km: ['Up to {km} km away', 'Bis {km} km entfernt'], f_km_any: ['Any distance', 'Entfernung egal'],
    f_common: ['Only people who share an interest', 'Nur Leute mit gemeinsamen Interessen'],
    f_result: ['Show {n} people', '{n} Leute zeigen'], f_result_1: ['Show 1 person', '1 Person zeigen'], f_none: ['Nobody fits this yet', 'Dazu passt noch niemand'],

    /* match */
    match_word: ['Juhu!', 'Juhu!'], match_line: ['You and {name} both said yes.', 'Du und {name} habt beide Ja gesagt.'], match_colour: ['This is the colour you make together.', 'Das ist eure gemeinsame Farbe.'],
    say_hi: ['Say hi to {name}', '{name} schreiben'], said_yes: ['{name} said yes', '{name} hat Ja gesagt'],

    /* chats */
    chats_title: ['Chats', 'Chats'], new_matches: ['New matches', 'Neue Matches'], talks: ['Conversations', 'Unterhaltungen'],
    liked_n: ['{n} people already like you', '{n} Leute mögen dich schon'], liked_n_1: ['1 person already likes you', '1 Person mag dich schon'],
    liked_see: ['See who', 'Wer?'], liked_title: ['They like you', 'Sie mögen dich'], liked_text: ['Send one of them a match and it counts straight away.', 'Sende ein Match und es klappt sofort.'],
    liked_free: ['Keep meeting people and you\'ll run into them anyway. Pro shows them to you now.', 'Wenn du weiter Leute triffst, begegnet ihr euch sowieso. Mit Pro siehst du sie jetzt schon.'],
    chats_empty: ['Nobody here yet', 'Noch niemand da'], chats_empty_text: ['When someone says yes, you can write to each other here.', 'Wenn jemand Ja sagt, könnt ihr euch hier schreiben.'],
    you_said: ['You: {text}', 'Du: {text}'],
    chat_sample: ['{name} is made up. The answers are scripted.', '{name} ist erfunden. Die Antworten sind vorbereitet.'],
    chat_start: ['A good way to start', 'Ein guter Anfang'], chat_open_2: ['You like {tag} too?', 'Du magst auch {tag}?'], chat_open_3: ['Hi {name}! How is your day going?', 'Hi {name}! Wie läuft dein Tag?'],
    chat_nudge: ['Hi {name}! Most people start with: "{ask}"', 'Hi {name}! Die meisten fangen so an: "{ask}"'],
    now_showing: ['Now: {name}, {age}', 'Jetzt: {name}, {age}'],
    write_to: ['Write to {name}', 'Schreib {name}'], send: ['Send message', 'Nachricht senden'], typing: ['{name} is writing', '{name} schreibt'],
    out_of_lines: ['That was my last scripted line. In the real app I\'d have a lot more to say.', 'Das war mein letzter vorbereiteter Satz. In der echten App hätte ich noch viel zu erzählen.'],
    pick_chat: ['Choose a chat', 'Such dir einen Chat aus'],
    menu: ['More', 'Mehr'], see_profile: ['See profile', 'Profil ansehen'], unmatch: ['Unmatch', 'Match auflösen'], report: ['Report', 'Melden'], block: ['Block', 'Blockieren'],
    unmatch_title: ['Unmatch {name}?', 'Match mit {name} auflösen?'], unmatch_text: ['The chat disappears for both of you.', 'Der Chat verschwindet bei euch beiden.'], unmatched: ['You are no longer matched with {name}.', 'Du hast kein Match mehr mit {name}.'],
    block_title: ['Block {name}?', '{name} blockieren?'], block_text: ['You won\'t see each other any more. {name} isn\'t told.', 'Ihr seht euch nicht mehr. {name} erfährt davon nichts.'], blocked: ['{name} is blocked.', '{name} ist blockiert.'],
    report_title: ['What\'s wrong with {name}?', 'Was stimmt mit {name} nicht?'], report_text: ['We\'ll block {name} for you as well. {name} isn\'t told.', 'Wir blockieren {name} gleich mit. {name} erfährt davon nichts.'],
    r_underage: ['Under 18', 'Unter 18'], r_fake: ['Not a real person', 'Keine echte Person'], r_rude: ['Insults or threats', 'Beleidigt oder droht'], r_nude: ['Unwanted sexual content', 'Ungewollte sexuelle Inhalte'],
    r_money: ['Asks for money', 'Will Geld'], r_other: ['Something else', 'Etwas anderes'],
    report_send: ['Report and block', 'Melden und blockieren'], reported: ['Reported. {name} is blocked.', 'Gemeldet. {name} ist blockiert.'],

    /* rooms */
    rooms_title: ['Rooms', 'Räume'], rooms_text: ['Walk in and write along.', 'Geh rein und schreib mit.'], here: ['{n} here', '{n} da'],
    rooms_sample: ['The people and chats in this preview are made up.', 'Die Leute und Gespräche in dieser Vorschau sind erfunden.'],
    leave: ['Leave the room', 'Raum verlassen'],
    room_hint: ['Drag yourself to someone to get to know them.', 'Zieh dich zu jemandem hin, um euch kennenzulernen.'],
    room_write: ['Write to the room', 'Schreib in den Raum'], you: ['You', 'Du'],
    re_ha: ['Ha!', 'Ha!'], re_same: ['Same', 'Ich auch'], re_juhu: ['Juhu', 'Juhu'],
    already_sent: ['Match sent', 'Match gesendet'], open_chat: ['Open chat', 'Chat öffnen'], sent_to: ['Match sent to {name}', 'Match an {name} gesendet'],

    /* pro */
    pro_title: ['As many as you like', 'So viele du willst'],
    pro_line: ['{price} € for {days} days', '{price} € für {days} Tage'], pro_ends: ['It ends by itself. There is no subscription to cancel.', 'Es endet von selbst. Es gibt kein Abo, das du kündigen musst.'],
    pro_1: ['Send matches without a daily limit', 'Matches senden ohne Tageslimit'], pro_2: ['See who already likes you', 'Sehen, wer dich schon mag'],
    pro_3: ['Bring back the last person', 'Die letzte Person zurückholen'], pro_4: ['Be shown first for one hour a week', 'Eine Stunde pro Woche als Erstes gezeigt werden'],
    pro_try: ['Try Pro in this preview', 'Pro in der Vorschau testen'], pro_note: ['Payment isn\'t connected yet. Nothing is charged.', 'Die Bezahlung ist noch nicht angeschlossen. Es wird nichts abgebucht.'],
    pro_free: ['Always free: {n} matches a day, all chats and all rooms.', 'Immer kostenlos: {n} Matches am Tag, alle Chats und alle Räume.'],
    pro_on: ['You have Pro', 'Du hast Pro'], pro_until: ['Until {date}', 'Bis {date}'], pro_more: ['Add {days} more days', 'Noch {days} Tage dazu'], pro_started: ['Pro is on until {date}', 'Pro läuft bis {date}'],

    /* me */
    me_edit: ['Edit profile', 'Profil bearbeiten'], me_plan: ['Your plan', 'Dein Tarif'], plan_free: ['Free, {n} matches left today', 'Kostenlos, noch {n} Matches heute'], plan_free_1: ['Free, 1 match left today', 'Kostenlos, noch 1 Match heute'],
    me_get: ['Get Pro', 'Pro holen'], plan_pro: ['Pro until {date}', 'Pro bis {date}'], me_guest: ['You\'re looking around as Sam.', 'Du schaust dich als Sam um.'], me_guest_go: ['Create your own profile', 'Eigenes Profil anlegen'],
    boost: ['Be shown first', 'Als Erstes gezeigt werden'], boost_text: ['One hour a week, part of Pro', 'Eine Stunde pro Woche, gehört zu Pro'], boost_start: ['Start the hour', 'Stunde starten'],
    boost_on: ['You\'re shown first for {time} more', 'Noch {time} wirst du als Erstes gezeigt'], boost_wait: ['Available again on {date}', 'Wieder verfügbar am {date}'], boost_started: ['You\'re shown first for the next hour', 'In der nächsten Stunde wirst du als Erstes gezeigt'],
    boost_ready: ['You can use this week\'s hour now', 'Deine Stunde für diese Woche ist bereit'],
    safety: ['Stay safe', 'Pass auf dich auf'], language: ['Language', 'Sprache'], blocked_list: ['Blocked people', 'Blockierte Leute'], blocked_none: ['You haven\'t blocked anyone.', 'Du hast niemanden blockiert.'], unblock: ['Unblock', 'Freigeben'],
    tools: ['Preview tools', 'Werkzeuge für die Vorschau'], tools_text: ['Only here so you can try everything. They won\'t be in the real app.', 'Nur zum Ausprobieren. In der echten App gibt es sie nicht.'],
    tool_refill: ['Refill today\'s {n} matches', 'Die {n} Matches für heute auffüllen'], tool_refilled: ['You have {n} matches again', 'Du hast wieder {n} Matches'],
    tool_pro_on: ['Switch Pro on', 'Pro einschalten'], tool_pro_off: ['Switch Pro off', 'Pro ausschalten'], tool_pro_is_off: ['Pro is off', 'Pro ist aus'],
    tool_reset: ['Start over', 'Ganz von vorn anfangen'], tool_reset_title: ['Start over?', 'Ganz von vorn?'], tool_reset_text: ['Your profile, matches and chats in this preview are deleted.', 'Dein Profil, deine Matches und Chats in dieser Vorschau werden gelöscht.'],

    /* edit */
    photos: ['Your photos', 'Deine Fotos'], photo_add: ['Add photo', 'Foto hinzufügen'], photo_remove: ['Remove photo {n}', 'Foto {n} entfernen'],
    job: ['What you do', 'Was du machst'], job_hint: ['Nurse, student, still deciding', 'Pflege, Studium, noch unentschieden'],
    bio: ['About you', 'Über dich'], bio_hint: ['Something only you would write', 'Etwas, das nur du schreiben würdest'], bio_left: ['{n} characters left', 'Noch {n} Zeichen'],
    your_colour: ['Your colour', 'Deine Farbe'], your_likes: ['What you like', 'Was du magst'], saved: ['Your profile is saved', 'Dein Profil ist gespeichert'], tags_min: ['Please keep at least {n} interests.', 'Bitte behalte mindestens {n} Interessen.'],

    /* safety */
    s1: ['Meet where other people are', 'Trefft euch, wo andere Leute sind'], s1_text: ['A café, a park in daylight, a museum. Not at home the first time.', 'Ein Café, ein Park bei Tag, ein Museum. Beim ersten Mal nicht zu Hause.'],
    s2: ['Tell a friend', 'Sag jemandem Bescheid'], s2_text: ['Who you\'re meeting, where, and when you\'ll be back.', 'Wen du triffst, wo, und wann du zurück bist.'],
    s3: ['Never send money', 'Schick nie Geld'], s3_text: ['Not for a ticket, not for an emergency, not for an investment. Report anyone who asks.', 'Nicht für ein Ticket, nicht für einen Notfall, nicht für eine Geldanlage. Melde alle, die danach fragen.'],
    s4: ['Keep private things private', 'Behalte Privates für dich'], s4_text: ['Your address, your workplace and your photos can wait until you trust someone.', 'Adresse, Arbeitsplatz und private Fotos können warten, bis du jemandem vertraust.'],
    s5: ['You can always leave', 'Du kannst immer gehen'], s5_text: ['You don\'t owe anyone a reason. In an emergency call 112, or the police on 110.', 'Du schuldest niemandem eine Begründung. Im Notfall: 112 oder die Polizei unter 110.']
  };

  /* 'straight' quotes become real ones: \u2019, \u201cthis\u201d in English and \u201ethis\u201c in German */
  function fine(text, lang) {
    var open = lang === 'de' ? '\u201e' : '\u201c', shut = lang === 'de' ? '\u201c' : '\u201d';
    return text.replace(/(^|[\s(])"/g, '$1' + open).replace(/"/g, shut).replace(/'/g, '\u2019');
  }
  var out = { en: {}, de: {}, fine: fine };
  Object.keys(all).forEach(function (k) { out.en[k] = fine(all[k][0], 'en'); out.de[k] = fine(all[k][1], 'de'); });
  return out;
});
