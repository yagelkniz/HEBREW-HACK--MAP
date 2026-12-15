/* HEBREW HACK v69: EN/ES i18n (incl. Add to Home Screen). v68: on all main screens (home, lesson, word keys, games).
   Default English. Choice is saved in localStorage ("hh-lang").
   Latin-letter Hebrew (kh, ts) and all Hebrew audio stay unchanged.
   Covers Level 1 word keys, lesson titles, part labels, common buttons + SNAP / PASSPORT CHECK. */
(function(){
  "use strict";
  var KEY = "hh-lang";
  var lang = "en";
  try{ var v = localStorage.getItem(KEY); if (v === "es" || v === "en") lang = v; }catch(e){}
  var listeners = [];

  var STR = {
    en: {
      lang_group: "Language",
      start: "Start",
      go: "Go",
      next: "Next",
      done: "Done",
      first_try: "right on the first try",
      play_again: "Play again",
      play_word: "Play the word again",
      hear_x: "Hear {name}",
      flag_of: "{country} flag",
      from_short: "from {country}",
      talking_to: "talking to: ",
      kind_m: "a man",
      kind_f: "a woman",
      kind_mix: "a mixed group",
      kind_ff: "a group of women",
      key_legend: "Color key",
      key_to_man: "to a man",
      key_to_woman: "to a woman",
      key_everyone: "same for everyone · m/f",
      key_to_man_aria: "Said to a man",
      key_to_woman_aria: "Said to a woman",
      key_everyone_aria: "Same for everyone, m/f",
      "pro.hu": "he",
      "pro.hi": "she",
      "pro.hem": "they (men or mixed)",
      "pro.hen": "they (women)",
      "pro.ata": "you (to a man)",
      "pro.at": "you (to a woman)",
      "pro.atem": "you (to a group, men or mixed)",
      "pro.aten": "you (to a group of women)",
      "pro.ani": "I",
      "pro.anakhnu": "we",
      "from.ani": "I am from {country}",
      "from.hu": "He is from {country}",
      "from.hi": "She is from {country}",
      "from.anakhnu": "We are from {country}",
      "from.hem": "They are from {country}",
      "from.hen": "They (women) are from {country}",
      "country.israel": "Israel",
      "country.meksiko": "Mexico",
      "country.kanada": "Canada",
      "country.artsot": "the USA",
      "country.tsarfat": "France",
      "country.angliya": "England",
      "country.sfarad": "Spain",
      "country.italya": "Italy",
      "country.brazil": "Brazil",
      "country.argentina": "Argentina",
      "country.rusya": "Russia",
      "snap.p1": "Part 1: talking ABOUT someone",
      "snap.p1s": "Hu, hi, hem, hen. Hear the word, tap who it is.",
      "snap.p2": "Part 2: talking TO someone 💬",
      "snap.p2s": "Ata, at, atem, aten. The people look at you: you are talking to them.",
      "snap.p3": "Part 3: mixed",
      "snap.p3s": "ABOUT or TO? Read the question, then tap.",
      "snap.about_q": "Who are we talking ABOUT?",
      "snap.to_q": "Who am I talking TO?",
      "snap.ask": "Who is it? Listen and tap 👆",
      "snap.sub": "Who is it? Talking about, or talking to",
      "snap.how": "Hear a word and tap the right picture.",
      "snap.how1": "Tap ▶ and listen to the word.",
      "snap.how2": "Read the question: talking ABOUT someone, or talking TO someone 💬?",
      "snap.how3": "Tap the right picture.",
      "snap.rank1": "Pronoun pro",
      "snap.rank2": "Good ear",
      "snap.rank3": "Keep listening",
      "pass.key": "Flags and countries",
      "pass.keys": "Tap ▶ to hear each country.",
      "pass.go": "I know them, start",
      "pass.p1": "Part 1: which flag?",
      "pass.p1s": "Hear the country, tap its flag.",
      "pass.quiz_q": "Which flag?",
      "pass.show": "Show text",
      "pass.p2": "Part 2: where are they from?",
      "pass.p2s": "The badge says who. Listen, then tap the English sentence.",
      "pass.sub": "Flags and where people are from",
      "pass.how": "Meet the flags, then hear a country and tap its flag.",
      "pass.how1": "First, meet the flags: tap ▶ to hear each country.",
      "pass.how2": "Hear a country, tap its flag.",
      "pass.how3": "The badge says who. Listen to the sentence and tap the English sentence.",
      "pass.rank1": "Passport pro",
      "pass.rank2": "Good eye",
      "pass.rank3": "Keep exploring",
      "pass.note": "Quick note: mi- or me-? 'From' in Hebrew is mi-, attached to the place: mi-Mexico, mi-Israel. Before a, e, h, kh or r it often becomes me-: me-Amerika, me-Anglia, me-Rusya. Israelis mix these up all the time in everyday speech, so don't worry about it. Everyone will understand you either way.",
      latin_letters: "Latin letters",
      latin_on: "Latin letters: on. Tap to hide",
      latin_off: "Latin letters: off. Tap to show",
      latin_title: "Show Latin letters",
      menu: "Menu",
      menu_map: "Menu: the lessons map",
      menu_back: "Menu: back to the map",
      back_lesson: "‹ Lesson",
      back_lesson_aria: "Back to the lesson parts",
      back: "‹ Back",
      back_prev: "Back to the previous part",
      continue: "Continue",
      start_lesson: "Start the lesson",
      continue_left: "Continue where you left off",
      play_whole: "Play the whole lesson again",
      next_part: "Next: {name}",
      home_sub: "Short lessons, out loud. Tap the glowing lesson.",
      level_n: "LEVEL {n}",
      done_of: "{a} / {b} done",
      play_again_btn: "PLAY AGAIN",
      continue_btn: "CONTINUE",
      start_btn: "START",
      coming_soon: "Coming soon",
      full_course: "Full course",
      new_tag: "New",
      done_times: "Done · {n}×",
      next_level: "Next: Level {n} · {title}",
      course_end: "That's the whole course. Kol hakavod!",
      coming_toast: "{title}: coming soon",
      locked_aria: ", locked: in the full course",
      soon_aria: ", coming soon",
      part_done: "Done · tap to open again",
      part_next: "Up next",
      part_tap: "Tap to open",
      trains: "Trains: {s}",
      confirm_title: "Did you finish this part?",
      confirm_yes: "Yes, continue",
      confirm_no: "Not yet",
      pron_table: "Pronoun table",
      pron_aria: "Open the pronoun table",
      close: "Close",
      watch_full: "Watch full screen",
      show_he: "Show in Hebrew",
      hide_he: "Hide Hebrew",
      back_path: "Back to the path",
      start_learning: "Start learning",
      xp_earned: "XP EARNED",
      sentences_said: "sentences said",
      time_lbl: "time",
      day_streak: "day streak",
      kol_hakavod: "Kol hakavod!",
      step_complete: "{n} COMPLETE",
      welcome: "Welcome!",
      onb_sub: "Two quick things and you're in.",
      your_name: "Your name",
      name_ph: "What should we call you?",
      i_speak_as: "I speak as",
      how_learn: "How I want to learn",
      just_speak: "Just speak",
      just_speak_s: "Sound only, no Hebrew letters",
      speak_read: "Speak + read",
      speak_read_s: "Shows the Hebrew letters",
      show_en_letters: "Show English letters",
      show_en_letters_s: "The pronunciation in English letters under the Hebrew",
      onb_note: "Hebrew verbs change with the speaker, so every sentence you say will match you.",
      food_title: "Food and drinks",
      have_title: "Have / don't have",
      qw_title: "Question words",
      tap_hear: "Tap ▶ to hear the word.",
      word_list: "Word list",
      back_game: "Back to the game",
      sec_watch: "Watch",
      sec_learn: "Learn",
      sec_play: "Play",
      sec_practice: "Practice",
      sec_speak: "Speak",
      verb_want: "want",
      verb_can: "can",
      verb_need: "need",
      verb_love: "love",
      install_title: "Add HEBREW HACK to your home screen",
      install_pitch: "One tap from your home screen, like an app. It opens full screen.",
      install_btn: "Install",
      install_later: "Not now",
      install_close: "Close",
      install_settings: "Add to home screen",
      install_settings_s: "Open it in one tap, like an app.",
      install_ios_1: "Tap the Share button",
      install_ios_1s: "The square with the arrow, at the bottom of Safari.",
      install_ios_2: "Tap Add to Home Screen",
      install_ios_2s: "Scroll the list if you don't see it yet.",
      install_ios_3: "Tap Add",
      install_ios_3s: "The HEBREW HACK icon will sit on your home screen.",
      install_ios_safari: "Open this page in Safari first",
      install_ios_safari_s: "Then come back here and we'll show you how to add it.",
      install_android_s: "Tap Install, then confirm. The icon lands on your home screen.",
      install_android_1: "Tap the Chrome menu",
      install_android_1s: "The three dots, at the top right.",
      install_android_2: "Tap Install app or Add to Home screen",
      install_android_2s: "Confirm, and the icon lands on your home screen.",
      install_desktop: "This works best on your phone. On Chrome, you can also use the install icon in the address bar.",
      install_already: "It's already on your home screen.",
      v70_start_title: "Where are you starting?",
      v70_start_sub: "No wrong answer. We'll set up your map.",
      v70_zero: "Starting from zero",
      v70_zero_s: "Never studied Hebrew? Begin with Lesson 1.",
      v70_some: "I know some Hebrew",
      v70_some_s: "A few words or phrases? Let's see where to start.",
      v70_some_title: "Nice, you have a head start",
      v70_some_sub: "Pick one. You can change it any time in Settings.",
      v70_check_btn: "Quick check (5 questions)",
      v70_check_s: "About a minute. We suggest where to start.",
      v70_map_btn: "Show me the map",
      v70_map_s: "Every lesson is open. Jump in anywhere.",
      v70_back: "Back",
      v70_q_of: "Question {n} of {total}",
      v70_q1: "A woman says: “I want coffee.” Which one?",
      v70_q2: "How do you say “to eat”?",
      v70_q3: "How do you say “I have coffee”?",
      v70_q4: "Which word means “where”?",
      v70_q5: "How do you say “a good girl”?",
      v70_res_title: "Start at Lesson {n}",
      v70_res_sub: "{title}. You got {score} of 5. The lessons before it stay open if you want a refresher.",
      v70_res_all: "You got all 5! Start at Lesson {n}: {title}. The lessons before it stay open if you want a refresher.",
      v70_res_go: "Go to Lesson {n}",
      v70_res_map: "Show me the map",
      v70_tag_start: "Your start",
      v70_bub_here: "START HERE",
      v70_bub_start: "START",
      v70_bub_cont: "CONTINUE",
      v70_rev_title: "3-minute review",
      v70_rev_sub_miss: "Starts with what you missed",
      v70_rev_sub_recent: "A mix from your latest lesson",
      v70_rev_btn: "Start",
      v70_rev_theme: "A quick mix of words and phrases to keep them fresh.",
      v70_rev_rounds: "{n} rounds, mixed formats. Every round ends with Say It.",
      v70_rev_round: "Review · {i} of {n}",
      v70_rev_done: "Done",
      sbd_name: "SABABA DAY",
      sbd_label: "Hear it, say it",
      sbd_how: "Listen to Noa and Yonatan, pick what you say, then say it out loud. The words show up after you answer.",
      sbd_theme: "Noa and Yonatan talk to you through one day. Listen first: the line stays hidden until you answer.",
      sbd_skill: "Pick the right line for the moment, then say it.",
      sbd_c1: "Listen. The line stays hidden until you answer.",
      sbd_c2: "Some words do two jobs. Check the moment, not only the word.",
      sbd_c3: "Say it out loud when you see the mic.",
      sbd_meta: "4 stages · 16 steps · the clock runs only in the last stage",
      sbd_s1: "Listen and reply",
      sbd_s2: "One word, two jobs",
      sbd_s3: "Whose voice?",
      sbd_s4: "The pass-by",
      sbd_i2: "Same word, two jobs. Look at what is happening before you pick.",
      sbd_i3: "You will not see who is talking. Listen to the voice, then answer it.",
      sbd_i4: "A real pass-by: the clock runs, so answer fast.",
      sbd_start: "Start the day",
      sbd_go: "Go",
      sbd_next: "Next",
      sbd_cont: "Continue",
      sbd_listen: "Listen",
      sbd_replay: "Hear again",
      sbd_show: "Show the words",
      sbd_q_hear: "What do you say back?",
      sbd_q_scene: "What do you say?",
      sbd_q_voice: "Listen to the voice. What do you say back?",
      sbd_mystery: "Someone is talking. Who is it?",
      sbd_ok1: "Right on the first try",
      sbd_ok2: "Right",
      sbd_late: "Time is up. Here is the answer.",
      sbd_two: "Same word, two jobs",
      sbd_say: "Say it",
      sbd_listening: "Listening…",
      sbd_again: "Try again",
      sbd_skip: "Skip",
      sbd_counted: "Counted",
      sbd_self_first: "Speech check is not available here. Record yourself, then check yourself against the model.",
      sbd_isaid: "I said it",
      sbd_heard: "Heard it",
      sbd_miss: "Not quite caught. Hear the model, then try again.",
      sbd_nomic: "No microphone here. Say it out loud, then tap I said it.",
      sbd_blocked: "The microphone is blocked here. Say it out loud, then tap I said it.",
      sbd_allow: "Allow the microphone…",
      sbd_rec: "Record",
      sbd_stop: "Stop",
      sbd_rec_again: "Record again",
      sbd_mine: "My voice",
      sbd_model: "Model",
      sbd_close: "Close to the model",
      sbd_self: "Play your voice, then the model. Check yourself.",
      sbd_rank1: "Sababa!",
      sbd_rank2: "Be-seder",
      sbd_rank3: "One more pass-by",
      sbd_what: "right on the first try",
      sbd_done_title: "SABABA DAY!",
      sbd2_theme: "Noa and Yonatan talk to you through one day. You do not pick. You say your reply out loud, then hear the model.",
      sbd2_skill: "Say the right line for the moment.",
      sbd2_c1: "Listen. The line stays hidden.",
      sbd2_c2: "Say your reply out loud. There are no options.",
      sbd2_c3: "Then hear the model and compare.",
      sbd2_i2: "Same word, two jobs. Look at what is happening, then say it.",
      sbd2_i3: "You will not see who is talking. Listen to the voice, then say your reply.",
      sbd2_i4: "A real pass-by: say it fast. The clock runs.",
      sbd2_q_hear: "Say your reply.",
      sbd2_q_scene: "Say it out loud.",
      sbd2_q_voice: "Listen to the voice. Say your reply.",
      sbd2_ok1: "Said it on the first try",
      sbd2_ok2: "Said it",
      sbd2_what: "said on the first try",
      sbd2_hint: "Hint",
      sbd2_reveal: "Show me",
      sbd2_miss: "Not quite caught. Try again, or tap Hint.",
      sbd2_self: "Play your voice, then the model. Sound close?",
      sbd2_model_is: "Model",
      sbd86_now: "Now say it",   /* v86: optional say step after the choice */
      sbd86_opt: "Optional. Say it out loud, then tap Next.",
      sbd86_play: "Play your voice, then the model. Compare.",
      sbd86_blocked: "The microphone is blocked here. Say it out loud, then tap Next.",
      sbd86_nomic: "No microphone here. Say it out loud, then tap Next.",
      sc_please: "{who} is holding something you want. Ask politely.",
      sc_excuse: "You need to get past {who} in a doorway.",
      sc_bump: "You bump into {who}.",
      sc_hand: "You hand {who} something.",
      sc_great: "{who} shares a plan for the weekend. It sounds great to you.",
      sc_ask: "You meet {who}. Ask how things are.",
      sc_leave: "You are leaving. {who} waves.",
      h_boker: "Time: it is morning = boker tov back.",
      h_welcome: "Reply: {who} said thanks = bevakasha, not toda.",
      h_sorry: "Reply: {who} said sorry = ein ba'aya (no problem).",
      h_hand: "Reply: {who} handed it to you = toda raba, not bevakasha.",
      h_please: "Ask: efshar (can I) + bevakasha (please).",
      h_excuse: "Moment: you need {who} to notice you = slikha (excuse me).",
      h_bump: "Moment: you bumped into {who} = slikha (sorry).",
      h_handover: "Moment: you are handing it over = hine.",
      h_great: "Mood: it sounds great = sababa, not slikha.",
      h_leave: "Moment: you are leaving = lehitraot.",
      h_voice_m: "Voice: a man is talking = ve-ata.",
      h_voice_f: "Voice: a woman is talking = ve-at.",
      h_ask: "Task: you start the chat = ma nishma?",
      g_boker: "Good morning!",
      g_toda: "Thanks!",
      g_todaraba: "Thanks a lot!",
      g_slikha: "Sorry! / Excuse me!",
      g_hine: "Here you go.",
      g_nishma: "What's up? How are you?",
      m_boker: "Good morning!",
      m_bevakasha_welcome: "You're welcome.",
      m_bevakasha_please: "Can I (have it), please?",
      m_slikha_sorry: "Sorry!",
      m_slikha_excuse: "Excuse me!",
      m_einbaaya: "No problem.",
      m_todaraba: "Thanks a lot!",
      m_hine: "Here you go.",
      m_sababa: "Cool, great!",
      m_lehitraot: "See you!",
      m_nishma: "What's up? How are you?",
      m_bs_ata: "Fine, and you? (to a man)",
      m_bs_at: "Fine, and you? (to a woman)",
      v70_rev_first: "right on the first try",
      v70_rev_streak: "Best streak: {n} in a row",
      v70_rev_said: "{n} said out loud",
      v70_rev_said0: "Next time, say each one out loud too.",
      v70_rev_rank1: "Sharp memory",
      v70_rev_rank2: "Getting there",
      v70_rev_rank3: "Good practice, come back soon",
      v70_rev_back: "Back to the map",
      v70_save_title: "Save your progress",
      v70_save_pitch: "First lesson done! Your progress lives on this device. Save a link to keep it safe or move to a new phone.",
      v70_save_pitch_set: "Your progress lives on this device. Save a link to keep it safe or move to a new phone.",
      v70_save_copy: "Copy link",
      v70_save_copied: "Link copied",
      v70_save_wa: "Send to myself on WhatsApp",
      v70_save_mail: "Send to myself by email",
      v70_save_note: "The link carries your progress itself. We don't receive or store anything.",
      v70_save_later: "Not now",
      v70_save_close: "Close",
      v70_save_show: "Show my code",
      v70_save_hide: "Hide my code",
      v70_save_code_hint: "You can paste it under Settings, Save / restore progress.",
      v70_share_msg: "My HEBREW HACK progress. Open this link to pick up where I left off:",
      v70_mail_subject: "My HEBREW HACK progress",
      v70_rs_head: "Restore from a link or code",
      v70_rs_label: "Paste your link or code",
      v70_rs_btn: "Restore",
      v70_rs_title: "Restore your progress?",
      v70_rs_body: "This link holds your progress: lessons done {lessons}, {xp} XP. It will replace the progress on this device.",
      v70_rs_now: "Now on this device: lessons done {lessons}, {xp} XP.",
      v70_rs_yes: "Restore",
      v70_rs_no: "Cancel",
      v70_rs_bad: "That link or code doesn't look right. Copy it again and try once more.",
      v70_rs_ok: "Progress restored",
      v70_set_start: "Where I'm starting",
      v70_set_start_zero: "Starting from zero",
      v70_set_start_some: "I know some Hebrew",
      v70_set_start_none: "Not set yet. Tap to choose.",
      v70_set_save: "Save / restore progress",
      v70_set_save_s: "Keep a link, or restore one."
    },
    es: {
      lang_group: "Idioma",
      start: "Empezar",
      go: "Sigue",
      next: "Siguiente",
      done: "Listo",
      first_try: "correctas a la primera",
      play_again: "Escuchar de nuevo",
      play_word: "Escuchar la palabra de nuevo",
      hear_x: "Escuchar {name}",
      flag_of: "bandera de {country}",
      from_short: "de {country}",
      talking_to: "hablándole a: ",
      kind_m: "un hombre",
      kind_f: "una mujer",
      kind_mix: "un grupo mixto",
      kind_ff: "un grupo de mujeres",
      key_legend: "Clave de colores",
      key_to_man: "a un hombre",
      key_to_woman: "a una mujer",
      key_everyone: "igual para todos · m/f",
      key_to_man_aria: "Se dice a un hombre",
      key_to_woman_aria: "Se dice a una mujer",
      key_everyone_aria: "Igual para todos, m/f",
      "pro.hu": "él",
      "pro.hi": "ella",
      "pro.hem": "ellos (hombres o mixto)",
      "pro.hen": "ellas",
      "pro.ata": "tú (a un hombre)",
      "pro.at": "tú (a una mujer)",
      "pro.atem": "ustedes (hombres o mixto)",
      "pro.aten": "ustedes (mujeres)",
      "pro.ani": "yo",
      "pro.anakhnu": "nosotros",
      "from.ani": "Yo soy de {country}",
      "from.hu": "Él es de {country}",
      "from.hi": "Ella es de {country}",
      "from.anakhnu": "Nosotros somos de {country}",
      "from.hem": "Ellos son de {country}",
      "from.hen": "Ellas son de {country}",
      "country.israel": "Israel",
      "country.meksiko": "México",
      "country.kanada": "Canadá",
      "country.artsot": "Estados Unidos",
      "country.tsarfat": "Francia",
      "country.angliya": "Inglaterra",
      "country.sfarad": "España",
      "country.italya": "Italia",
      "country.brazil": "Brasil",
      "country.argentina": "Argentina",
      "country.rusya": "Rusia",
      "snap.p1": "Parte 1: hablamos DE alguien",
      "snap.p1s": "Hu, hi, hem, hen. Escucha la palabra y toca de quién se trata.",
      "snap.p2": "Parte 2: le hablas A alguien 💬",
      "snap.p2s": "Ata, at, atem, aten. Las personas te miran: tú les estás hablando.",
      "snap.p3": "Parte 3: mezclado",
      "snap.p3s": "¿DE alguien o A alguien? Lee la pregunta y toca.",
      "snap.about_q": "¿De quién estamos hablando?",
      "snap.to_q": "¿A quién le hablo?",
      "snap.ask": "¿Quién es? Escucha y toca 👆",
      "snap.sub": "¿Quién es? ¿Hablamos de alguien o le hablamos a alguien?",
      "snap.how": "Escucha una palabra y toca la imagen correcta.",
      "snap.how1": "Toca ▶ y escucha la palabra.",
      "snap.how2": "Lee la pregunta: ¿hablamos DE alguien o le hablamos A alguien 💬?",
      "snap.how3": "Toca la imagen correcta.",
      "snap.rank1": "As de los pronombres",
      "snap.rank2": "Buen oído",
      "snap.rank3": "Sigue escuchando",
      "pass.key": "Banderas y países",
      "pass.keys": "Toca ▶ para escuchar cada país.",
      "pass.go": "Ya los conozco, empezar",
      "pass.p1": "Parte 1: ¿cuál es la bandera?",
      "pass.p1s": "Escucha el país y toca su bandera.",
      "pass.quiz_q": "¿Cuál es la bandera?",
      "pass.show": "Ver texto",
      "pass.p2": "Parte 2: ¿de dónde son?",
      "pass.p2s": "La etiqueta dice quién. Escucha y toca la frase en español.",
      "pass.sub": "Banderas y de dónde es cada persona",
      "pass.how": "Conoce las banderas, luego escucha un país y toca su bandera.",
      "pass.how1": "Primero, conoce las banderas: toca ▶ para escuchar cada país.",
      "pass.how2": "Escucha un país y toca su bandera.",
      "pass.how3": "La etiqueta dice quién. Escucha la frase y toca la frase en español.",
      "pass.rank1": "As del pasaporte",
      "pass.rank2": "Buen ojo",
      "pass.rank3": "Sigue explorando",
      "pass.note": "Nota rápida: ¿mi- o me-? «De» en hebreo es mi-, pegado al lugar: mi-Mexico, mi-Israel. Antes de a, e, h, kh o r suele volverse me-: me-Amerika, me-Anglia, me-Rusya. Los israelíes los mezclan todo el tiempo al hablar, así que no te preocupes. Te van a entender de las dos formas.",
      kh_note: "Nota: escribimos el hebreo con letras latinas. La «kh» suena como la j en español (como en «jamón»), y la «ts» como en «tsunami».",
      kh_note_ok: "Listo",
      latin_letters: "Letras latinas",
      latin_on: "Letras latinas: sí. Toca para ocultar",
      latin_off: "Letras latinas: no. Toca para mostrar",
      latin_title: "Mostrar letras latinas",
      menu: "Menú",
      menu_map: "Menú: el mapa de lecciones",
      menu_back: "Menú: volver al mapa",
      back_lesson: "‹ Lección",
      back_lesson_aria: "Volver a las partes de la lección",
      back: "‹ Atrás",
      back_prev: "Volver a la parte anterior",
      continue: "Seguir",
      start_lesson: "Empezar la lección",
      continue_left: "Seguir donde lo dejaste",
      play_whole: "Volver a hacer toda la lección",
      next_part: "Siguiente: {name}",
      home_sub: "Lecciones cortas, en voz alta. Toca la lección que brilla.",
      level_n: "NIVEL {n}",
      done_of: "{a} / {b} hechas",
      play_again_btn: "OTRA VEZ",
      continue_btn: "SEGUIR",
      start_btn: "EMPEZAR",
      coming_soon: "Muy pronto",
      full_course: "Curso completo",
      new_tag: "Nuevo",
      done_times: "Listo · {n}×",
      next_level: "Siguiente: Nivel {n} · {title}",
      course_end: "Ese es todo el curso. Kol hakavod!",
      coming_toast: "{title}: muy pronto",
      locked_aria: ", bloqueada: en el curso completo",
      soon_aria: ", muy pronto",
      part_done: "Listo · toca para abrir de nuevo",
      part_next: "Sigue",
      part_tap: "Toca para abrir",
      trains: "Practica: {s}",
      confirm_title: "¿Terminaste esta parte?",
      confirm_yes: "Sí, seguir",
      confirm_no: "Todavía no",
      pron_table: "Tabla de pronombres",
      pron_aria: "Abrir la tabla de pronombres",
      close: "Cerrar",
      watch_full: "Ver en pantalla completa",
      show_he: "Ver en hebreo",
      hide_he: "Ocultar hebreo",
      back_path: "Volver al recorrido",
      start_learning: "Empezar a aprender",
      xp_earned: "XP GANADOS",
      sentences_said: "frases dichas",
      time_lbl: "tiempo",
      day_streak: "días seguidos",
      kol_hakavod: "Kol hakavod!",
      step_complete: "{n} COMPLETA",
      welcome: "¡Bienvenido!",
      onb_sub: "Dos cosas rápidas y ya entras.",
      your_name: "Tu nombre",
      name_ph: "¿Cómo te llamamos?",
      i_speak_as: "Hablo como",
      how_learn: "Cómo quiero aprender",
      just_speak: "Solo hablar",
      just_speak_s: "Solo sonido, sin letras hebreas",
      speak_read: "Hablar + leer",
      speak_read_s: "Muestra las letras hebreas",
      show_en_letters: "Mostrar letras en inglés",
      show_en_letters_s: "La pronunciación en letras inglesas bajo el hebreo",
      onb_note: "Los verbos en hebreo cambian con quien habla, así que cada frase que digas va a coincidir contigo.",
      food_title: "Comidas y bebidas",
      have_title: "Tengo / no tengo",
      qw_title: "Palabras interrogativas",
      tap_hear: "Toca ▶ para escuchar la palabra.",
      word_list: "Lista de palabras",
      back_game: "Volver al juego",
      sec_watch: "Mira",
      sec_learn: "Aprende",
      sec_play: "Juega",
      sec_practice: "Practica",
      sec_speak: "Habla",
      verb_want: "querer",
      verb_can: "poder",
      verb_need: "necesitar",
      verb_love: "amar",
      install_title: "Agrega HEBREW HACK a tu pantalla de inicio",
      install_pitch: "Un toque desde tu pantalla de inicio, como una app. Se abre en pantalla completa.",
      install_btn: "Instalar",
      install_later: "Ahora no",
      install_close: "Cerrar",
      install_settings: "Agregar a la pantalla de inicio",
      install_settings_s: "Ábrela de un toque, como una app.",
      install_ios_1: "Toca el botón Compartir",
      install_ios_1s: "El cuadrado con la flecha, abajo en Safari.",
      install_ios_2: "Toca Agregar a pantalla de inicio",
      install_ios_2s: "Desliza la lista si no lo ves todavía.",
      install_ios_3: "Toca Agregar",
      install_ios_3s: "El ícono de HEBREW HACK va a quedar en tu pantalla de inicio.",
      install_ios_safari: "Abre esta página en Safari primero",
      install_ios_safari_s: "Después vuelve aquí y te mostramos cómo agregarla.",
      install_android_s: "Toca Instalar y confirma. El ícono queda en tu pantalla de inicio.",
      install_android_1: "Toca el menú de Chrome",
      install_android_1s: "Los tres puntos, arriba a la derecha.",
      install_android_2: "Toca Instalar app o Agregar a pantalla de inicio",
      install_android_2s: "Confirma, y el ícono queda en tu pantalla de inicio.",
      install_desktop: "Esto funciona mejor en el teléfono. En Chrome también puedes usar el ícono de instalar en la barra de direcciones.",
      install_already: "Ya está en tu pantalla de inicio.",
      v70_start_title: "¿Desde dónde empiezas?",
      v70_start_sub: "No hay respuesta incorrecta. Preparamos tu mapa.",
      v70_zero: "Empiezo desde cero",
      v70_zero_s: "¿Nunca estudiaste hebreo? Empieza con la Lección 1.",
      v70_some: "Ya sé algo de hebreo",
      v70_some_s: "¿Algunas palabras o frases? Veamos dónde empezar.",
      v70_some_title: "Genial, ya llevas ventaja",
      v70_some_sub: "Elige una opción. Puedes cambiarla cuando quieras en Ajustes.",
      v70_check_btn: "Prueba rápida (5 preguntas)",
      v70_check_s: "Dura un minuto. Te sugerimos dónde empezar.",
      v70_map_btn: "Muéstrame el mapa",
      v70_map_s: "Todas las lecciones están abiertas. Entra por donde quieras.",
      v70_back: "Atrás",
      v70_q_of: "Pregunta {n} de {total}",
      v70_q1: "Una mujer dice: «Quiero café». ¿Cuál es?",
      v70_q2: "¿Cómo se dice «comer»?",
      v70_q3: "¿Cómo se dice «tengo café»?",
      v70_q4: "¿Qué palabra significa «dónde»?",
      v70_q5: "¿Cómo se dice «una niña buena»?",
      v70_res_title: "Empieza en la Lección {n}",
      v70_res_sub: "{title}. Acertaste {score} de 5. Las lecciones anteriores siguen abiertas por si quieres repasar.",
      v70_res_all: "¡Acertaste las 5! Empieza en la Lección {n}: {title}. Las anteriores siguen abiertas por si quieres repasar.",
      v70_res_go: "Ir a la Lección {n}",
      v70_res_map: "Muéstrame el mapa",
      v70_tag_start: "Tu inicio",
      v70_bub_here: "EMPIEZA AQUÍ",
      v70_bub_start: "EMPEZAR",
      v70_bub_cont: "SEGUIR",
      v70_rev_title: "Repaso de 3 minutos",
      v70_rev_sub_miss: "Empieza con lo que fallaste",
      v70_rev_sub_recent: "Una mezcla de tu última lección",
      v70_rev_btn: "Empezar",
      v70_rev_theme: "Una mezcla rápida de palabras y frases para mantenerlas frescas.",
      v70_rev_rounds: "{n} rondas, formatos mezclados. Cada ronda termina con Dilo.",
      v70_rev_round: "Repaso · {i} de {n}",
      v70_rev_done: "Listo",
      sbd_name: "SABABA DAY",
      sbd_label: "Escúchalo, dilo",
      sbd_how: "Escucha a Noa y a Yonatan, elige qué decir y dilo en voz alta. Las palabras aparecen después de responder.",
      sbd_theme: "Noa y Yonatan te hablan durante un día. Escucha primero: la frase queda oculta hasta que respondes.",
      sbd_skill: "Elige la frase justa para el momento y dila.",
      sbd_c1: "Escucha. La frase queda oculta hasta que respondes.",
      sbd_c2: "Algunas palabras hacen dos trabajos. Mira el momento, no solo la palabra.",
      sbd_c3: "Dilo en voz alta cuando veas el micrófono.",
      sbd_meta: "4 etapas · 16 pasos · el reloj corre solo en la última etapa",
      sbd_s1: "Escucha y responde",
      sbd_s2: "Una palabra, dos trabajos",
      sbd_s3: "¿De quién es la voz?",
      sbd_s4: "El encuentro rápido",
      sbd_i2: "La misma palabra, dos trabajos. Mira qué está pasando antes de elegir.",
      sbd_i3: "No verás quién habla. Escucha la voz y responde.",
      sbd_i4: "Un encuentro de verdad: el reloj corre, responde rápido.",
      sbd_start: "Empezar el día",
      sbd_go: "Vamos",
      sbd_next: "Siguiente",
      sbd_cont: "Continuar",
      sbd_listen: "Escucha",
      sbd_replay: "Escuchar otra vez",
      sbd_show: "Mostrar las palabras",
      sbd_q_hear: "¿Qué respondes?",
      sbd_q_scene: "¿Qué dices?",
      sbd_q_voice: "Escucha la voz. ¿Qué respondes?",
      sbd_mystery: "Alguien está hablando. ¿Quién es?",
      sbd_ok1: "Bien a la primera",
      sbd_ok2: "Correcto",
      sbd_late: "Se acabó el tiempo. Esta es la respuesta.",
      sbd_two: "La misma palabra, dos trabajos",
      sbd_say: "Dilo",
      sbd_listening: "Escuchando…",
      sbd_again: "Otra vez",
      sbd_skip: "Saltar",
      sbd_counted: "Contado",
      sbd_self_first: "La comprobación por voz no está disponible aquí. Grábate y compárate con el modelo.",
      sbd_isaid: "Ya lo dije",
      sbd_heard: "Te oí",
      sbd_miss: "No se oyó bien. Escucha el modelo y prueba otra vez.",
      sbd_nomic: "Aquí no hay micrófono. Dilo en voz alta y toca Ya lo dije.",
      sbd_blocked: "El micrófono está bloqueado aquí. Dilo en voz alta y toca Ya lo dije.",
      sbd_allow: "Permite el micrófono…",
      sbd_rec: "Grabar",
      sbd_stop: "Parar",
      sbd_rec_again: "Grabar otra vez",
      sbd_mine: "Mi voz",
      sbd_model: "Modelo",
      sbd_close: "Parecido al modelo",
      sbd_self: "Escucha tu voz y luego el modelo. Compruébalo tú.",
      sbd_rank1: "¡Sababa!",
      sbd_rank2: "Be-seder",
      sbd_rank3: "Un encuentro más",
      sbd_what: "bien a la primera",
      sbd_done_title: "¡SABABA DAY!",
      sbd2_theme: "Noa y Yonatan te hablan durante un día. No eliges. Dices tu respuesta en voz alta y luego escuchas el modelo.",
      sbd2_skill: "Di la frase justa para el momento.",
      sbd2_c1: "Escucha. La frase queda oculta.",
      sbd2_c2: "Di tu respuesta en voz alta. No hay opciones.",
      sbd2_c3: "Luego escucha el modelo y compara.",
      sbd2_i2: "La misma palabra, dos trabajos. Mira qué está pasando y dila.",
      sbd2_i3: "No verás quién habla. Escucha la voz y di tu respuesta.",
      sbd2_i4: "Un cruce de verdad: dilo rápido. El reloj corre.",
      sbd2_q_hear: "Di tu respuesta.",
      sbd2_q_scene: "Dilo en voz alta.",
      sbd2_q_voice: "Escucha la voz. Di tu respuesta.",
      sbd2_ok1: "Lo dijiste a la primera",
      sbd2_ok2: "Lo dijiste",
      sbd2_what: "dichas a la primera",
      sbd2_hint: "Pista",
      sbd2_reveal: "Muéstramelo",
      sbd2_miss: "No te entendí bien. Inténtalo otra vez, o toca Pista.",
      sbd2_self: "Escucha tu voz y luego el modelo. ¿Se parece?",
      sbd2_model_is: "Modelo",
      sbd86_now: "Ahora dilo",   /* v86: paso opcional de hablar después de elegir */
      sbd86_opt: "Opcional. Dilo en voz alta y toca Siguiente.",
      sbd86_play: "Escucha tu voz y luego el modelo. Compara.",
      sbd86_blocked: "El micrófono está bloqueado aquí. Dilo en voz alta y toca Siguiente.",
      sbd86_nomic: "Aquí no hay micrófono. Dilo en voz alta y toca Siguiente.",
      sc_please: "{who} tiene algo que quieres. Pídelo con cortesía.",
      sc_excuse: "Necesitas pasar junto a {who} en una puerta.",
      sc_bump: "Chocas con {who}.",
      sc_hand: "Le das algo a {who}.",
      sc_great: "{who} te cuenta un plan para el fin de semana. Te parece genial.",
      sc_ask: "Te encuentras con {who}. Pregunta qué tal.",
      sc_leave: "Te vas. {who} te saluda con la mano.",
      h_boker: "Momento: es de mañana = boker tov de vuelta.",
      h_welcome: "Respuesta: {who} dio las gracias = bevakasha, no toda.",
      h_sorry: "Respuesta: {who} pidió perdón = ein ba'aya (no hay problema).",
      h_hand: "Respuesta: {who} te lo dio = toda raba, no bevakasha.",
      h_please: "Pide: efshar (¿puedo?) + bevakasha (por favor).",
      h_excuse: "Momento: necesitas que {who} te note = slikha (permiso).",
      h_bump: "Momento: chocaste con {who} = slikha (perdón).",
      h_handover: "Momento: se lo estás dando = hine.",
      h_great: "Ánimo: suena genial = sababa, no slikha.",
      h_leave: "Momento: te vas = lehitraot.",
      h_voice_m: "Voz: habla un hombre = ve-ata.",
      h_voice_f: "Voz: habla una mujer = ve-at.",
      h_ask: "Tarea: tú empiezas la charla = ma nishma?",
      g_boker: "¡Buenos días!",
      g_toda: "¡Gracias!",
      g_todaraba: "¡Muchas gracias!",
      g_slikha: "¡Perdón! / ¡Permiso!",
      g_hine: "Aquí tienes.",
      g_nishma: "¿Qué tal? ¿Cómo estás?",
      m_boker: "¡Buenos días!",
      m_bevakasha_welcome: "De nada.",
      m_bevakasha_please: "¿Me lo das, por favor?",
      m_slikha_sorry: "¡Perdón!",
      m_slikha_excuse: "¡Permiso!",
      m_einbaaya: "No hay problema.",
      m_todaraba: "¡Muchas gracias!",
      m_hine: "Aquí tienes.",
      m_sababa: "¡Qué bien, genial!",
      m_lehitraot: "¡Hasta luego!",
      m_nishma: "¿Qué tal? ¿Cómo estás?",
      m_bs_ata: "Bien, ¿y tú? (a un hombre)",
      m_bs_at: "Bien, ¿y tú? (a una mujer)",
      v70_rev_first: "bien a la primera",
      v70_rev_streak: "Mejor racha: {n} seguidas",
      v70_rev_said: "{n} dichas en voz alta",
      v70_rev_said0: "La próxima vez, di cada una en voz alta.",
      v70_rev_rank1: "Memoria afilada",
      v70_rev_rank2: "Vas muy bien",
      v70_rev_rank3: "Buena práctica, vuelve pronto",
      v70_rev_back: "Volver al mapa",
      v70_save_title: "Guarda tu progreso",
      v70_save_pitch: "¡Primera lección lista! Tu progreso vive en este dispositivo. Guarda un enlace para no perderlo o pasarlo a otro teléfono.",
      v70_save_pitch_set: "Tu progreso vive en este dispositivo. Guarda un enlace para no perderlo o pasarlo a otro teléfono.",
      v70_save_copy: "Copiar enlace",
      v70_save_copied: "Enlace copiado",
      v70_save_wa: "Enviármelo por WhatsApp",
      v70_save_mail: "Enviármelo por correo",
      v70_save_note: "El enlace lleva tu progreso adentro. Nosotros no recibimos ni guardamos nada.",
      v70_save_later: "Ahora no",
      v70_save_close: "Cerrar",
      v70_save_show: "Ver mi código",
      v70_save_hide: "Ocultar mi código",
      v70_save_code_hint: "Puedes pegarlo en Ajustes, Guardar / restaurar progreso.",
      v70_share_msg: "Mi progreso en HEBREW HACK. Abre este enlace para seguir donde me quedé:",
      v70_mail_subject: "Mi progreso en HEBREW HACK",
      v70_rs_head: "Restaurar desde un enlace o código",
      v70_rs_label: "Pega tu enlace o código",
      v70_rs_btn: "Restaurar",
      v70_rs_title: "¿Restaurar tu progreso?",
      v70_rs_body: "Este enlace guarda tu progreso: lecciones hechas {lessons}, {xp} XP. Reemplazará el progreso de este dispositivo.",
      v70_rs_now: "Ahora en este dispositivo: lecciones hechas {lessons}, {xp} XP.",
      v70_rs_yes: "Restaurar",
      v70_rs_no: "Cancelar",
      v70_rs_bad: "Ese enlace o código no parece correcto. Cópialo de nuevo e inténtalo otra vez.",
      v70_rs_ok: "Progreso restaurado",
      v70_set_start: "Dónde empiezo",
      v70_set_start_zero: "Empiezo desde cero",
      v70_set_start_some: "Ya sé algo de hebreo",
      v70_set_start_none: "Sin elegir. Toca para elegir.",
      v70_set_save: "Guardar / restaurar progreso",
      v70_set_save_s: "Guarda un enlace o restaura uno."
    }
  };

  /* Exact English → Spanish for titles, parts, instructions, and word-key glosses.
     Hebrew in Latin letters (kh/ts) is never a key here and must stay unchanged. */
  var TXT = {
    /* v73: Word key + second games (game 22) */
    "Hear each word and phrase before you play.": "Escucha cada palabra y frase antes de jugar.",
    "the key words of this lesson": "las palabras clave de esta lección",
    "Flash reading": "Lectura relámpago",
    "A Hebrew line flashes for a moment. Catch it and tap what it means. The flash gets shorter.": "Una frase en hebreo aparece un momento. Atrápala y toca lo que significa. Cada vez dura menos.",
    "reading a line in a flash": "leer una frase en un instante",
    "Match them against the clock": "Empareja contra el reloj",
    "Three waves of pairs. Tap a Hebrew word, then its meaning, before the clock runs out.": "Tres oleadas de parejas. Toca una palabra en hebreo y luego su significado antes de que se acabe el tiempo.",
    "matching words fast": "emparejar palabras rápido",
    "Spot the wrong meaning": "Encuentra el significado falso",
    "Each card has Hebrew and a meaning. Is it true, or a trap? Watch the small words and the endings.": "Cada tarjeta tiene hebreo y un significado. ¿Es verdad o una trampa? Fíjate en las palabras pequeñas y las terminaciones.",
    "spotting what is wrong": "encontrar lo que está mal",
    "Change who it's about": "Cambia de quién se habla",
    "You see a sentence and who it is for now. Tap the new sentence with the right endings.": "Ves una frase y para quién es ahora. Toca la nueva frase con las terminaciones correctas.",
    "changing the ending for a man, a woman or a group": "cambiar la terminación para un hombre, una mujer o un grupo",
    "Remember the order": "Recuerda el orden",
    "A row of meanings shows for a moment. Tap the Hebrew words in the same order. The row gets longer.": "Una fila de significados aparece un momento. Toca las palabras en hebreo en el mismo orden. La fila crece.",
    "holding words in memory, in order": "recordar palabras en orden",
    "12 right before the clock stops": "12 aciertos antes de que pare el reloj",
    "See the meaning, tap the Hebrew. Get 12 right before the clock runs out. A wrong tap costs 4 seconds.": "Ves el significado y tocas el hebreo. Logra 12 aciertos antes de que se acabe el tiempo. Un error cuesta 4 segundos.",
    "finding the Hebrew fast": "encontrar el hebreo rápido",
    "SWITCH IT": "CÁMBIALO",
    "CUP CHECK": "REVISA LA TAZA",
    "NUMBER PAIRS": "PAREJAS DE NÚMEROS",
    "MEMORY CHAIN": "CADENA DE MEMORIA",
    "BLINK": "RELÁMPAGO",
    "TRUE OR TRAP": "¿VERDAD O TRAMPA?",
    "GLUE SPRINT": "CARRERA DE CONECTORES",
    "WHO'S DOING IT?": "¿QUIÉN LO HACE?",
    "FAMILY PAIRS": "PAREJAS DE FAMILIA",
    "SHUK SPRINT": "CARRERA EN EL SHUK",
    "CLOTHES PAIRS": "PAREJAS DE ROPA",
    "ROUTE MEMORY": "MEMORIA DE RUTA",
    "TICKET SPRINT": "CARRERA DE BOLETOS",
    "WHO DID IT?": "¿QUIÉN LO HIZO?",
    /* v72: recall phase A */
    "Say it first": "Dilo primero",
    "Recall it before you hear it": "Recuérdalo antes de oírlo",
    "You see the English. Say it in Hebrew before the ring closes. Then hear the model and rate yourself.": "Ves la frase en español. Dila en hebreo antes de que se cierre el círculo. Luego escucha el modelo y califícate.",
    "Warm-up": "Calentamiento",
    "2 minutes from earlier lessons": "2 minutos de lecciones anteriores",
    "Six lines from earlier lessons. The ones you found hard come first.": "Seis frases de lecciones anteriores. Primero van las que te costaron.",
    "Now you can…": "Ahora puedes…",
    "What you can say now": "Lo que ya puedes decir",
    "Finish": "Final",
    "First Words, Real Sentences": "Primeras palabras, frases de verdad",
    "Café Life": "Vida de café",
    "My People, My Week": "Mi gente, mi semana",
    "Out in Israel": "Por Israel",
    "By the end of Level 1, you can say who you are, where you're from, what you want and what you have.": "Al terminar el Nivel 1, puedes decir quién eres, de dónde eres, qué quieres y qué tienes.",
    "By the end of Level 2, you can ask questions, order and pay at a café, say where you live and work, tell the time and link two ideas.": "Al terminar el Nivel 2, puedes hacer preguntas, pedir y pagar en un café, decir dónde vives y trabajas, decir la hora y unir dos ideas.",
    "By the end of Level 3, you can talk about your family, feelings and hobbies, shop at the market, make plans on the phone and plan your week.": "Al terminar el Nivel 3, puedes hablar de tu familia, tus sentimientos y pasatiempos, comprar en el mercado, hacer planes por teléfono y armar tu semana.",
    "By the end of Level 4, you can buy clothes, eat out, ask the way, take the bus, plan a weekend and tell what happened.": "Al terminar el Nivel 4, puedes comprar ropa, comer afuera, pedir direcciones, tomar el bus, planear un fin de semana y contar lo que pasó.",
    "Pronouns": "Pronombres",
    "Meet & Greet": "Saludos",
    "Thanks, Sorry, Sababa": "Gracias, lo siento, sababa",
    "SABABA DAY": "SABABA DAY",
    "Hear it, say it": "Escúchalo, dilo",
    "the right line for the moment, by ear": "la frase justa para el momento, de oído",
    "Listen to Noa and Yonatan, pick what you say, then say it out loud. The words show up after you answer.": "Escucha a Noa y a Yonatan, elige qué decir y dilo en voz alta. Las palabras aparecen después de responder.",
    "The Magic Four": "Los cuatro mágicos",
    "The TO-Words": "Las palabras TO",
    "Gender & Adjectives": "Género y adjetivos",
    "I Have / I Don't Have": "Tengo / No tengo",
    "Question Words": "Palabras interrogativas",
    "Whose Coffee?": "¿De quién es el café?",
    "Café Phrases": "Frases de café",
    "Numbers & Shekels": "Números y shékels",
    "Live & Work": "Vivir y trabajar",
    "Time & Hours": "La hora",
    "Watch & learn": "Mira y aprende",
    "Explore on your own": "Explora a tu ritmo",
    "Word key": "Palabras clave",
    "Say them out loud": "Dilo en voz alta",
    "Teacher Eilai explains": "El profe Eilai explica",
    "Click and discover at your own pace": "Toca y descubre a tu ritmo",
    "Tap to hear each word": "Toca para escuchar cada palabra",
    "Yesh li, ein li": "Yesh li, ein li",
    "Tap to hear each question word": "Toca para escuchar cada pregunta",
    "Beach photos: who is it?": "Fotos en la playa: ¿quién es?",
    "Match the flag and the people, or fix the country.": "Une la bandera y las personas, o corrige el país.",
    "One or many": "Uno o varios",
    "Record yourself and compare": "Grábate y compara",
    "I, you, he, she: who is who in Hebrew.": "Yo, tú, él, ella: quién es quién en hebreo.",
    "I, you, he, she: who is who in Hebrew. Watch, learn, play, say it.": "Yo, tú, él, ella: quién es quién en hebreo. Mira, aprende, juega y dilo.",
    "Tap Open full screen to see the slides bigger.": "Toca Ver en pantalla completa para ver las diapositivas más grandes.",
    "A day at the beach. Hear a pronoun, pick Selfie, Camera or Video call, put the right people in the photo and snap.": "Un día en la playa. Escucha un pronombre, elige Selfie, Cámara o Videollamada, pon a las personas correctas en la foto y dispara.",
    "Look at the flag and who they talk about. Does the sentence match? If not, fix it.": "Mira la bandera y de quién hablan. ¿La frase coincide? Si no, corrígela.",
    "One person or more than one? Pick who it is.": "¿Una persona o más de una? Elige de quién se trata.",
    "Pick the pronoun that fits.": "Elige el pronombre que encaja.",
    "Hear the word, record yourself, then play both and compare.": "Escucha la palabra, grábate, luego escucha las dos y compara.",
    "To eat, to drink, to sleep: say what you want to DO. Watch, learn, practise, say it.": "Comer, beber, dormir: di lo que quieres HACER. Mira, aprende, practica y dilo.",
    "Yesh li, ein li: say what you have and what you don't. Watch, learn, practise, say it.": "Yesh li, ein li: di lo que tienes y lo que no. Mira, aprende, practica y dilo.",
    "What, who, where, when, why: now you ask. Watch, learn, practise, say it.": "Qué, quién, dónde, cuándo, por qué: ahora tú preguntas. Mira, aprende, practica y dilo.",
    "Is it a he or a she? Make the words match, and say hot, cold, big, small. Watch, learn, practise, say it.": "¿Es él o ella? Haz que las palabras coincidan, y di caliente, frío, grande, pequeño. Mira, aprende, practica y dilo.",
    "Tap a verb to see it with every person. Watch, learn, play, practise.": "Toca un verbo para verlo con cada persona. Mira, aprende, juega y practica.",
    "Say your name and where you're from, then ask back.": "Di tu nombre y de dónde eres, y pregunta tú también.",
    "One-word reactions, said in a second: thanks, sorry, no problem.": "Reacciones de una palabra, en un segundo: gracias, lo siento, no hay problema.",
    "See how one of the Magic Four verbs turns into a full sentence.": "Mira cómo uno de los cuatro verbos mágicos se vuelve una frase completa.",
    "Hot, cold, big, small": "Caliente, frío, grande, pequeño",
    "7 new words + a dialogue": "7 palabras nuevas + un diálogo",
    "Kham, kar, gadol, katan, tov, gam, ve. Hear each word, then the examples and two short dialogues.": "Kham, kar, gadol, katan, tov, gam, ve. Escucha cada palabra, luego los ejemplos y dos diálogos cortos.",
    "Café word key": "Palabras del café",
    "Food words": "Palabras de comida",
    "Food and drinks": "Comidas y bebidas",
    "Have / don't have": "Tengo / no tengo",
    "Question words": "Palabras interrogativas",
    "Have word key": "Palabras de yesh / ein",
    "Question word key": "Palabras interrogativas",
    "The words for the pairs game": "Las palabras del juego de pares",
    "Hear each word before the pairs game. The list is also in the game: tap Word list.": "Escucha cada palabra antes del juego de pares. La lista también está en el juego: toca Lista de palabras.",
    "Coffee chat": "Charla de café",
    "Reply dialogue": "Diálogo de respuesta",
    "Who is it?": "¿Quién es?",
    "Pick the right word": "Elige la palabra correcta",
    "At the Café": "En el café",
    "Watch": "Mira",
    "Learn": "Aprende",
    "Play": "Juega",
    "Practice": "Practica",
    "Speak": "Habla",
    "Interactive slides coming soon.": "Las diapositivas interactivas llegan muy pronto.",
    "Order in Hebrew": "Pide en hebreo",
    "Serve them fast": "Atiéndelos rápido",
    "The barista asks what you want. Pick it, say it in Hebrew, and build your order.": "El barista te pregunta qué quieres. Elige, dilo en hebreo y arma tu pedido.",
    "The café opens at 8:00. Customers walk in; answer each one in Hebrew before the clock runs out.": "El café abre a las 8:00. Entran clientes; responde a cada uno en hebreo antes de que se acabe el tiempo.",
    "Match it fast": "Únelos rápido",
    "Hebrew and English": "Hebreo e inglés",
    "Match each Hebrew line to what it means.": "Une cada frase en hebreo con su significado.",
    "Man or woman?": "¿Hombre o mujer?",
    "Sort the lines": "Ordena las frases",
    "Talking to a man, or to a woman? Sort each line.": "¿Le hablas a un hombre o a una mujer? Ordena cada frase.",
    "What do you say?": "¿Qué dices?",
    "Pick the right line": "Elige la frase correcta",
    "Read the moment. Pick what you say.": "Lee la situación. Elige lo que dices.",

    /* ---- Level 1 word-key glosses (Latin keys are looked up separately) ---- */
    "I": "yo",
    "you (m)": "tú (m)",
    "you (f)": "tú (f)",
    "he": "él",
    "she": "ella",
    "we": "nosotros",
    "you (pl)": "ustedes",
    "you (pl, m)": "ustedes (m/mixto)",
    "you (pl, f)": "ustedes (f)",
    "they": "ellos",
    "they (m)": "ellos",
    "they (f)": "ellas",
    "you (to a man)": "tú (m)",
    "you (to a woman)": "tú (f)",
    "you (to a group, men or mixed)": "ustedes (m/mixto)",
    "you (to a group of women)": "ustedes (f)",
    "they (men or mixed)": "ellos",
    "they (women)": "ellas",
    "hello": "hola",
    "what's your name? (m)": "¿cómo te llamas? (m)",
    "what's your name? (f)": "¿cómo te llamas? (f)",
    "what's your name? (to a man / woman)": "¿cómo te llamas? (a un hombre / una mujer)",
    "my name is…": "me llamo…",
    "where are you from? (m)": "¿de dónde eres? (m)",
    "where are you from? (f)": "¿de dónde eres? (f)",
    "where are you from? (to a man / woman)": "¿de dónde eres? (a un hombre / una mujer)",
    "I'm from…": "soy de…",
    "nice to meet you": "mucho gusto",
    "and you? (m)": "¿y tú? (m)",
    "and you? (f)": "¿y tú? (f)",
    "and you? (to a man / woman)": "¿y tú? (a un hombre / una mujer)",
    "thanks / thanks a lot": "gracias / muchas gracias",
    "please; you're welcome": "por favor; de nada",
    "sorry; excuse me": "perdón; permiso",
    "cool, great": "qué bien, genial",
    "OK, fine": "está bien",
    "no problem": "no hay problema",
    "great, nice": "qué bien",
    "what's up? how are you?": "¿qué tal? ¿cómo estás?",
    "good morning": "buenos días",
    "here you go": "aquí tienes",
    "see you": "nos vemos",
    "to drink": "beber",
    "to speak": "hablar",
    "to learn": "aprender",
    "to learn, to study": "aprender, estudiar",
    "to sleep": "dormir",
    "to help": "ayudar",
    "to play": "jugar",
    "to try": "intentar",
    "to eat": "comer",
    "to order": "pedir",
    "to pay": "pagar",
    "to buy": "comprar",
    "to go": "ir",
    "to come": "venir",
    "to see / watch": "ver",
    "to see, to watch": "ver",
    "to hear": "oír",
    "I have": "tengo",
    "you have (m)": "tienes (m)",
    "you have (f)": "tienes (f)",
    "he has": "él tiene",
    "she has": "ella tiene",
    "we have": "tenemos",
    "you have (pl, m)": "ustedes tienen (m/mixto)",
    "you have (pl, f)": "ustedes tienen (f)",
    "they have (m)": "ellos tienen",
    "they have (f)": "ellas tienen",
    "I don't have": "no tengo",
    "she doesn't have": "ella no tiene",
    "they don't have": "ellos no tienen",
    "what?": "¿qué?",
    "who?": "¿quién?",
    "where?": "¿dónde?",
    "when?": "¿cuándo?",
    "why?": "¿por qué?",
    "how?": "¿cómo?",
    "how many / how much?": "¿cuántos / cuánto?",
    "how many? how much?": "¿cuántos? ¿cuánto?",
    "water": "agua",
    "coffee": "café",
    "tea": "té",
    "milk": "leche",
    "food": "comida",
    "bread": "pan",
    "pizza": "pizza",
    "ice cream": "helado",
    "chocolate": "chocolate",
    "with": "con",
    "without": "sin",
    "strong": "fuerte",
    "weak": "suave",
    "cake": "pastel",
    "sugar": "azúcar",
    "good coffee": "café bueno",
    "good ice cream": "helado bueno",
    "a big house": "una casa grande",
    "a big pizza": "una pizza grande",
    "a small cat": "un gato pequeño",
    "a small taxi": "un taxi pequeño",
    "a good boy": "un niño bueno",
    "a good girl": "una niña buena",
    "good kids": "niños buenos",
    "good girls": "niñas buenas",
    "a new house": "una casa nueva",
    "want": "querer",
    "can": "poder",
    "need": "necesitar",
    "love": "amar",
    "7 new words": "7 palabras nuevas",
    "The describing word comes after the food and matches it: blue for he-words (kafe, te, khalav, lekhem, okhel, shokolad), pink for she-words (pitsa, glida).": "La palabra que describe va después de la comida y coincide con ella: azul para palabras de él (kafe, te, khalav, lekhem, okhel, shokolad), rosa para palabras de ella (pitsa, glida).",
    "Examples": "Ejemplos",
    "Mini dialogue: Noa and Yonatan": "Mini diálogo: Noa y Yonatan",
    "Listen, then say each line with them.": "Escucha y luego di cada línea con ellos.",
    "At the café: big or small?": "En el café: ¿grande o pequeña?",
    "A listen-along dialogue. Tap ▶ on a line, or Play all.": "Un diálogo para escuchar. Toca ▶ en una línea, o Escuchar todo.",
    "Play all": "Escuchar todo",
    "▶ Play all": "▶ Escuchar todo",
    "Hide Hebrew": "Ocultar hebreo",
    "Show in Hebrew": "Ver en hebreo",
    "He": "Él",
    "She": "Ella"
  };

  var LAT = {
    "ani": "yo",
    "ata": "tú (m)",
    "at": "tú (f)",
    "hu": "él",
    "hi": "ella",
    "anakhnu": "nosotros",
    "anachnu": "nosotros",
    "atem": "ustedes (m/mixto)",
    "aten": "ustedes (f)",
    "hem": "ellos",
    "hen": "ellas",
    "shalom": "hola",
    "eikh korim lekha?": "¿cómo te llamas? (m)",
    "eikh korim lakh?": "¿cómo te llamas? (f)",
    "korim li…": "me llamo…",
    "korim li": "me llamo…",
    "me-eifo ata?": "¿de dónde eres? (m)",
    "me-eifo at?": "¿de dónde eres? (f)",
    "ani mi-…": "soy de…",
    "ani mi-": "soy de…",
    "na'im me'od": "mucho gusto",
    "ve-ata?": "¿y tú? (m)",
    "ve-at?": "¿y tú? (f)",
    "toda / toda raba": "gracias / muchas gracias",
    "toda": "gracias",
    "toda raba": "muchas gracias",
    "bevakasha": "por favor; de nada",
    "slikha": "perdón; permiso",
    "sababa": "qué bien, genial",
    "be-seder": "está bien",
    "ein ba'aya": "no hay problema",
    "yofi": "qué bien",
    "ma nishma?": "¿qué tal? ¿cómo estás?",
    "boker tov": "buenos días",
    "hine": "aquí tienes",
    "lehitraot": "nos vemos",
    "lishtot": "beber",
    "ledaber": "hablar",
    "lilmod": "aprender",
    "lishon": "dormir",
    "laazor": "ayudar",
    "lesakhek": "jugar",
    "lenasot": "intentar",
    "le'ekhol": "comer",
    "lehazmin": "pedir",
    "leshalem": "pagar",
    "liknot": "comprar",
    "lalekhet": "ir",
    "lavo": "venir",
    "lirot": "ver",
    "lishmoa": "oír",
    "yesh li": "tengo",
    "yesh lekha": "tienes (m)",
    "yesh lakh": "tienes (f)",
    "yesh lo": "él tiene",
    "yesh la": "ella tiene",
    "yesh lanu": "tenemos",
    "yesh lakhem": "ustedes tienen (m/mixto)",
    "yesh lakhen": "ustedes tienen (f)",
    "yesh lahem": "ellos tienen",
    "yesh lahen": "ellas tienen",
    "ein li": "no tengo",
    "ein la": "ella no tiene",
    "ein lahem": "ellos no tienen",
    "ma?": "¿qué?",
    "mi?": "¿quién?",
    "eifo?": "¿dónde?",
    "matai?": "¿cuándo?",
    "lama?": "¿por qué?",
    "eikh?": "¿cómo?",
    "kama?": "¿cuántos / cuánto?",
    "mayim": "agua",
    "kafe": "café",
    "te": "té",
    "khalav": "leche",
    "chalav": "leche",
    "okhel": "comida",
    "lekhem": "pan",
    "pitsa": "pizza",
    "pitza": "pizza",
    "glida": "helado",
    "shokolad": "chocolate",
    "im": "con",
    "bli": "sin",
    "chazak": "fuerte",
    "chalash": "suave",
    "uga": "pastel",
    "sukar": "azúcar",
    "kham": "caliente",
    "kar": "frío",
    "gadol": "grande",
    "katan": "pequeño",
    "tov": "bueno",
    "gam": "también",
    "ve": "y"
  };

  var CONJ_ES = {
    want: { I:"yo quiero", "you (m)":"tú quieres (m)", "you (f)":"tú quieres (f)", he:"él quiere", she:"ella quiere", we:"nosotros queremos", "you (pl)":"ustedes quieren", they:"ellos quieren" },
    can:  { I:"yo puedo", "you (m)":"tú puedes (m)", "you (f)":"tú puedes (f)", he:"él puede", she:"ella puede", we:"nosotros podemos", "you (pl)":"ustedes pueden", they:"ellos pueden" },
    need: { I:"yo necesito", "you (m)":"tú necesitas (m)", "you (f)":"tú necesitas (f)", he:"él necesita", she:"ella necesita", we:"nosotros necesitamos", "you (pl)":"ustedes necesitan", they:"ellos necesitan" },
    love: { I:"yo amo", "you (m)":"tú amas (m)", "you (f)":"tú amas (f)", he:"él ama", she:"ella ama", we:"nosotros amamos", "you (pl)":"ustedes aman", they:"ellos aman" }
  };

  function fill(s, vars){
    if (!vars) return s;
    return String(s).replace(/\{(\w+)\}/g, function(_, k){ return vars[k] != null ? vars[k] : ""; });
  }
  function t(key, vars){
    var table = STR[lang] || STR.en;
    var s = table[key];
    if (s == null) s = STR.en[key];
    if (s == null) return key;
    return fill(s, vars);
  }
  function nk(s){ return String(s || "").toLowerCase().replace(/[.,!?;:…"’']/g, "").replace(/\s+/g, " ").trim(); }
  function tx(s){
    if (s == null || s === "") return s;
    if (lang === "en") return s;
    if (TXT[s]) return TXT[s];
    var k = nk(s);
    for (var en in TXT){ if (nk(en) === k) return TXT[en]; }
    return s;
  }
  function gloss(en, lat){
    if (lang === "en") return en;
    if (lat){
      var k = nk(lat);
      if (LAT[k]) return LAT[k];
      if (LAT[lat]) return LAT[lat];
    }
    if (en && TXT[en]) return TXT[en];
    if (en){
      var k2 = nk(en);
      for (var x in TXT){ if (nk(x) === k2) return TXT[x]; }
    }
    return en;
  }
  function txLessonN(s){
    if (!s) return s;
    if (lang !== "es") return s;
    return String(s)
      .replace(/^LESSON\s+/i, "LECCIÓN ")
      .replace(/^STEP\s+/i, "PASO ")
      .replace(/^BOSS\s+/i, "BOSS ");
  }
  function country(c){
    var s = t("country." + c);
    if (s && s !== "country." + c) return s;
    try{ return (PC_C[c] && PC_C[c].en) || c; }catch(e){ return c; }
  }
  function lessonTitle(id, fallback){
    if (fallback) return tx(fallback);
    return fallback;
  }
  function secName(s){ return tx(s) || s; }

  function applyLessonCopy(){
    try{
      if (typeof HH40_HOW === "object" && HH40_HOW){
        HH40_HOW[9] = [t("snap.how1"), t("snap.how2"), t("snap.how3")];
        HH40_HOW[18] = [t("pass.how1"), t("pass.how2"), t("pass.how3")];
      }
      if (typeof LESSONS === "object" && LESSONS.step3 && LESSONS.step3.parts){
        LESSONS.step3.parts.forEach(function(p){
          if (p.g === 9){ p.sub = t("snap.sub"); p.how = t("snap.how"); }
          if (p.g === 18){ p.sub = t("pass.sub"); p.how = t("pass.how"); }
        });
      }
      if (typeof HH_RANKS === "object" && HH_RANKS){
        HH_RANKS[9] = [t("snap.rank1"), t("snap.rank2"), t("snap.rank3")];
        HH_RANKS[18] = [t("pass.rank1"), t("pass.rank2"), t("pass.rank3")];
      }
    }catch(e){}
  }

  function setLabel(el, text, aria){
    if (!el) return;
    var raw = el.childNodes.length === 1 && el.firstChild.nodeType === 3;
    if (raw || !el.querySelector("svg, img, i")){
      /* keep a leading icon/emoji if the button is "⌂ Menu" style */
    }
    el.textContent = text;
    if (aria) el.setAttribute("aria-label", aria);
  }
  function applyChrome(){
    try{ document.documentElement.setAttribute("data-hh-lang", lang); document.documentElement.lang = lang === "es" ? "es" : "en"; }catch(e){}
    var sub = document.getElementById("hSub"); if (sub) sub.textContent = t("home_sub");
    document.querySelectorAll("[data-trtoggle]").forEach(function(b){
      b.textContent = t("latin_letters");
      var on = b.getAttribute("aria-pressed") !== "false";
      b.setAttribute("aria-label", on ? t("latin_on") : t("latin_off"));
      b.title = t("latin_title");
    });
    document.querySelectorAll(".hh-tohome").forEach(function(b){
      var map = /lessons map/.test(b.getAttribute("aria-label") || "") || b.id !== "oHome" && b.id !== "stBack";
      /* keep the glyph, replace the word if present */
      var t0 = b.textContent || "";
      if (/Menu/.test(t0) || /Menú/.test(t0)) b.textContent = t0.replace(/Menu|Menú/g, t("menu")).replace(/^⌂\s*/, "⌂ ");
      if (b.id === "stBack" || b.id === "oHome" || /back to the map/i.test(b.getAttribute("aria-label") || "")) b.setAttribute("aria-label", t("menu_back"));
      else b.setAttribute("aria-label", t("menu_map"));
    });
    document.querySelectorAll(".hh-toparts").forEach(function(b){
      b.textContent = t("back_lesson");
      b.setAttribute("aria-label", t("back_lesson_aria"));
    });
    ["eBack","lBack","pBack"].forEach(function(id){
      var b = document.getElementById(id); if (b){ b.textContent = t("back"); b.setAttribute("aria-label", t("back_prev")); }
    });
    ["eGo","pGo"].forEach(function(id){
      var b = document.getElementById(id);
      if (b && (b.textContent === "Continue" || b.textContent === "Seguir" || b.textContent === "Continue")) b.textContent = t("continue");
    });
    var ft = document.getElementById("eFullTxt"); if (ft) ft.textContent = t("watch_full");
    var cfT = document.getElementById("cfTitle"); if (cfT) cfT.textContent = t("confirm_title");
    var cfY = document.getElementById("cfYes"); if (cfY) cfY.textContent = t("confirm_yes");
    var cfN = document.getElementById("cfNo"); if (cfN) cfN.textContent = t("confirm_no");
    var pt = document.querySelector("#gPron .hh-pront"); if (pt) pt.textContent = t("pron_table");
    var pb = document.getElementById("gPron"); if (pb) pb.setAttribute("aria-label", t("pron_aria"));
    var pc = document.getElementById("pronClose"); if (pc) pc.textContent = t("close");
    var ch = document.getElementById("cHome"); if (ch) ch.textContent = t("back_path");
    var cSaidL = document.getElementById("cSaidL"); if (cSaidL) cSaidL.textContent = t("sentences_said");
    document.querySelectorAll("#sDone .hh-tiles small").forEach(function(s, i){
      if (s.id === "cSaidL") return;
      if (i === 1 || /time|tiempo/i.test(s.textContent)) s.textContent = t("time_lbl");
      if (i === 2 || /streak|días/i.test(s.textContent)) s.textContent = t("day_streak");
    });
    var cXpSm = document.querySelector("#cXp small"); if (cXpSm) cXpSm.textContent = t("xp_earned");
    applyOnbCopy();
    try{
      var onHe = !!(typeof A !== "undefined" && A && A.showHe);
      document.querySelectorAll(".hh40-hebtn, #hh40HeTab, .hh40-hetog").forEach(function(b){
        b.textContent = onHe ? t("hide_he") : t("show_he");
      });
    }catch(e){}
  }
  function applyOnbCopy(){
    var ot = document.getElementById("oTitle");
    var settings = false;
    try{ settings = !!window.onbSettings; }catch(e){}
    if (ot && !settings) ot.textContent = t("welcome");
    var os = document.getElementById("oSub"); if (os && !settings) os.textContent = t("onb_sub");
    var lab = document.querySelector("label[for='oName']"); if (lab) lab.textContent = t("your_name");
    var inp = document.getElementById("oName"); if (inp) inp.placeholder = t("name_ph");
    var go = document.getElementById("oGo"); if (go && !settings) go.textContent = t("start_learning");
    var ml = document.getElementById("oModeL"); if (ml) ml.textContent = t("how_learn");
    document.querySelectorAll("#oMode button").forEach(function(b){
      var v = b.getAttribute("data-value");
      var name = b.querySelector("b"); var sm = b.querySelector("small");
      if (v === "speak"){ if (name) name.textContent = t("just_speak"); if (sm) sm.textContent = t("just_speak_s"); }
      if (v === "read"){ if (name) name.textContent = t("speak_read"); if (sm) sm.textContent = t("speak_read_s"); }
    });
    var tog = document.querySelector("#sOnb .hh-toggle span");
    if (tog){
      var small = tog.querySelector("small");
      tog.childNodes.forEach(function(n){ if (n.nodeType === 3) n.textContent = t("show_en_letters"); });
      if (small) small.textContent = t("show_en_letters_s");
    }
    var sw = document.getElementById("oTr"); if (sw) sw.setAttribute("aria-label", t("show_en_letters"));
  }

  function wrapPills(){
    document.querySelectorAll("#sStep .hh-table td.hh-en").forEach(function(td){
      var pill = td.querySelector(".hh-en-pill");
      if (!td.getAttribute("data-hh-en")){
        var raw = (pill ? pill.textContent : td.textContent) || "";
        raw = raw.replace(/\s*m\/f\s*$/i, "").trim();
        td.setAttribute("data-hh-en", raw);
      }
      var en = td.getAttribute("data-hh-en");
      var latEl = td.parentNode && td.parentNode.querySelector(".hh-cj-tr");
      var lat = latEl ? latEl.textContent : "";
      var out = gloss(en, lat);
      /* conj cells like "I want": try compositional if exact miss */
      if (lang === "es" && out === en && /\s/.test(en)){
        var m = /^(I|you \(m\)|you \(f\)|you \(pl, m\)|you \(pl, f\)|you \(pl\)|he|she|we|they \(m\)|they \(f\)|they)\s+(want|can|need|love)s?$/.exec(en);
        if (m && CONJ_ES[m[2]]){
          var who = m[1];
          if (who === "you (pl, m)" || who === "you (pl, f)") who = "you (pl)";
          if (who === "they (m)" || who === "they (f)") who = "they";
          out = CONJ_ES[m[2]][who] || out;
        }
      }
      if (!pill){
        td.textContent = "";
        pill = document.createElement("span");
        pill.className = "hh-en-pill";
        td.appendChild(pill);
      }
      pill.textContent = out;
      var tb = document.getElementById("cjTable");
      var unisex = !(td.parentNode && td.parentNode.querySelector(".m, .f"));
      /* m/f tag is for addressee word keys (korim li, etc.), not the Magic Four conjugation chart */
      if (unisex && out && tableUsesAddresseeChips(tb)){
        pill.appendChild(document.createTextNode(" "));
        var tag = document.createElement("span");
        tag.className = "hh-mf-tag";
        tag.textContent = "m/f";
        pill.appendChild(tag);
      }
    });
  }
  /* v71: a small color key above word-key tables that use he/she/unisex gloss chips. */
  function tableUsesAddresseeChips(tb){
    if (!tb) return false;
    /* Magic Four is a conjugation chart: .m / .f mark the speaker's form, not who you talk to. */
    var tabs = document.getElementById("cjTabs");
    if (tabs && !tabs.hidden) return false;
    try{ if (typeof CUR !== "undefined" && CUR === "step4") return false; }catch(e){}
    return !!tb.querySelector(".m, .f");
  }
  function paintGenderLegend(){
    var tb = document.getElementById("cjTable");
    if (!tb) return;
    var host = tb.parentNode;
    if (!host) return;
    var existing = host.querySelector(":scope > .hh-key-legend");
    if (!tableUsesAddresseeChips(tb)){
      if (existing) existing.remove();
      return;
    }
    var leg = existing || document.createElement("div");
    leg.className = "hh-key-legend";
    leg.setAttribute("role", "note");
    leg.setAttribute("aria-label", t("key_legend"));
    var items = [
      { cls:"m", key:"key_to_man", aria:"key_to_man_aria" },
      { cls:"f", key:"key_to_woman", aria:"key_to_woman_aria" },
      { cls:"all", key:"key_everyone", aria:"key_everyone_aria" }
    ];
    leg.innerHTML = "";
    items.forEach(function(it){
      var chip = document.createElement("span");
      chip.className = "hh-en-pill hh-key-leg hh-key-leg-" + it.cls;
      var label = t(it.key);
      var tip = t(it.aria);
      chip.textContent = label;
      chip.setAttribute("title", tip);
      chip.setAttribute("aria-label", tip);
      leg.appendChild(chip);
    });
    if (!existing) host.insertBefore(leg, tb);
  }
  function hookKeyDeco(){
    try{
      if (window.HH64 && typeof HH64.keyDeco === "function" && !HH64.keyDeco._hhLegend){
        var orig = HH64.keyDeco;
        HH64.keyDeco = function(){
          var r = orig.apply(this, arguments);
          try{ wrapPills(); paintGenderLegend(); }catch(e){}
          return r;
        };
        HH64.keyDeco._hhLegend = 1;
      }
    }catch(e){}
  }
  function translateTableHead(){
    wrapPills();
    /* verb tabs on the Magic Four table */
    document.querySelectorAll("#cjTabs button").forEach(function(b){
      if (!b.getAttribute("data-hh-en")) b.setAttribute("data-hh-en", (b.textContent || "").trim());
      b.textContent = tx(b.getAttribute("data-hh-en"));
    });
    hookKeyDeco();
    wrapPills();
    paintGenderLegend();
    setTimeout(function(){ wrapPills(); paintGenderLegend(); }, 0);
  }

  function paintToggles(){
    var label = t("lang_group");
    document.querySelectorAll(".hh-lang").forEach(function(box){
      box.setAttribute("aria-label", label);
      box.querySelectorAll("button[data-lang]").forEach(function(b){
        b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
      });
    });
    try{ document.documentElement.setAttribute("data-hh-lang", lang); }catch(e){}
  }
  function makeToggle(){
    var box = document.createElement("div");
    box.className = "hh-lang";
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", t("lang_group"));
    ["en","es"].forEach(function(l){
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-lang", l);
      b.textContent = l.toUpperCase();
      b.setAttribute("aria-pressed", String(l === lang));
      b.addEventListener("click", function(e){ e.preventDefault(); e.stopPropagation(); setLang(l); });
      box.append(b);
    });
    return box;
  }
  function mountRow(hostSel, rowClass, where){
    var host = document.querySelector(hostSel);
    if (!host) return;
    if (host.querySelector(".hh-lang-row") || host.querySelector(":scope > .hh-lang") || (host.parentElement && host.parentElement.querySelector(":scope > .hh-lang-row") && where !== "inside")) return;
    var row = document.createElement("div");
    row.className = "hh-lang-row" + (rowClass ? " " + rowClass : "");
    row.append(makeToggle());
    if (where === "inside") host.append(row);
    else host.insertAdjacentElement("afterend", row);
  }
  function mountBeside(hostSel, beforeSel){
    var host = document.querySelector(hostSel);
    if (!host || host.querySelector(".hh-lang")) return;
    var tog = makeToggle();
    var before = beforeSel && host.querySelector(beforeSel);
    if (before) host.insertBefore(tog, before);
    else host.append(tog);
  }
  function mountAfterBars(){
    document.querySelectorAll(".hh-lbar").forEach(function(bar){
      var par = bar.parentElement;
      if (!par) return;
      if (par.querySelector(":scope > .hh-lang-row")) return;
      var row = document.createElement("div");
      row.className = "hh-lang-row in-play";
      row.append(makeToggle());
      bar.insertAdjacentElement("afterend", row);
    });
    var done = document.querySelector("#sDone .hh-topright");
    if (done && !done.querySelector(".hh-lang")) done.append(makeToggle());
  }
  function mount(){
    mountRow("#sHome header.hh-top, #sHome .hh-top", "", "inside");
    mountRow("#sOnb > .hh-top", "", "inside");
    mountBeside("#sStep .hh-stats", "[data-trtoggle]");
    mountRow("#hhStrip", "in-play", "after");
    mountAfterBars();
    paintToggles();
  }

  var wrapping = false;
  function afterHome(){
    if (wrapping) return;
    try{
      var lvN = typeof v39CurLevel === "function" ? v39CurLevel() : 1;
      var LV = (typeof V39_LEVELS !== "undefined") ? V39_LEVELS[lvN - 1] : null;
      document.querySelectorAll("#hLevels button").forEach(function(b, i){
        var lv = (typeof V39_LEVELS !== "undefined") && V39_LEVELS[i];
        if (!lv) return;
        var sm = b.querySelector("small"), tb = b.querySelector("b"), ic = b.querySelector("i");
        if (sm) sm.textContent = t("level_n", { n: lv.n });
        if (tb) tb.textContent = tx(lv.title);
        if (ic){ var done = lv.items.filter(function(x){ return (A[x.id] || {}).completed > 0; }).length; ic.textContent = done + " / " + lv.items.length; }
      });
      if (LV){
        var un = document.getElementById("hUnitN"); if (un) un.textContent = t("level_n", { n: LV.n });
        var ut = document.getElementById("hUnitT"); if (ut) ut.textContent = tx(LV.title);
        var up = document.getElementById("hUnitP"); if (up) up.textContent = tx(LV.promise);
        var doneN = LV.items.filter(function(x){ return (A[x.id] || {}).completed > 0; }).length;
        var uc = document.getElementById("hUnitC"); if (uc) uc.textContent = t("done_of", { a: doneN, b: LV.items.length });
      }
      document.querySelectorAll("#hMap li").forEach(function(li){
        var cap = li.querySelector(".hh-cap"); if (!cap) return;
        var node = li.querySelector("[id^='node-']");
        var id = node && node.id && node.id.replace(/^node-/, "");
        var sm = cap.querySelector("small");
        if (sm){
          var srcN = sm.getAttribute("data-hh-en");
          if (!srcN){
            if (id && typeof V39_LEVELS !== "undefined"){
              V39_LEVELS.forEach(function(lv){ lv.items.forEach(function(x){ if (x.id === id) srcN = x.n; }); });
            }
            srcN = srcN || sm.textContent.trim();
            sm.setAttribute("data-hh-en", srcN);
          }
          sm.textContent = txLessonN(srcN);
        }
        var b = cap.querySelector("b");
        if (b && id && typeof V39_LEVELS !== "undefined"){
          var it;
          V39_LEVELS.forEach(function(lv){ lv.items.forEach(function(x){ if (x.id === id) it = x; }); });
          if (it && it.t) b.textContent = tx(it.t);
        }
        var em = cap.querySelector("em");
        if (em){
          var txt = em.textContent || "";
          if (/^Coming soon$|^Muy pronto$/.test(txt)) em.textContent = t("coming_soon");
          else if (/^Full course$|^Curso completo$/.test(txt)) em.textContent = t("full_course");
          else if (/^Done ·|^Listo ·/.test(txt)){
            var n = (txt.match(/(\d+)×/) || [])[1];
            if (n) em.textContent = t("done_times", { n: n });
          }
        }
        var tag = cap.querySelector(".hh-newtag"); if (tag) tag.textContent = t("new_tag");
        var bub = li.querySelector(".hh-bubble");
        if (bub){
          var bt = bub.textContent.trim();
          if (bt === "START" || bt === "EMPEZAR") bub.textContent = t("start_btn");
          else if (bt === "CONTINUE" || bt === "SEGUIR") bub.textContent = t("continue_btn");
          else if (bt === "PLAY AGAIN" || bt === "OTRA VEZ") bub.textContent = t("play_again_btn");
        }
      });
      var note = document.getElementById("hNote");
      if (note && typeof V39_LEVELS !== "undefined"){
        var nx = V39_LEVELS[lvN];
        note.textContent = nx ? t("next_level", { n: nx.n, title: tx(nx.title) }) : t("course_end");
      }
    }catch(e){}
  }
  function afterStep(){
    try{
      var stN = document.getElementById("stN");
      if (stN){
        var rawN = (typeof LESSONS !== "undefined" && typeof CUR !== "undefined" && LESSONS[CUR] && LESSONS[CUR].n) || stN.getAttribute("data-hh-en") || stN.textContent;
        stN.setAttribute("data-hh-en", rawN);
        stN.textContent = txLessonN(rawN);
      }
      var title = document.getElementById("stTitle");
      if (title){
        if (!title.getAttribute("data-hh-en")) title.setAttribute("data-hh-en", title.textContent.trim());
        /* prefer current LESSONS title (English source) */
        var src = (typeof LESSONS !== "undefined" && typeof CUR !== "undefined" && LESSONS[CUR] && LESSONS[CUR].title) || title.getAttribute("data-hh-en");
        title.setAttribute("data-hh-en", src);
        title.textContent = tx(src);
      }
      var intro = document.getElementById("stIntro");
      if (intro){
        var isrc = (typeof LESSONS !== "undefined" && typeof CUR !== "undefined" && LESSONS[CUR] && LESSONS[CUR].intro) || intro.getAttribute("data-hh-en") || intro.textContent;
        intro.setAttribute("data-hh-en", isrc);
        intro.textContent = tx(isrc);
      }
      document.querySelectorAll("#stParts .hh-sec").forEach(function(h){
        if (!h.getAttribute("data-hh-en")) h.setAttribute("data-hh-en", h.textContent.trim());
        h.textContent = tx(h.getAttribute("data-hh-en"));
      });
      document.querySelectorAll("#stParts .hh-part").forEach(function(b, i){
        var name = b.querySelector("b"), small = b.querySelector("small"), tr = b.querySelector(".hh40-trains");
        if (name){
          if (!name.getAttribute("data-hh-en")) name.setAttribute("data-hh-en", name.textContent.trim());
          name.textContent = tx(name.getAttribute("data-hh-en"));
        }
        if (small){
          var raw = small.getAttribute("data-hh-en") || small.textContent;
          /* rebuild status line from current part if possible */
          var p, done, next;
          try{
            var parts = (typeof LESSON !== "undefined") ? LESSON : [];
            /* map buttons skipping section headers: count preceding .hh-part */
            var idx = Array.prototype.indexOf.call(document.querySelectorAll("#stParts .hh-part"), b);
            p = parts[idx];
            done = typeof partDone === "function" && partDone(idx);
            next = !ST().completed && idx === ST().pos;
          }catch(e){}
          if (p){
            var sub = p.sub ? tx(p.sub) + "\n" : "";
            var st = done ? t("part_done") : next ? t("part_next") : t("part_tap");
            small.textContent = sub + st;
          } else {
            small.textContent = tx(raw);
          }
        }
        if (tr){
          var s = tr.getAttribute("data-hh-en") || tr.textContent.replace(/^Trains:\s*|^Practica:\s*/, "");
          tr.setAttribute("data-hh-en", s);
          tr.textContent = t("trains", { s: tx(s) });
        }
      });
      var gb = document.getElementById("stGo");
      if (gb && typeof ST === "function" && typeof LESSON !== "undefined"){
        var mid = !ST().completed && ST().pos > 0 && LESSON[ST().pos];
        var main = gb.querySelector(".hh62-gomain");
        var sub2 = gb.querySelector(".hh62-gosub");
        if (main) main.textContent = ST().completed ? t("play_whole") : mid ? t("continue_left") : t("start_lesson");
        if (sub2 && mid) sub2.textContent = t("next_part", { name: tx(LESSON[ST().pos].name) });
      }
      translateTableHead();
    }catch(e){}
  }
  function afterCardOrEmbed(){
    try{
      if (typeof L === "undefined" || !L || typeof LESSON === "undefined") return;
      var p = LESSON[L.pos]; if (!p) return;
      var eName = document.getElementById("eName"); if (eName) eName.textContent = tx(p.name);
      var eHow = document.getElementById("eHow"); if (eHow) eHow.textContent = tx(p.how || "");
      var pName = document.getElementById("pName"); if (pName) pName.textContent = tx(p.name);
      var pHow = document.getElementById("pHow"); if (pHow) pHow.textContent = tx(p.how || "");
      var pSec = document.getElementById("pSec"); if (pSec && p.sec) pSec.textContent = tx(p.sec);
      var lCard = document.getElementById("lCard");
      if (lCard){ var h = lCard.querySelector("h2"); if (h) h.textContent = tx(p.name); }
      var lGo = document.getElementById("lGo");
      if (lGo) lGo.textContent = p.type === "soon" ? t("continue") : t("go");
      /* food / have / qw headings inside the page */
      document.querySelectorAll("#pBody h3, #pBody .hh40-note, #pBody .hh40-box p").forEach(function(el){
        if (el.closest(".hh40-row")) return;
        if (!el.getAttribute("data-hh-en")) el.setAttribute("data-hh-en", el.textContent);
        el.textContent = tx(el.getAttribute("data-hh-en"));
      });
      document.querySelectorAll("#pBody .hh40-en").forEach(function(el){
        if (el.getAttribute("data-hh-skip")) return;
        var row = el.closest(".hh40-row");
        var lat = row && row.querySelector(".hh40-lat");
        if (!el.getAttribute("data-hh-en")) el.setAttribute("data-hh-en", el.textContent);
        el.textContent = gloss(el.getAttribute("data-hh-en"), lat ? lat.textContent : "");
      });
    }catch(e){}
  }

  function hookPaints(){
    function wrap(name, after){
      try{
        var orig = window[name];
        if (typeof orig !== "function" || orig._hhI18n) return;
        var w = function(){
          var r = orig.apply(this, arguments);
          try{ if (!wrapping){ applyChrome(); after && after(); } }catch(e){}
          return r;
        };
        w._hhI18n = 1;
        window[name] = w;
        /* also assign bare name if it was a function declaration already on window */
      }catch(e){}
    }
    wrap("paintHome", afterHome);
    try{
      if (typeof window.openStep === "function" && !window.openStep._hhI18n){
        var _os = window.openStep;
        window.openStep = function(){
          var r = _os.apply(this, arguments);
          Promise.resolve(r).then(function(){ try{ afterStep(); applyChrome(); }catch(e){} });
          return r;
        };
        window.openStep._hhI18n = 1;
      }
    }catch(e){}
    wrap("paintPronTable", translateTableHead);
    wrap("paintToTable", translateTableHead);
    wrap("paintWords", translateTableHead);
    wrap("paintConj", translateTableHead);
    wrap("renderCard", afterCardOrEmbed);
    wrap("renderEmbed", afterCardOrEmbed);
    wrap("hh40Render", afterCardOrEmbed);
    wrap("hh40Food", afterCardOrEmbed);
    wrap("hh40Adj", afterCardOrEmbed);
    try{
      if (typeof applyTr === "function" && !applyTr._hhI18n){
        var _tr = applyTr;
        window.applyTr = function(){ var r = _tr.apply(this, arguments); try{ applyChrome(); }catch(e){} return r; };
        window.applyTr._hhI18n = 1;
      }
    }catch(e){}
    try{
      if (typeof hh40ApplyHe === "function" && !hh40ApplyHe._hhI18n){
        var _he = hh40ApplyHe;
        window.hh40ApplyHe = function(){ var r = _he.apply(this, arguments); try{ applyChrome(); }catch(e){} return r; };
        window.hh40ApplyHe._hhI18n = 1;
      }
    }catch(e){}
    try{
      if (typeof hh40Row === "function" && !hh40Row._hhI18n){
        var _row = hh40Row;
        window.hh40Row = function(o){
          if (o && o.en){ o = Object.assign({}, o, { en: gloss(o.en, o.tr) }); }
          return _row.call(this, o);
        };
        window.hh40Row._hhI18n = 1;
      }
    }catch(e){}
    try{
      if (typeof hh40FoodBox === "function" && !hh40FoodBox._hhI18n){
        var _box = hh40FoodBox;
        window.hh40FoodBox = function(list, title){
          return _box.call(this, list, title ? tx(title) : title);
        };
        window.hh40FoodBox._hhI18n = 1;
      }
    }catch(e){}
    try{
      if (typeof hh40HeToggle === "function" && !hh40HeToggle._hhI18n){
        var _tog = hh40HeToggle;
        window.hh40HeToggle = function(){
          var b = _tog.apply(this, arguments);
          try{
            var on = !!(typeof A !== "undefined" && A && A.showHe);
            b.textContent = on ? t("hide_he") : t("show_he");
          }catch(e){}
          return b;
        };
        window.hh40HeToggle._hhI18n = 1;
      }
    }catch(e){}
  }

  function visible(id){ var e = document.getElementById(id); return e && !e.hidden; }
  function refreshScreens(){
    applyLessonCopy();
    applyChrome();
    paintToggles();
    wrapping = false;
    try{
      if (visible("sHome") && typeof paintHome === "function") paintHome();
      if (visible("sStep") && typeof openStep === "function" && typeof CUR !== "undefined") openStep(CUR);
      if (visible("sLesson") && typeof renderCard === "function") renderCard();
      if (visible("sEmbed") && typeof L !== "undefined" && L && typeof LESSON !== "undefined" && typeof renderEmbed === "function"){
        afterCardOrEmbed();
      }
      if (visible("sPage") && typeof L !== "undefined" && L && typeof LESSON !== "undefined" && typeof hh40Render === "function"){
        var body = document.getElementById("pBody");
        if (body){ body.innerHTML = ""; hh40Render(LESSON[L.pos]); }
        afterCardOrEmbed();
      }
      if (visible("sOnb")) applyOnbCopy();
      if (visible("sStep")) afterStep();
    }catch(e){}
    maybeKhNote();
  }

  function setLang(l){
    if (l !== "en" && l !== "es") return;
    if (lang === l){ paintToggles(); applyChrome(); return; }
    lang = l;
    try{ localStorage.setItem(KEY, lang); }catch(e){}
    applyLessonCopy();
    paintToggles();
    refreshScreens();
    listeners.forEach(function(fn){ try{ fn(lang); }catch(err){} });
    maybeKhNote();
  }

  var NOTE_KEY = "hh-es-kh-note";
  function khSeen(){ try{ return localStorage.getItem(NOTE_KEY) === "1"; }catch(e){ return false; } }
  function markKhSeen(){ try{ localStorage.setItem(NOTE_KEY, "1"); }catch(e){} }
  function dismissKhNote(){
    markKhSeen();
    var wrap = document.getElementById("hhKhNoteWrap"); if (wrap) wrap.remove();
    document.querySelectorAll(".hh-kh-note").forEach(function(n){ n.remove(); });
  }
  function khNoteEl(){
    var box = document.createElement("div");
    box.className = "v64-note hh-kh-note";
    box.setAttribute("role", "note");
    var p = document.createElement("p");
    p.textContent = t("kh_note");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hh-kh-note-ok";
    btn.textContent = t("kh_note_ok");
    btn.addEventListener("click", function(e){
      e.preventDefault(); e.stopPropagation();
      try{ sfx("tap"); }catch(err){}
      dismissKhNote();
    });
    box.append(p, btn);
    return box;
  }
  function maybeKhNote(){
    if (lang !== "es" || khSeen()){
      var leftover = document.getElementById("hhKhNoteWrap"); if (leftover) leftover.remove();
      document.querySelectorAll(".hh-kh-note").forEach(function(n){ n.remove(); });
      return;
    }
    var key = document.querySelector("#v64pass .v64-key");
    if (key){
      var wrap = document.getElementById("hhKhNoteWrap"); if (wrap) wrap.remove();
      if (!key.querySelector(".hh-kh-note")){
        var note = khNoteEl();
        var grid = key.querySelector(".v64-kgrid");
        if (grid) key.insertBefore(note, grid);
        else key.append(note);
      }
      return;
    }
    if (document.getElementById("hhKhNoteWrap")) return;
    var wrap = document.createElement("div");
    wrap.id = "hhKhNoteWrap";
    wrap.className = "hh-kh-note-wrap";
    wrap.addEventListener("click", function(e){ if (e.target === wrap) dismissKhNote(); });
    wrap.append(khNoteEl());
    document.body.append(wrap);
  }

  window.HH_I18N = {
    t: t,
    tx: tx,
    gloss: gloss,
    lang: function(){ return lang; },
    set: setLang,
    on: function(fn){ listeners.push(fn); },
    country: country,
    applyLessonCopy: applyLessonCopy,
    applyChrome: applyChrome,
    mount: mount,
    maybeKhNote: maybeKhNote,
    dismissKhNote: dismissKhNote,
    strings: STR
  };
  function boot(){
    hookPaints();
    hookKeyDeco();
    mount();
    applyLessonCopy();
    applyChrome();
    maybeKhNote();
    if (visible("sHome")) afterHome();
    if (visible("sStep")) afterStep();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
