/**
 * Cipher Detective — shared puzzle engine (used by index.html, the game, and worksheet.html,
 * the printable worksheet generator). Classic script: defines the global `ENGINE`.
 *
 * The engine holds the logic only. All user-facing text lives in strings.js, which registers
 * one dictionary per language in ENGINE.TEXT (see textFor()).
 *
 * Every language has its own alphabet, message bank and key words (see ALPHABETS / BANK):
 *   en  A–Z (26)          pl  A Ą B … Ź Ż (32)        uk  А Б … Ю Я (33)        vi  A Ă Â … X Y (29)
 *   fr  A–Z (26, messages written without accents: É → E, Ç → C)
 *   it  A B C … U V Z (21: the Italian school alphabet, no J K W X Y; messages without accents: VENERDÌ → VENERDI)
 *   es  A B … N Ñ O … Z (27: Ñ is a letter after N; messages without accents: Á → A, Ü → U)
 * Letters are indexed 0 … n−1 in alphabet order. Characters outside the alphabet (spaces) pass
 * through unchanged; `i` (the key index for Vigenère/Beaufort) counts letters only.
 * The "ROT13" cipher is the half-alphabet rotation: shift = floor(n / 2)
 * (en 13, pl 16, uk 16, vi 14, fr 13, it 10, es 13).
 */
const ENGINE = (() => {
  const mod = (n, m) => ((n % m) + m) % m;
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];
  /** Modular inverse of a mod n (a and n coprime). */
  function modInverse(a, n) {
    let [r0, r1, t0, t1] = [n, mod(a, n), 0, 1];
    while (r1) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [t0, t1] = [t1, t0 - q * t1]; }
    if (r0 !== 1) throw new Error(`${a} has no inverse mod ${n}`);
    return mod(t0, n);
  }

  // ---------- alphabets ----------
  const ALPHABETS = {
    en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    pl: 'AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ',
    uk: 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ',
    vi: 'AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY',
    fr: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    it: 'ABCDEFGHILMNOPQRSTUVZ',
    es: 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',
  };
  const ALPHA = {};
  for (const [lang, str] of Object.entries(ALPHABETS)) {
    const letters = [...str.normalize('NFC')];
    const index = new Map(letters.map((ch, i) => [ch, i]));
    const n = letters.length;
    ALPHA[lang] = {
      lang, letters, index, n,
      half: Math.floor(n / 2),                                                  // the ROT shift
      affineA: [3, 5, 7, 11, 2, 4, 13, 9].filter(a => a < n && gcd(a, n) === 1).slice(0, 4),
      has: ch => index.has(ch),
      idx: ch => index.get(ch),
      at: i => letters[mod(i, n)],
    };
  }
  const alphabet = lang => ALPHA[lang] || ALPHA.en;

  /** Apply fn(letterIndex, letterCounter) to every letter of text; everything else unchanged. */
  function mapLetters(text, fn, A) {
    let i = 0, out = '';
    for (const ch of String(text).normalize('NFC').toUpperCase()) {
      if (A.has(ch)) { out += A.at(fn(A.idx(ch), i)); i++; }
      else out += ch;
    }
    return out;
  }

  // ---------- message banks (short, positive, kid-safe: 3–6 words, max 30 characters) ----------
  const BANK = {
    en: {
      keys: ['KEY','CAT','DOG','SUN','FUN','SPY','HAT','MAP','BOX','RED','SKY','OWL','BEE','FOX',
             'BLUE','STAR','MOON','LION','FROG','TREE','FISH','BEAR','CODE','BIRD','SHIP','GOLD','KITE','DUCK'],
      messages: [
        'MEET AT THE TREEHOUSE', 'THE CAKE IS READY', 'LOOK UNDER THE BED', 'YOU ARE A SUPER SPY',
        'PIZZA FOR DINNER TONIGHT', 'THE DOG LIKES TO DANCE', 'FIND THE HIDDEN KEY', 'GOOD JOB DETECTIVE',
        'MY CAT CAN JUMP HIGH', 'RACE YOU TO THE PARK', 'THE MAP IS IN THE BOX', 'BRING YOUR BLUE HAT',
        'HAPPY BIRTHDAY TO YOU', 'THE SUN IS SHINING', 'I LOVE ICE CREAM', 'LET US BUILD A FORT',
        'THE ROBOT SAYS HELLO', 'SECRET CLUB MEETS AT NOON', 'WATCH OUT FOR THE PUDDLE', 'THE PIRATE LOST HIS HAT',
        'COOKIES ARE IN THE JAR', 'MEET ME BY THE SWINGS', 'THE TREASURE IS NEAR', 'PACK YOUR SWIM SUIT',
        'THE OWL HOOTS AT NIGHT', 'WE WON THE BIG GAME', 'THE FROG CAN SING', 'YOUR CLUE IS THE RED DOOR',
        'CHECK THE MAIL BOX', 'THE PARTY STARTS AT FOUR', 'GRANDMA BAKED A PIE', 'THE MOON IS FULL TONIGHT',
        'LETS GO FLY A KITE', 'THE BUS COMES AT EIGHT', 'HIGH FIVE FOR YOU', 'THE PUPPY FOUND A SOCK',
        'TURN LEFT AT THE OAK TREE', 'DRAW A DRAGON WITH WINGS', 'THE SNOW IS PERFECT TODAY', 'YOU CRACKED THE CODE',
        'BEST FRIENDS FOREVER', 'THE GARDEN HAS A GNOME', 'HOT COCOA WITH MARSHMALLOWS', 'THE ZOO OPENS AT TEN',
        'THE PRIZE IS IN THE SHED', 'LOOK BEHIND THE BIG ROCK', 'THE CLASS TRIP IS FRIDAY', 'WEAR YOUR RAIN BOOTS',
        'THE FOX JUMPED THE FENCE', 'TEA PARTY IN THE GARDEN', 'YOU ARE A CODE MASTER', 'FEED THE FISH AT NOON',
        'THE TRAIN LEAVES AT NINE', 'MY BIKE IS BRIGHT GREEN', 'THE KITTEN LIKES BOXES', 'JUMP IN THE LEAF PILE',
        'THE RIVER IS COLD', 'WELL DONE YOUNG SPY', 'THE LIBRARY HAS NEW BOOKS', 'STARS SHINE AT NIGHT',
      ],
      words: 'A AT ARE BAKED BED BEHIND BEST BIG BIKE BIRTHDAY BOOKS BOOTS BOX BOXES BRIGHT BRING BLUE BUILD BUS BY CAKE CAN CAT CHECK CLASS CLUB CLUE COCOA CODE COLD COMES COOKIES CRACKED CREAM DANCE DETECTIVE DINNER DOG DONE DOOR DRAGON DRAW EIGHT FEED FENCE FIND FISH FIVE FLY FOR FOREVER FORT FOUND FOUR FOX FRIDAY FRIENDS FROG FULL GAME GARDEN GNOME GO GOOD GRANDMA GREEN HAPPY HAS HAT HELLO HIDDEN HIGH HIS HOOTS HOT I ICE IN IS JAR JOB JUMP JUMPED KEY KITE KITTEN LEAF LEAVES LEFT LET LETS LIBRARY LIKES LOOK LOST LOVE MAIL MAP MARSHMALLOWS MASTER ME MEET MEETS MOON MY NEAR NEW NIGHT NINE NOON OAK OPENS OUT OWL PACK PARK PARTY PERFECT PIE PILE PIRATE PIZZA PRIZE PUDDLE PUPPY RACE RAIN READY RED RIVER ROBOT ROCK SAYS SECRET SHED SHINE SHINING SING SNOW SOCK SPY STARS STARTS SUIT SUN SUPER SWIM SWINGS TEA TEN THE TO TODAY TONIGHT TRAIN TREASURE TREE TREEHOUSE TRIP TURN UNDER US WATCH WE WEAR WELL WINGS WITH WON YOU YOUNG YOUR ZOO',
    },
    pl: {
      keys: ['KOT','PIES','DOM','LAS','LEW','SOWA','GRA','MAPA','KOD','NOC','LIS','ŻABA','RYBA','MYSZ','JEŻ','LUPA','WILK','SŁOŃ','BÓBR','KRAB'],
      messages: [
        'SPOTKAJMY SIĘ W PARKU', 'TORT JEST GOTOWY', 'ZAJRZYJ POD ŁÓŻKO', 'JESTEŚ SUPER SZPIEGIEM',
        'PIZZA NA KOLACJĘ', 'PIES LUBI TAŃCZYĆ', 'ZNAJDŹ UKRYTY KLUCZ', 'BRAWO MŁODY DETEKTYWIE',
        'MÓJ KOT SKACZE WYSOKO', 'WYŚCIG DO PARKU', 'MAPA JEST W PUDEŁKU', 'WEŹ SWOJĄ NIEBIESKĄ CZAPKĘ',
        'STO LAT DLA CIEBIE', 'SŁOŃCE ŚWIECI DZIŚ', 'UWIELBIAM LODY TRUSKAWKOWE', 'ZBUDUJMY WIELKĄ BAZĘ',
        'ROBOT MÓWI CZEŚĆ', 'TAJNY KLUB O DWUNASTEJ', 'UWAŻAJ NA KAŁUŻĘ', 'PIRAT ZGUBIŁ KAPELUSZ',
        'CIASTKA SĄ W SŁOIKU', 'CZEKAM PRZY HUŚTAWKACH', 'SKARB JEST BLISKO', 'SPAKUJ STRÓJ KĄPIELOWY',
        'SOWA HUKA W NOCY', 'WYGRALIŚMY WIELKI MECZ', 'ŻABA UMIE ŚPIEWAĆ', 'WSKAZÓWKA TO CZERWONE DRZWI',
        'SPRAWDŹ SKRZYNKĘ NA LISTY', 'IMPREZA ZACZYNA SIĘ O CZWARTEJ', 'BABCIA UPIEKŁA CIASTO', 'DZIŚ JEST PEŁNIA KSIĘŻYCA',
        'PUŚĆMY RAZEM LATAWCA', 'AUTOBUS JEDZIE O ÓSMEJ', 'PIĄTKA DLA CIEBIE', 'SZCZENIAK ZNALAZŁ SKARPETKĘ',
        'SKRĘĆ W LEWO PRZY DĘBIE', 'NARYSUJ SMOKA ZE SKRZYDŁAMI', 'ŚNIEG JEST DZIŚ IDEALNY', 'SZYFR ZOSTAŁ ZŁAMANY',
        'NAJLEPSI PRZYJACIELE NA ZAWSZE', 'W OGRODZIE MIESZKA KRASNAL', 'GORĄCE KAKAO Z PIANKAMI', 'ZOO OTWIERA SIĘ O DZIESIĄTEJ',
        'NAGRODA JEST W SZOPIE', 'ZAJRZYJ ZA WIELKI KAMIEŃ', 'WYCIECZKA JEST W PIĄTEK', 'ZAŁÓŻ KALOSZE NA DESZCZ',
        'LIS PRZESKOCZYŁ PŁOT', 'HERBATKA W OGRODZIE', 'JESTEŚ MISTRZEM SZYFRÓW', 'NAKARM RYBKI W POŁUDNIE',
        'POCIĄG ODJEŻDŻA O DZIEWIĄTEJ', 'MÓJ ROWER JEST ZIELONY', 'KOTEK LUBI PUDEŁKA', 'SKACZ W STERTĘ LIŚCI',
        'RZEKA JEST ZIMNA', 'DOBRA ROBOTA MŁODY SZPIEGU', 'W BIBLIOTECE SĄ NOWE KSIĄŻKI', 'GWIAZDY ŚWIECĄ W NOCY',
      ],
      words: 'AUTOBUS BABCIA BAZĘ BIBLIOTECE BLISKO BRAWO CIASTKA CIASTO CIEBIE CZAPKĘ CZEKAM CZERWONE CZEŚĆ CZWARTEJ DESZCZ DETEKTYWIE DĘBIE DLA DO DOBRA DRZWI DWUNASTEJ DZIESIĄTEJ DZIEWIĄTEJ DZIŚ GORĄCE GOTOWY GWIAZDY HERBATKA HUKA HUŚTAWKACH IDEALNY IMPREZA JEDZIE JEST JESTEŚ KAKAO KALOSZE KAMIEŃ KAPELUSZ KAŁUŻĘ KLUB KLUCZ KOLACJĘ KOT KOTEK KRASNAL KSIĄŻKI KSIĘŻYCA LAT LATAWCA LEWO LIS LISTY LIŚCI LODY LUBI MAPA MECZ MIESZKA MISTRZEM MŁODY MÓJ MÓWI NA NAGRODA NAJLEPSI NAKARM NARYSUJ NIEBIESKĄ NOCY NOWE O ODJEŻDŻA OGRODZIE OTWIERA PARKU PEŁNIA PIANKAMI PIES PIRAT PIZZA PIĄTEK PIĄTKA POCIĄG POD POŁUDNIE PRZESKOCZYŁ PRZY PRZYJACIELE PUDEŁKA PUDEŁKU PUŚĆMY PŁOT RAZEM ROBOT ROBOTA ROWER RYBKI RZEKA SIĘ SKACZ SKACZE SKARB SKARPETKĘ SKRZYDŁAMI SKRZYNKĘ SKRĘĆ SMOKA SOWA SPAKUJ SPOTKAJMY SPRAWDŹ STERTĘ STO STRÓJ SUPER SWOJĄ SZCZENIAK SZOPIE SZPIEGIEM SZPIEGU SZYFR SZYFRÓW SĄ SŁOIKU SŁOŃCE TAJNY TAŃCZYĆ TO TORT TRUSKAWKOWE UKRYTY UMIE UPIEKŁA UWAŻAJ UWIELBIAM W WEŹ WIELKI WIELKĄ WSKAZÓWKA WYCIECZKA WYGRALIŚMY WYSOKO WYŚCIG Z ZA ZACZYNA ZAJRZYJ ZAWSZE ZAŁÓŻ ZBUDUJMY ZE ZGUBIŁ ZIELONY ZIMNA ZNAJDŹ ZNALAZŁ ZOO ZOSTAŁ ZŁAMANY ÓSMEJ ĆWIERĆ ŁÓŻKO ŚNIEG ŚPIEWAĆ ŚWIECI ŚWIECĄ ŻABA KĄPIELOWY',
    },
    uk: {
      keys: ['КІТ','ПЕС','ДІМ','ЛІС','ЛЕВ','СОВА','ГРА','КОД','НІЧ','РИБА','ЖАБА','КРАБ','ВОВК','ЛИС','МАПА','СЛОН','ЇЖАК','КЛЮЧ','ШИФР','ЗОРЯ'],
      messages: [
        'ЗУСТРІНЕМОСЯ В ПАРКУ', 'ТОРТ УЖЕ ГОТОВИЙ', 'ПОДИВИСЬ ПІД ЛІЖКО', 'ТИ СУПЕР ШПИГУН',
        'ПІЦА НА ВЕЧЕРЮ', 'ПЕС ЛЮБИТЬ ТАНЦЮВАТИ', 'ЗНАЙДИ СХОВАНИЙ КЛЮЧ', 'МОЛОДЕЦЬ ЮНИЙ ДЕТЕКТИВ',
        'МІЙ КІТ СТРИБАЄ ВИСОКО', 'НАВИПЕРЕДКИ ДО ПАРКУ', 'МАПА ЛЕЖИТЬ У КОРОБЦІ', 'ВІЗЬМИ СИНЮ ШАПКУ',
        'З ДНЕМ НАРОДЖЕННЯ ТЕБЕ', 'СОНЦЕ СЬОГОДНІ СЯЄ', 'Я ЛЮБЛЮ МОРОЗИВО', 'ЗБУДУЙМО ВЕЛИКУ ФОРТЕЦЮ',
        'РОБОТ КАЖЕ ПРИВІТ', 'ТАЄМНИЙ КЛУБ ОПІВДНІ', 'ОБЕРЕЖНО ВЕЛИКА КАЛЮЖА', 'ПІРАТ ЗАГУБИВ КАПЕЛЮХ',
        'ПЕЧИВО У БАНЦІ', 'ЧЕКАЮ БІЛЯ ГОЙДАЛКИ', 'СКАРБ ЗОВСІМ БЛИЗЬКО', 'СПАКУЙ КУПАЛЬНИЙ КОСТЮМ',
        'СОВА КРИЧИТЬ УНОЧІ', 'МИ ВИГРАЛИ ВЕЛИКУ ГРУ', 'ЖАБА ВМІЄ СПІВАТИ', 'ПІДКАЗКА ЧЕРВОНІ ДВЕРІ',
        'ПЕРЕВІР ПОШТОВУ СКРИНЬКУ', 'СВЯТО ПОЧИНАЄТЬСЯ О ЧЕТВЕРТІЙ', 'БАБУСЯ СПЕКЛА ПИРІГ', 'СЬОГОДНІ ПОВНИЙ МІСЯЦЬ',
        'ЗАПУСТИМО ПОВІТРЯНОГО ЗМІЯ', 'АВТОБУС ЇДЕ О ВОСЬМІЙ', 'ПЛЕСКАЮ ТОБІ В ДОЛОНІ', 'ЦУЦЕНЯ ЗНАЙШЛО ШКАРПЕТКУ',
        'ПОВЕРНИ ЛІВОРУЧ БІЛЯ ДУБА', 'НАМАЛЮЙ ДРАКОНА З КРИЛАМИ', 'СНІГ СЬОГОДНІ ЧУДОВИЙ', 'ШИФР РОЗГАДАНО ВІРНО',
        'НАЙКРАЩІ ДРУЗІ НАЗАВЖДИ', 'У САДКУ ЖИВЕ ГНОМ', 'ГАРЯЧЕ КАКАО З ЗЕФІРОМ', 'ЗООПАРК ВІДКРИТО О ДЕСЯТІЙ',
        'ПРИЗ ЛЕЖИТЬ У САРАЇ', 'ЗАЗИРНИ ЗА ВЕЛИКИЙ КАМІНЬ', 'ПОДОРОЖ КЛАСОМ У СУБОТУ', 'ВЗУЙ ГУМОВІ ЧОБОТИ',
        'ЛИС ПЕРЕСТРИБНУВ ПАРКАН', 'ЧАЮВАННЯ В САДКУ', 'ТИ МАЙСТЕР ШИФРІВ', 'НАГОДУЙ РИБОК ОПІВДНІ',
        'ПОТЯГ РУШАЄ О ШОСТІЙ', 'МІЙ ВЕЛОСИПЕД ЗЕЛЕНИЙ', 'КОШЕНЯ ЛЮБИТЬ КОРОБКИ', 'СТРИБНИ В КУПУ ЛИСТЯ',
        'РІЧКА ДУЖЕ ХОЛОДНА', 'МОЛОДЕЦЬ ЮНИЙ ШПИГУН', 'У БІБЛІОТЕЦІ НОВІ КНИЖКИ', 'ЗОРІ СЯЮТЬ УНОЧІ',
      ],
      words: 'АВТОБУС БАБУСЯ БАНЦІ БІБЛІОТЕЦІ БІЛЯ БЛИЗЬКО В ВЕЛИКА ВЕЛИКИЙ ВЕЛИКУ ВЕЛОСИПЕД ВЕЧЕРЮ ВЗУЙ ВИГРАЛИ ВИСОКО ВІДКРИТО ВІЗЬМИ ВІРНО ВМІЄ ВОСЬМІЙ ГАРЯЧЕ ГНОМ ГОЙДАЛКИ ГОТОВИЙ ГРУ ГУМОВІ ДВЕРІ ДЕСЯТІЙ ДЕТЕКТИВ ДНЕМ ДО ДОЛОНІ ДРАКОНА ДРУЗІ ДУБА ДУЖЕ ЖАБА ЖИВЕ З ЗА ЗАГУБИВ ЗАЗИРНИ ЗАПУСТИМО ЗБУДУЙМО ЗЕЛЕНИЙ ЗЕФІРОМ ЗМІЯ ЗНАЙДИ ЗНАЙШЛО ЗОВСІМ ЗООПАРК ЗОРІ ЗУСТРІНЕМОСЯ КАЖЕ КАКАО КАЛЮЖА КАМІНЬ КАПЕЛЮХ КІТ КЛАСОМ КЛУБ КЛЮЧ КНИЖКИ КОРОБКИ КОРОБЦІ КОСТЮМ КОШЕНЯ КРИЛАМИ КРИЧИТЬ КУПАЛЬНИЙ КУПУ ЛЕЖИТЬ ЛИС ЛИСТЯ ЛІВОРУЧ ЛІЖКО ЛЮБИТЬ ЛЮБЛЮ МАЙСТЕР МАПА МИ МІЙ МІСЯЦЬ МОЛОДЕЦЬ МОРОЗИВО НА НАВИПЕРЕДКИ НАГОДУЙ НАЗАВЖДИ НАЙКРАЩІ НАМАЛЮЙ НАРОДЖЕННЯ НОВІ О ОБЕРЕЖНО ОПІВДНІ ПАРКАН ПАРКУ ПЕРЕВІР ПЕРЕСТРИБНУВ ПЕС ПЕЧИВО ПИРІГ ПІД ПІДКАЗКА ПІРАТ ПІЦА ПЛЕСКАЮ ПОВЕРНИ ПОВІТРЯНОГО ПОВНИЙ ПОДИВИСЬ ПОДОРОЖ ПОТЯГ ПОЧИНАЄТЬСЯ ПОШТОВУ ПРИВІТ ПРИЗ РИБОК РОБОТ РОЗГАДАНО РУШАЄ РІЧКА САДКУ САРАЇ СВЯТО СИНЮ СКАРБ СКРИНЬКУ СЛОН СНІГ СОВА СОНЦЕ СПАКУЙ СПЕКЛА СПІВАТИ СТРИБАЄ СТРИБНИ СУБОТУ СУПЕР СХОВАНИЙ СЬОГОДНІ СЯЄ СЯЮТЬ ТАНЦЮВАТИ ТАЄМНИЙ ТЕБЕ ТИ ТОБІ ТОРТ У УЖЕ УНОЧІ ФОРТЕЦЮ ХОЛОДНА ЦУЦЕНЯ ЧАЮВАННЯ ЧЕКАЮ ЧЕРВОНІ ЧЕТВЕРТІЙ ЧОБОТИ ЧУДОВИЙ ШАПКУ ШИФР ШИФРІВ ШКАРПЕТКУ ШОСТІЙ ШПИГУН Ю ЮНИЙ Я ЇДЕ',
    },
    vi: {
      keys: ['MEO','CHO','SAO','HOA','MƯA','CÂY','THO','VOI','RUA','NAI','SOI','ĐEN','SACH','BIÊN','TRAI','NĂNG','BONG','CHIM','HÔM','VUI'],
      messages: [
        'GĂP NHAU Ơ NHA CÂY', 'BANH ĐA SĂN SANG', 'NHIN DƯƠI GÂM GIƯƠNG', 'BAN LA SIÊU ĐIÊP VIÊN',
        'TÔI NAY ĂN PHƠ', 'CHO THICH NHAY MUA', 'TIM CHIA KHOA BI MÂT', 'THAM TƯ NHI GIOI LĂM',
        'MEO TÔI NHAY RÂT CAO', 'ĐUA RA CÔNG VIÊN NAO', 'BAN ĐÔ Ơ TRONG HÔP', 'MANG MU XANH CUA BAN',
        'CHUC MƯNG SINH NHÂT BAN', 'HÔM NAY TRƠI NĂNG ĐEP', 'TÔI THICH ĂN KEM', 'CUNG XÂY PHAO ĐAI NAO',
        'ROBOT NOI XIN CHAO', 'CÂU LAC BÔ HOP LUC TRƯA', 'COI CHƯNG VUNG NƯƠC', 'HAI TĂC LAM MÂT MU',
        'BANH QUY Ơ TRONG LO', 'GĂP TÔI Ơ XICH ĐU', 'KHO BAU Ơ RÂT GÂN', 'MANG ĐÔ BƠI ĐI NHE',
        'CU KÊU LUC ĐÊM', 'CHUNG TA ĐA THĂNG', 'ÊCH BIÊT HAT', 'MANH MÔI LA CƯA ĐO',
        'KIÊM TRA HÔP THƯ', 'TIÊC BĂT ĐÂU LUC BÔN GIƠ', 'BA NƯƠNG BANH NGON', 'ĐÊM NAY TRĂNG TRON',
        'CUNG ĐI THA DIÊU NAO', 'XE BUYT ĐÊN LUC TAM GIƠ', 'ĐÂP TAY NAO BAN ƠI', 'CUN CON TIM THÂY CHIÊC TÂT',
        'RE TRAI Ơ CÂY SÔI', 'VE MÔT CON RÔNG CO CANH', 'HÔM NAY TUYÊT RÂT ĐEP', 'BAN ĐA GIAI ĐƯƠC MÂT MA',
        'BAN THÂN MAI MAI', 'TRONG VƯƠN CO CHU LUN', 'CACAO NONG VƠI KEO DEO', 'SƠ THU MƠ LUC MƯƠI GIƠ',
        'PHÂN THƯƠNG Ơ TRONG KHO', 'NHIN SAU TANG ĐA LƠN', 'LƠP ĐI CHƠI VAO THƯ SAU', 'MANG UNG ĐI MƯA NHE',
        'CAO NHAY QUA HANG RAO', 'TIÊC TRA TRONG VƯƠN', 'BAN LA BÂC THÂY MÂT MA', 'CHO CA ĂN LUC TRƯA',
        'TAU RƠI GA LUC CHIN GIƠ', 'XE ĐAP TÔI MAU XANH LA', 'MEO CON THICH CAI HÔP', 'NHAY VAO ĐÔNG LA NAO',
        'NƯƠC SÔNG RÂT LANH', 'GIOI LĂM ĐIÊP VIÊN NHI', 'THƯ VIÊN CO SACH MƠI', 'SAO SANG LUC ĐÊM',
      ],
      words: 'BA BAN BANH BAU BI BIÊT BONG BÂC BÂU BĂT BÔ BÔN BƠI CA CACAO CAI CANH CAO CHAO CHI CHIA CHIÊC CHIN CHO CHU CHUC CHUNG CHƠI CHƯNG CO COI CON CU CUA CUN CUNG CÂU CÂY CÔNG CƯA DEO DIÊU DƯƠI GA GIAI GIOI GIƠ GIƯƠNG GÂM GÂN GĂP HAI HANG HAT HOA HOP HÔM HÔP KEM KEO KHO KHOA KIÊM KÊU LA LAC LAM LANH LO LUC LUN LĂM LƠN LƠP MA MAI MANG MANH MAU MEO MU MUA MÂT MÔI MÔT MƠ MƠI MƯA MƯNG MƯƠI NAI NAO NAY NGON NHA NHAU NHAY NHE NHI NHIN NHÂT NOI NONG NƯƠC NƯƠNG NĂNG PHAO PHÂN PHƠ QUA QUY RA RAO RE ROBOT RUA RÂT RÔNG RƠI SACH SANG SAO SAU SINH SIÊU SOI SÔI SÔNG SĂN SƠ TA TAM TANG TAU TAY THA THAM THANG THICH THO THU THÂN THÂY THĂNG THƯ THƯƠNG TIM TIÊC TRA TRAI TRON TRONG TRĂNG TRƠI TRƯA TUYÊT TÂT TÔI TƯ UNG VAO VE VIÊN VOI VUI VUNG VƠI VƯƠN XANH XE XICH XIN XÂY ĐA ĐAI ĐAP ĐEN ĐEP ĐI ĐO ĐU ĐUA ĐÂP ĐÂU ĐÊM ĐÊN ĐIÊP ĐÔ ĐÔNG ĐƯƠC ÊCH Ơ ƠI ĂN TĂC BUYT',
    },
    fr: {   // written without accents (like capitals in many French puzzles) and without apostrophes
      keys: ['CHAT','LOUP','OURS','LION','MER','CLE','CODE','NUIT','LUNE','BLEU','VERT','ROSE','JEU','FEU','MIEL','NID','CERF','COQ','SOL','ROI'],
      messages: [
        'ON SE VOIT AU PARC', 'LE GATEAU EST PRET', 'REGARDE SOUS LE LIT', 'TU ES UN SUPER ESPION',
        'PIZZA POUR LE DINER', 'LE CHIEN AIME DANSER', 'TROUVE LA CLE CACHEE', 'BRAVO JEUNE DETECTIVE',
        'MON CHAT SAUTE TRES HAUT', 'COURONS VERS LE PARC', 'LA CARTE EST DANS LA BOITE', 'PRENDS TON BONNET BLEU',
        'BON ANNIVERSAIRE MON AMI', 'LE SOLEIL BRILLE FORT', 'UNE GLACE AU CHOCOLAT', 'CONSTRUISONS UNE CABANE',
        'LE ROBOT DIT BONJOUR', 'LE CLUB SECRET SE REUNIT', 'SAUTE DANS LA FLAQUE', 'LE PIRATE A PERDU SON CHAPEAU',
        'LES BISCUITS SONT DANS LE POT', 'JE SUIS PRES DU TOBOGGAN', 'LE TRESOR EST TOUT PRES', 'PRENDS TON MAILLOT DE BAIN',
        'LE HIBOU CHANTE LA NUIT', 'NOUS AVONS GAGNE LE MATCH', 'LA GRENOUILLE SAIT CHANTER', 'CHERCHE LA PORTE ROUGE',
        'OUVRE LA BOITE AUX LETTRES', 'LA FETE COMMENCE CE SOIR', 'MAMIE A FAIT UNE TARTE', 'LA LUNE EST PLEINE CE SOIR',
        'ALLONS JOUER AU BALLON', 'LE BUS ARRIVE BIENTOT', 'TAPE DANS MA MAIN', 'LE CHIOT A UNE CHAUSSETTE',
        'LE CHENE EST TRES VIEUX', 'DESSINE UN GRAND DRAGON', 'LA NEIGE EST PARFAITE', 'TU AS CASSE LE CODE',
        'AMIS POUR TOUJOURS', 'UN LUTIN VIT DANS LE JARDIN', 'CHOCOLAT CHAUD ET GUIMAUVES', 'LE ZOO OUVRE DEMAIN',
        'LE PRIX EST DANS LA CABANE', 'REGARDE DERRIERE LE ROCHER', 'LA SORTIE EST VENDREDI', 'METS TES BOTTES DE PLUIE',
        'LE RENARD SAUTE LA BARRIERE', 'UN GOUTER DANS LE JARDIN', 'TU ES UN MAITRE DU CODE', 'NOURRIS LES POISSONS ROUGES',
        'LE TRAIN PART BIENTOT', 'MON VELO EST VERT', 'LE CHATON AIME LES BOITES', 'SAUTE DANS LES FEUILLES',
        'LA RIVIERE EST FROIDE', 'BIEN JOUE PETIT ESPION', 'LA BIBLIOTHEQUE A DES LIVRES', 'LES ETOILES BRILLENT LA NUIT',
      ],
      words: 'A AIME ALLONS AMI AMIS ANNIVERSAIRE ARRIVE AS AU AUX AVONS BAIN BALLON BARRIERE BIBLIOTHEQUE BIEN BIENTOT BISCUITS BLEU BOITE BOITES BON BONJOUR BONNET BOTTES BRAVO BRILLE BRILLENT BUS CABANE CACHEE CARTE CASSE CE CHANTE CHANTER CHAPEAU CHAT CHATON CHAUD CHAUSSETTE CHENE CHERCHE CHIEN CHIOT CHOCOLAT CLE CLUB CODE COMMENCE CONSTRUISONS COURONS DANS DANSER DE DEMAIN DERRIERE DES DESSINE DETECTIVE DINER DIT DRAGON DU ES ESPION EST ET ETOILES FAIT FETE FEUILLES FLAQUE FORT FROIDE GAGNE GATEAU GLACE GOUTER GRAND GRENOUILLE GUIMAUVES HAUT HIBOU JARDIN JE JEUNE JOUE JOUER LA LE LES LETTRES LIT LIVRES LUNE LUTIN MA MAILLOT MAIN MAITRE MAMIE MATCH METS MON NEIGE NOURRIS NOUS NUIT ON OUVRE PARC PARFAITE PART PERDU PETIT PIRATE PIZZA PLEINE PLUIE POISSONS PORTE POT POUR PRENDS PRES PRET PRIX REGARDE RENARD REUNIT RIVIERE ROBOT ROCHER ROUGE ROUGES SAIT SAUTE SE SECRET SOIR SOLEIL SON SONT SORTIE SOUS SUIS SUPER TAPE TARTE TES TOBOGGAN TON TOUJOURS TOUT TRAIN TRES TRESOR TROUVE TU UN UNE VELO VENDREDI VERS VERT VIEUX VIT VOIT ZOO',
    },
    it: {   // 21-letter alphabet (no J K W X Y); written without accents (VENERDI = VENERDÌ; no message needs È) and without elisions
      keys: ['SOLE','LUNA','MARE','CANE','LUPO','ORSO','RANA','TOPO','FARO','NIDO','ROSA','MELA','PERA','NOCE','UVA','ORO','BLU','GUFO','APE','SPIA'],
      messages: [
        'CI VEDIAMO AL PARCO', 'TORTA PRONTA IN CUCINA', 'GUARDA SOTTO IL LETTO', 'SEI UNA SUPER SPIA',
        'STASERA PIZZA PER CENA', 'AL CANE PIACE BALLARE', 'TROVA LA CHIAVE NASCOSTA', 'OTTIMO LAVORO DETECTIVE',
        'IL MIO GATTO SALTA IN ALTO', 'CORRIAMO FINO AL PARCO', 'LA MAPPA STA NELLA SCATOLA', 'PORTA IL TUO CAPPELLO BLU',
        'TANTI AUGURI A TE', 'OGGI SPLENDE IL SOLE', 'ADORO IL GELATO ALLA FRAGOLA', 'COSTRUIAMO UNA CAPANNA',
        'IL ROBOT DICE CIAO', 'CLUB SEGRETO A MEZZOGIORNO', 'ATTENZIONE ALLA POZZANGHERA', 'IL PIRATA HA PERSO IL CAPPELLO',
        'I BISCOTTI SONO NEL BARATTOLO', 'TI ASPETTO ALLE ALTALENE', 'IL TESORO SI TROVA VICINO', 'PRENDI IL COSTUME DA BAGNO',
        'IL GUFO CANTA DI NOTTE', 'ABBIAMO VINTO LA PARTITA', 'LA RANA SA CANTARE', 'CERCA LA PORTA ROSSA',
        'CONTROLLA LA CASSETTA POSTALE', 'LA FESTA INIZIA ALLE QUATTRO', 'LA NONNA HA FATTO UNA CROSTATA', 'STASERA VEDIAMO LA LUNA PIENA',
        'FACCIAMO VOLARE UN AQUILONE', 'LO SCUOLABUS ARRIVA ALLE OTTO', 'BATTI IL CINQUE', 'IL CUCCIOLO TROVA UN CALZINO',
        'GIRA A SINISTRA ALLA QUERCIA', 'DISEGNA UN DRAGO CON LE ALI', 'NEVE PERFETTA PER GIOCARE', 'HAI DECIFRATO IL CODICE',
        'AMICI PER SEMPRE', 'UNO GNOMO VIVE IN GIARDINO', 'CIOCCOLATA CALDA CON PANNA', 'LO ZOO APRE ALLE DIECI',
        'CERCA IL PREMIO IN SOFFITTA', 'GUARDA DIETRO IL GRANDE SASSO', 'VENERDI ANDIAMO IN GITA', 'METTI GLI STIVALI DA PIOGGIA',
        'LA VOLPE SALTA IL RECINTO', 'UNA MERENDA IN GIARDINO', 'SEI UN GENIO DEI CODICI', 'DAI DA MANGIARE AI PESCI',
        'IL TRENO PARTE ALLE NOVE', 'HO UNA BICI VERDE', 'IL GATTINO AMA LE SCATOLE', 'SALTA NEL MUCCHIO DI FOGLIE',
        'CI SONO PESCI NEL FIUME', 'BEN FATTO GIOVANE SPIA', 'LA BIBLIOTECA HA LIBRI NUOVI', 'LE STELLE BRILLANO DI NOTTE',
      ],
      words: 'A ABBIAMO ADORO AI AL ALI ALLA ALLE ALTALENE ALTO AMA AMICI ANDIAMO APRE AQUILONE ARRIVA ASPETTO ATTENZIONE AUGURI BAGNO BALLARE BARATTOLO BATTI BEN BIBLIOTECA BICI BISCOTTI BLU BRILLANO CALDA CALZINO CANE CANTA CANTARE CAPANNA CAPPELLO CASSETTA CENA CERCA CHIAVE CI CIAO CINQUE CIOCCOLATA CLUB CODICE CODICI CON CONTROLLA CORRIAMO COSTRUIAMO COSTUME CROSTATA CUCCIOLO CUCINA DA DAI DECIFRATO DEI DETECTIVE DI DICE DIECI DIETRO DISEGNA DRAGO FACCIAMO FATTO FESTA FINO FIUME FOGLIE FRAGOLA GATTINO GATTO GELATO GENIO GIARDINO GIOCARE GIOVANE GIRA GITA GLI GNOMO GRANDE GUARDA GUFO HA HAI HO I IL IN INIZIA LA LAVORO LE LETTO LIBRI LO LUNA MANGIARE MAPPA MERENDA METTI MEZZOGIORNO MIO MUCCHIO NASCOSTA NEL NELLA NEVE NONNA NOTTE NOVE NUOVI OGGI OTTIMO OTTO PANNA PARCO PARTE PARTITA PER PERFETTA PERSO PESCI PIACE PIENA PIOGGIA PIRATA PIZZA PORTA POSTALE POZZANGHERA PREMIO PRENDI PRONTA QUATTRO QUERCIA RANA RECINTO ROBOT ROSSA SA SALTA SASSO SCATOLA SCATOLE SCUOLABUS SEGRETO SEI SEMPRE SI SINISTRA SOFFITTA SOLE SONO SOTTO SPIA SPLENDE STA STASERA STELLE STIVALI SUPER TANTI TE TESORO TI TORTA TRENO TROVA TUO UN UNA UNO VEDIAMO VENERDI VERDE VICINO VINTO VIVE VOLARE VOLPE ZOO',
    },
    es: {   // 27-letter alphabet with Ñ; written without accents (ESTA = ESTÁ, BUHO = BÚHO) and without ¿ ¡ — but with Ñ
      keys: ['GATO','LOBO','OSO','SOL','LUNA','MAR','PEZ','RANA','BUHO','FARO','NIDO','ROSA','MIEL','NUBE','LEON','PATO','AZUL','ORO','REY','PIÑA'],
      messages: [
        'NOS VEMOS EN LA CABAÑA', 'LA TARTA ESTA LISTA', 'MIRA DEBAJO DE LA CAMA', 'ERES UN ESPIA GENIAL',
        'HOY HAY PIZZA PARA CENAR', 'AL PERRO LE GUSTA BAILAR', 'BUSCA LA LLAVE ESCONDIDA', 'BUEN TRABAJO DETECTIVE',
        'MI GATO SALTA MUY ALTO', 'TE ECHO UNA CARRERA AL PARQUE', 'EL MAPA ESTA EN LA CAJA', 'TRAE TU GORRO AZUL',
        'FELIZ CUMPLEAÑOS AMIGO', 'HOY BRILLA EL SOL', 'ME ENCANTA EL HELADO', 'VAMOS A CONSTRUIR UN FUERTE',
        'EL ROBOT DICE HOLA', 'CLUB SECRETO A MEDIODIA', 'CUIDADO CON EL CHARCO', 'EL PIRATA PERDIO SU SOMBRERO',
        'LAS GALLETAS ESTAN EN EL BOTE', 'TE ESPERO EN LOS COLUMPIOS', 'EL TESORO ESTA MUY CERCA', 'PREPARA TU BAÑADOR',
        'EL BUHO SALE DE NOCHE', 'HEMOS GANADO EL PARTIDO', 'LA RANA SABE CANTAR', 'LA PISTA ES LA PUERTA ROJA',
        'REVISA EL BUZON', 'LA FIESTA EMPIEZA A LAS CUATRO', 'LA ABUELA HIZO UN PASTEL', 'ESTA NOCHE HAY LUNA LLENA',
        'VAMOS A VOLAR LA COMETA', 'EL AUTOBUS LLEGA A LAS OCHO', 'CHOCA ESOS CINCO', 'EL CACHORRO TIENE UN CALCETIN',
        'GIRA A LA IZQUIERDA', 'DIBUJA UN DRAGON CON ALAS', 'HOY LA NIEVE ESTA PERFECTA', 'HAS DESCIFRADO EL CODIGO',
        'AMIGOS PARA SIEMPRE', 'HAY UN GNOMO EN EL JARDIN', 'CHOCOLATE CALIENTE CON CHURROS', 'EL ZOO ABRE A LAS DIEZ',
        'EL PREMIO ESTA EN EL DESVAN', 'MIRA DETRAS DE LA ROCA', 'LA EXCURSION ES EL VIERNES', 'PONTE LAS BOTAS DE AGUA',
        'EL ZORRO SALTO LA VALLA', 'MERIENDA EN EL JARDIN', 'ERES UN GENIO DE LOS CODIGOS', 'DA DE COMER A LOS PECES',
        'EL TREN SALE A LAS NUEVE', 'MI BICI ES VERDE', 'AL GATITO LE GUSTAN LAS CAJAS', 'SALTA SOBRE LAS HOJAS DE OTOÑO',
        'EL RIO ESTA MUY FRIO', 'MUY BIEN PEQUEÑO ESPIA', 'HAY LIBROS NUEVOS EN CLASE', 'LAS ESTRELLAS BRILLAN DE NOCHE',
        'MAÑANA VAMOS A LA MONTAÑA', 'LA NIÑA COME PIÑA',
      ],
      words: 'A ABRE ABUELA AGUA AL ALAS ALTO AMIGO AMIGOS AUTOBUS AZUL BAILAR BAÑADOR BICI BIEN BOTAS BOTE BRILLA BRILLAN BUEN BUHO BUSCA BUZON CABAÑA CACHORRO CAJA CAJAS CALCETIN CALIENTE CAMA CANTAR CARRERA CENAR CERCA CHARCO CHOCA CHOCOLATE CHURROS CINCO CLASE CLUB CODIGO CODIGOS COLUMPIOS COME COMER COMETA CON CONSTRUIR CUATRO CUIDADO CUMPLEAÑOS DA DE DEBAJO DESCIFRADO DESVAN DETECTIVE DETRAS DIBUJA DICE DIEZ DRAGON ECHO EL EMPIEZA EN ENCANTA ERES ES ESCONDIDA ESOS ESPERO ESPIA ESTA ESTAN ESTRELLAS EXCURSION FELIZ FIESTA FRIO FUERTE GALLETAS GANADO GATITO GATO GENIAL GENIO GIRA GNOMO GORRO GUSTA GUSTAN HAS HAY HELADO HEMOS HIZO HOJAS HOLA HOY IZQUIERDA JARDIN LA LAS LE LIBROS LISTA LLAVE LLEGA LLENA LOS LUNA MAÑANA MAPA ME MEDIODIA MERIENDA MI MIRA MONTAÑA MUY NIEVE NIÑA NOCHE NOS NUEVE NUEVOS OCHO OTOÑO PARA PARQUE PARTIDO PASTEL PECES PEQUEÑO PERDIO PERFECTA PERRO PIÑA PIRATA PISTA PIZZA PONTE PREMIO PREPARA PUERTA RANA REVISA RIO ROBOT ROCA ROJA SABE SALE SALTA SALTO SECRETO SIEMPRE SOBRE SOL SOMBRERO SU TARTA TE TESORO TIENE TRABAJO TRAE TREN TU UN UNA VALLA VAMOS VEMOS VERDE VIERNES VOLAR ZOO ZORRO',
    },
  };
  for (const b of Object.values(BANK)) { b.words = new Set(b.words.split(/\s+/)); b.messages = b.messages.map(m => m.normalize('NFC')); b.keys = b.keys.map(k => k.normalize('NFC')); }
  const bank = lang => BANK[lang] || BANK.en;

  // ---------- ciphers (logic only; A = alphabet of the puzzle's language) ----------
  const CIPHERS = {
    caesar: {
      level: 'easy', icon: '🏛️',
      // o.shifts: pick from this list (easy "What shift?"); otherwise 1 … n−1. The half turn is ROT13's,
      // so "Which cipher?" never uses it; "What shift?" (o.mode 'shift') may. o.avoidShift: not this one.
      params(rng, A, B, o = {}) {
        const ok = s => s !== o.avoidShift && (o.mode === 'shift' || s !== A.half);
        if (o.shifts) { const list = o.shifts.filter(ok); return { shift: pick(list.length ? list : o.shifts, rng) }; }
        let s; do { s = 1 + Math.floor(rng() * (A.n - 1)); } while (!ok(s)); return { shift: s };
      },
      enc: (p, { shift }, A) => mapLetters(p, x => x + Number(shift), A),   // Number(): a shift from JSON/URL may be "3"
      dec: (c, { shift }, A) => mapLetters(c, x => x - Number(shift), A),
    },
    rot13: {   // half-alphabet rotation: 13 of 26, 16 of 32, 16 of 33, 14 of 29, 10 of 21, 13 of 27
      level: 'easy', icon: '🔄',
      params: () => ({}),
      enc: (p, _, A) => mapLetters(p, x => x + A.half, A),
      dec: (c, _, A) => mapLetters(c, x => x - A.half, A),
    },
    atbash: {
      level: 'easy', icon: '🪞',
      params: () => ({}),
      enc: (p, _, A) => mapLetters(p, x => A.n - 1 - x, A),
      dec: (c, _, A) => mapLetters(c, x => A.n - 1 - x, A),
    },
    vigenere: {
      level: 'hard', icon: '🔑',
      params(rng, A, B) { return { key: pick(B.keys, rng) }; },
      enc: (p, { key }, A) => { const k = [...key]; return mapLetters(p, (x, i) => x + A.idx(k[i % k.length]), A); },
      dec: (c, { key }, A) => { const k = [...key]; return mapLetters(c, (x, i) => x - A.idx(k[i % k.length]), A); },
    },
    affine: {
      level: 'hard', icon: '✖️',
      params(rng, A) { return { a: pick(A.affineA, rng), b: Math.floor(rng() * A.n) }; },
      enc: (p, { a, b }, A) => mapLetters(p, x => a * x + Number(b), A),
      dec: (c, { a, b }, A) => { const inv = modInverse(a, A.n); return mapLetters(c, x => inv * (x - b), A); },
    },
    beaufort: {
      level: 'hard', icon: '🧭',
      params(rng, A, B) { return { key: pick(B.keys, rng) }; },
      enc: (p, { key }, A) => { const k = [...key]; return mapLetters(p, (x, i) => A.idx(k[i % k.length]) - x, A); },
      dec: (c, { key }, A) => { const k = [...key]; return mapLetters(c, (x, i) => A.idx(k[i % k.length]) - x, A); },
    },
  };

  const LEVELS = {
    easy: ['caesar', 'rot13', 'atbash'],
    hard: ['caesar', 'rot13', 'atbash', 'vigenere', 'affine', 'beaufort'],
  };

  const encrypt = (id, text, params, lang) => CIPHERS[id].enc(text, params || {}, alphabet(lang));
  const decrypt = (id, text, params, lang) => CIPHERS[id].dec(text, params || {}, alphabet(lang));

  /** Letter-by-letter pairs: {p, c, pn, cn, s} where s = (cn − pn) mod n. */
  function letterPairs(plain, cipher, lang) {
    const A = alphabet(lang), out = [];
    const up = t => [...String(t).normalize('NFC').toUpperCase()];   // same form as mapLetters reads
    const P = up(plain), Cc = up(cipher);
    for (let i = 0; i < P.length; i++) {
      const p = P[i], c = Cc[i];
      if (A.has(p)) out.push({ p, c, pn: A.idx(p), cn: A.idx(c), s: mod(A.idx(c) - A.idx(p), A.n) });
    }
    return out;
  }

  // ---------- texts (registered by strings.js) ----------
  const TEXT = {};
  function textFor(lang) {
    const t = TEXT[lang] || TEXT.en;
    if (!t) throw new Error('Cipher texts not loaded: include strings.js after engine.js');
    return t;
  }
  /** First letter pair of a puzzle, used as the worked example in hints and explanations. */
  const example = puzzle => letterPairs(puzzle.plaintext, puzzle.ciphertext, puzzle.lang)[0];
  /** Hints [gentle, specific] and the explanation for a puzzle, in a language. */
  function puzzleText(puzzle, lang) {
    const t = textFor(lang).ciphers[puzzle.cipher_id], ex = example(puzzle), A = alphabet(puzzle.lang);
    return { hints: t.hints(puzzle.params, ex, A), explanation: t.explain(puzzle.params, ex, A) };
  }
  /** Cipher texts (name, full name for sentences, blurb, how, spot) in a language, for the message alphabet A.
   *  Texts that mention letters or counts are functions of the alphabet (e.g. ROT13 vs ROT16, A ↔ Z vs A ↔ Ż). */
  const resolve = (v, A) => typeof v === 'function' ? v(A) : v;
  function cipherInfo(id, lang, A) {
    const c = textFor(lang).ciphers[id]; A = A || alphabet(lang);
    return { name: resolve(c.name, A), full: resolve(c.full || c.name, A), blurb: resolve(c.blurb, A), how: resolve(c.how, A), spot: resolve(c.spot, A) };
  }
  const cipherName = (id, lang, A) => cipherInfo(id, lang, A).name;
  const cipherFull = (id, lang, A) => cipherInfo(id, lang, A).full;

  function checkMessage(text, lang) {
    const A = alphabet(lang), B = bank(lang), errors = [];
    const chars = [...text];
    if (!chars.every(ch => ch === ' ' || A.has(ch))) errors.push(`message must contain only letters of the ${A.lang} alphabet and spaces`);
    if (chars.length > 30) errors.push(`message is ${chars.length} characters (max 30)`);
    const words = text.split(' ').filter(Boolean);
    if (words.length < 3 || words.length > 6) errors.push(`message has ${words.length} words (need 3–6)`);
    for (const w of words) if (!B.words.has(w)) errors.push(`word not on the kid-safe list: ${w}`);
    return errors;
  }

  /** Validation that must pass before a puzzle is returned. */
  function validatePuzzle(puzzle, level) {
    const errors = [];
    const c = CIPHERS[puzzle.cipher_id], A = alphabet(puzzle.lang);
    if (!c) errors.push(`unknown cipher: ${puzzle.cipher_id}`);
    if (!LEVELS[level]) errors.push(`unknown level: ${level}`);
    if (!ALPHA[puzzle.lang]) errors.push(`unknown language: ${puzzle.lang}`);
    if (c && LEVELS[level] && !LEVELS[level].includes(puzzle.cipher_id)) errors.push(`${puzzle.cipher_id} is not allowed at level ${level}`);
    if (c) {
      const back = c.dec(puzzle.ciphertext, puzzle.params, A);
      if (back !== puzzle.plaintext) errors.push(`decrypting the ciphertext gives "${back}", not the plaintext`);
      if (puzzle.ciphertext === puzzle.plaintext) errors.push('ciphertext equals plaintext');
      if (puzzle.cipher_id === 'caesar') {
        const s = puzzle.params.shift;
        if (!Number.isInteger(s) || s < 1 || s > A.n - 1 || (s === A.half && puzzle.mode !== 'shift')) errors.push('bad Caesar shift');
      }
      if (puzzle.cipher_id === 'affine' && gcd(puzzle.params.a, A.n) !== 1) errors.push('bad Affine a');
      if (puzzle.params && puzzle.params.key !== undefined) {
        const k = [...puzzle.params.key];
        if (k.length < 3 || k.length > 4 || !k.every(ch => A.has(ch))) errors.push('key must be 3–4 letters of the alphabet');
        if (new Set(k).size < 2) errors.push('key must have at least two different letters');
      }
    }
    errors.push(...checkMessage(puzzle.plaintext, puzzle.lang));
    return { ok: errors.length === 0, errors };
  }

  /**
   * Generate one puzzle for a level. Returns the JSON shape from the spec
   * (plus `lang`, and `hints` = [gentle, specific]; `hint` is the gentle one).
   * opts: { rng, lang, cipher, avoidCipher, avoidMessage, excludeMessages }
   *   lang            — language of the message (alphabet) and of hint/explanation texts (default 'en')
   *   cipher          — force this cipher id (must be allowed for the level)
   *   excludeMessages — Set/array of plaintexts not to use (e.g. already on the worksheet)
   */
  function generatePuzzle(level, opts = {}) {
    const rng = opts.rng || Math.random, lang = ALPHA[opts.lang] ? opts.lang : 'en';
    const A = alphabet(lang), B = bank(lang);
    const allowed = LEVELS[level];
    if (!allowed) throw new Error('Unknown level: ' + level);
    if (opts.cipher && !allowed.includes(opts.cipher)) throw new Error(`${opts.cipher} is not allowed at level ${level}`);
    const excluded = new Set(opts.excludeMessages || []);
    if (opts.avoidMessage) excluded.add(opts.avoidMessage);
    let lastErr = null;
    for (let attempt = 0; attempt < 20; attempt++) {
      let ids = opts.cipher ? [opts.cipher] : allowed.filter(id => id !== opts.avoidCipher);
      if (!ids.length) ids = allowed;
      const cipher_id = pick(ids, rng);
      const cipher = CIPHERS[cipher_id];
      const params = cipher.params(rng, A, B, opts);
      let msgs = B.messages.filter(m => !excluded.has(m));
      if (!msgs.length) msgs = B.messages;
      const plaintext = pick(msgs, rng);
      const ciphertext = cipher.enc(plaintext, params, A);
      const puzzle = { cipher_id, params, plaintext, ciphertext, lang, ...(opts.mode === 'shift' ? { mode: 'shift' } : {}) };
      const v = validatePuzzle(puzzle, level);
      if (v.ok) {
        const text = puzzleText(puzzle, lang);
        return { ...puzzle, hint: text.hints[0], hints: text.hints, explanation: text.explanation };
      }
      lastErr = v.errors.join('; ');
    }
    throw new Error('Could not generate a valid puzzle: ' + lastErr);
  }

  // ---------- "crack the shift" mode: the cipher (Caesar) is known, only the code is shown ----------
  /** Hints [gentle, specific] and the explanation for a shift puzzle, in a language. */
  function shiftText(puzzle, lang) {
    const t = textFor(lang).crack, ex = example(puzzle), A = alphabet(puzzle.lang);
    const shortest = puzzle.ciphertext.split(' ').filter(Boolean).reduce((a, w) => [...w].length < [...a].length ? w : a);
    return { hints: t.hints(puzzle.params.shift, ex, shortest, A), explanation: t.explain(puzzle.params.shift, ex, A) };
  }
  /** Shifts on the easy "What shift?" level: small enough to count on fingers, and more than the 3 tries. */
  const EASY_SHIFTS = [3, 4, 5, 6, 7, 8, 9];
  /** A Caesar puzzle where the child has to find the shift (opts as in generatePuzzle, `cipher` is ignored).
   *  opts.level 'easy' → shift from EASY_SHIFTS, otherwise any 1 … n−1; opts.avoidShift — not this shift. */
  function generateShiftPuzzle(opts = {}) {
    const shifts = opts.level === 'easy' ? EASY_SHIFTS : null;
    const p = generatePuzzle('easy', { ...opts, cipher: 'caesar', avoidCipher: null, mode: 'shift', shifts });
    const text = shiftText(p, p.lang);
    return { ...p, mode: 'shift', hint: text.hints[0], hints: text.hints, explanation: text.explanation };
  }

  // ---------- your own words ("What shift?" with messages typed by a parent, teacher or child) ----------
  /** Longest own message, in characters (spaces included); longer ones are skipped. */
  const CUSTOM_MAX = 40;
  /** At most this many own messages on one worksheet. */
  const CUSTOM_LIMIT = 10;
  /** Letters that do not decompose into base + mark. */
  const FOLD = { 'Ł': 'L', 'Đ': 'D', 'Ø': 'O', 'Æ': 'AE', 'Œ': 'OE', 'Þ': 'TH', 'Ð': 'D', 'Ħ': 'H', 'Ŧ': 'T', 'Ŀ': 'L', 'Ŋ': 'N', 'ẞ': 'SS' };
  /** One character in the form of the message alphabet A: the letter itself if A has it, otherwise the same letter
   *  with as many of its accents kept as A allows (Vietnamese Ộ → Ô, French É → E, Polish keeps Ą), otherwise
   *  the bare letter (which stays outside A). */
  function foldChar(ch, A) {
    if (A.has(ch)) return ch;
    if (FOLD[ch]) return FOLD[ch];
    const d = [...ch.normalize('NFD')], base = d[0], marks = d.slice(1);
    for (let size = marks.length - 1; size >= 1; size--) {          // keep the most marks that still give a letter of A
      for (let m = 0; m < 1 << marks.length; m++) {
        let bits = 0; for (let b = m; b; b >>= 1) bits += b & 1;
        if (bits !== size) continue;
        const c = (base + marks.filter((_, i) => m & (1 << i)).join('')).normalize('NFC');
        if (A.has(c)) return c;
      }
    }
    return FOLD[base] || base;
  }
  /** Clean one typed message for the alphabet of `lang`: capitals, accents the alphabet does not have removed,
   *  punctuation and other signs turned into spaces, single spaces. Letters and digits that are still not in the
   *  alphabet stay and pass through the cipher unchanged; they are listed in `outside`.
   *  → { text, outside: [characters], letters: number of alphabet letters } */
  function cleanMessage(raw, lang) {
    const A = alphabet(lang);
    let text = '';
    for (const ch of String(raw).normalize('NFC').toUpperCase()) {
      if (/[\p{L}\p{N}]/u.test(ch)) text += /\p{N}/u.test(ch) && !/[0-9]/.test(ch) ? ' ' : foldChar(ch, A);
      else if (/\p{M}/u.test(ch)) continue;                          // a loose accent
      else text += ' ';
    }
    text = text.replace(/\s+/g, ' ').trim();
    const chars = [...text].filter(ch => ch !== ' ');
    return { text, outside: [...new Set(chars.filter(ch => !A.has(ch)))], letters: chars.filter(ch => A.has(ch)).length };
  }
  /** Own messages from a text box, one per line, cleaned for `lang`.
   *  → { messages, outside: [characters left unchanged], tooLong: [lines over CUSTOM_MAX], noLetters: [lines without a letter of the alphabet] } */
  function parseCustom(raw, lang) {
    const out = { messages: [], outside: [], tooLong: [], noLetters: [] }, outside = new Set();
    for (const line of String(raw || '').split(/\r?\n/)) {
      if (!line.trim()) continue;
      const c = cleanMessage(line, lang);
      if (!c.text) continue;
      if ([...c.text].length > CUSTOM_MAX) { out.tooLong.push(line.trim()); continue; }
      if (!c.letters) { out.noLetters.push(line.trim()); continue; }
      out.messages.push(c.text);
      c.outside.forEach(ch => outside.add(ch));
    }
    out.outside = [...outside];
    return out;
  }
  /** A "What shift?" puzzle for an own message (already cleaned by cleanMessage).
   *  opts: { rng, lang, level ('easy' → shift from EASY_SHIFTS), avoidShift }. Checked by decrypting, like every puzzle. */
  function customShiftPuzzle(plaintext, opts = {}) {
    const rng = opts.rng || Math.random, lang = ALPHA[opts.lang] ? opts.lang : 'en', A = alphabet(lang);
    const text = cleanMessage(plaintext, lang).text;
    if (!text || ![...text].some(ch => A.has(ch))) throw new Error('message has no letters of the alphabet');
    const params = CIPHERS.caesar.params(rng, A, bank(lang), { mode: 'shift', shifts: opts.level === 'easy' ? EASY_SHIFTS : null, avoidShift: opts.avoidShift });
    const ciphertext = CIPHERS.caesar.enc(text, params, A);
    if (CIPHERS.caesar.dec(ciphertext, params, A) !== text || ciphertext === text) throw new Error('Caesar check failed for: ' + text);
    const p = { cipher_id: 'caesar', params, plaintext: text, ciphertext, lang, mode: 'shift', custom: true };
    const tx = shiftText(p, lang);
    return { ...p, hint: tx.hints[0], hints: tx.hints, explanation: tx.explanation };
  }

  /** Friendly reason why the child's guess does not fit this puzzle ('' if nothing simple to say). */
  function whyNot(guess, puzzle, lang) {
    const actual = puzzle.cipher_id;
    if (guess === actual) return '';
    const W = textFor(lang).whyNot, A = alphabet(puzzle.lang);
    const gname = cipherFull(guess, lang, A);
    const pairs = letterPairs(puzzle.plaintext, puzzle.ciphertext, puzzle.lang);
    const sameShift = pairs.every(x => x.s === pairs[0].s);
    const mirrored = pairs.every(x => x.pn + x.cn === A.n - 1);
    const key = puzzle.params && puzzle.params.key;

    // Special Caesar / ROT mix-ups
    if (guess === 'caesar' && actual === 'rot13') return W.closeRot13(A.half);
    if (guess === 'rot13' && actual === 'caesar') return W.closeCaesar(puzzle.params.shift, A.half);

    // Guessed a same-shift cipher, but the steps differ
    if (guess === 'caesar' || guess === 'rot13') {
      const d = pairs.find(x => x.s !== pairs[0].s);
      if (d) return W.stepsDiffer(gname, pairs[0], d);
    }
    // Guessed Atbash, but some letter does not mirror
    if (guess === 'atbash') {
      const d = pairs.find(x => x.pn + x.cn !== A.n - 1);
      if (d) return W.notMirror(d.p, A.at(A.n - 1 - d.pn), d.c);
    }
    // Guessed a "same letter → same code letter" cipher, but a letter changed its code
    if (guess === 'affine' || guess === 'atbash' || guess === 'caesar' || guess === 'rot13') {
      const seen = new Map();
      for (const x of pairs) {
        if (seen.has(x.p) && seen.get(x.p) !== x.c) return W.sameLetterDiff(gname, x.p, seen.get(x.p), x.c);
        seen.set(x.p, x.c);
      }
    }
    // Guessed Affine / a key-word cipher, but the answer was a simpler pattern
    if (sameShift && (actual === 'caesar' || actual === 'rot13')) return W.sameShift(gname, pairs[0].s, guess === 'affine');
    if (mirrored && actual === 'atbash') return W.mirrored(gname);
    if ((guess === 'vigenere' || guess === 'beaufort') && actual === 'affine') return W.monoClue;
    if (guess === 'beaufort' && actual === 'vigenere' && key) return W.cycle([...key].length, [...key].map(A.idx).join(', '));
    if (guess === 'vigenere' && actual === 'beaufort' && key) {
      const n = [...key].length;
      const d = pairs.find((x, i) => i >= n && x.s !== pairs[i - n].s);
      if (d) return W.noCycle;
    }
    if (key) return W.keyFallback(gname, key);
    return '';
  }

  /** Seedable PRNG (cyrb-style string hash -> mulberry32), same construction as the math worksheet app. */
  function makePRNG(seed) {
    const str = String(seed);
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    const rnd = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; };
    return { rnd, shuffle };
  }

  /**
   * A printable worksheet: `count` distinct cases for `level` in `lang`, reproducible from `seed`.
   * The same seed + level + language gives the same sequence of cases, so a longer worksheet
   * starts with the same cases as a shorter one. Ciphers are dealt evenly (shuffled rounds),
   * and no message repeats. mode 'shift' ("What shift?") deals Caesar cases only, for finding the shift
   * (easy: shifts from EASY_SHIFTS).
   */
  function generateWorksheet(seed, level, count, lang, mode, custom) {
    const allowed = LEVELS[level];
    if (!allowed) throw new Error('Unknown level: ' + level);
    lang = ALPHA[lang] ? lang : 'en';
    const shift = mode === 'shift';
    if (shift && custom && custom.length) {   // own messages: one case each, in the order typed (at most 10)
      const prng = makePRNG(String(seed) + '|' + level + '|' + lang + '|custom');
      const cases = [];
      let last = null;
      for (const m of custom.slice(0, CUSTOM_LIMIT)) {
        const p = customShiftPuzzle(m, { rng: prng.rnd, lang, level, avoidShift: last });
        last = p.params.shift;
        cases.push(p);
      }
      return { seed: String(seed), level, count: cases.length, lang, mode: 'shift', custom: true, cases };
    }
    count = Math.max(1, Math.min(bank(lang).messages.length, Math.floor(count) || 1));
    const prng = makePRNG(String(seed) + '|' + level + '|' + lang + (shift ? '|shift' : ''));
    const used = new Set(), cases = [];
    let bag = [], last = null;
    for (let i = 0; i < count; i++) {
      if (shift) {   // "What shift?": Caesar only, never the same shift twice in a row
        let p;
        do p = generateShiftPuzzle({ rng: prng.rnd, excludeMessages: used, lang, level }); while (last !== null && p.params.shift === last);
        used.add(p.plaintext); last = p.params.shift;
        cases.push(p);
        continue;
      }
      if (!bag.length) {
        bag = prng.shuffle(allowed.slice());
        if (bag.length > 1 && bag[0] === last) bag.push(bag.shift());   // no cipher twice in a row
      }
      const cipher = bag.shift();
      const p = generatePuzzle(level, { rng: prng.rnd, cipher, excludeMessages: used, lang });
      used.add(p.plaintext); last = cipher;
      cases.push(p);
    }
    return { seed: String(seed), level, count, lang, ...(shift ? { mode: 'shift' } : {}), cases };
  }

  return { CIPHERS, LEVELS, ALPHABETS, BANK, TEXT, alphabet, bank, textFor, encrypt, decrypt, letterPairs, example,
           puzzleText, shiftText, generateShiftPuzzle, EASY_SHIFTS, cleanMessage, parseCustom, customShiftPuzzle, CUSTOM_MAX, CUSTOM_LIMIT, cipherInfo, cipherName, cipherFull, resolve, generatePuzzle, validatePuzzle, checkMessage, whyNot, makePRNG, generateWorksheet, mod, modInverse };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
