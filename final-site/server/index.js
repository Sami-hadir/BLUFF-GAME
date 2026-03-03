const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

// ─── QUESTIONS ───────────────────────────────────────────────────────────────
const QUESTIONS = [
  // 🧠 טריוויה
  { q:"כמה שיניים יש לחלזון?", hint:"תחשוב מחוץ לקופסה...", a:"עשרות אלפי שיניים זעירות", category:"trivia", categoryLabel:"🧠 טריוויה" },
  { q:"מה הצבע האמיתי של פרווה דב קוטב?", hint:"לא מה שחשבת", a:"שקוף — נראה לבן בגלל פיזור אור", category:"trivia", categoryLabel:"🧠 טריוויה" },
  { q:"כמה לב יש לתמנון?", hint:"יותר ממה שחשבת", a:"שלושה לבבות", category:"trivia", categoryLabel:"🧠 טריוויה" },
  { q:"כמה זמן ישן שבלול?", hint:"יותר מסיינפלד", a:"שלוש שנים ברציפות", category:"trivia", categoryLabel:"🧠 טריוויה" },
  { q:"כמה עצמות יש לכריש?", hint:"כל הגוף שלו שונה", a:"אפס — השלד עשוי סחוס בלבד", category:"trivia", categoryLabel:"🧠 טריוויה" },
  { q:"מה גורם לשמיים להיות כחולים?", hint:"פיזיקה של אור", a:"פיזור Rayleigh — אור כחול מתפזר יותר", category:"trivia", categoryLabel:"🧠 טריוויה" },
  { q:"מה היה השם המקורי של גוגל?", hint:"קשור לגוף האדם", a:"BackRub", category:"trivia", categoryLabel:"🧠 טריוויה" },
  { q:"כמה פעמים לב האדם פועם ביום?", hint:"הרבה מאוד", a:"כ-100,000 פעמים", category:"trivia", categoryLabel:"🧠 טריוויה" },
  { q:"כמה ניחוחות אדם מסוגל להבחין?", hint:"הרבה יותר ממיליון", a:"כ-1 טריליון ניחוחות שונים", category:"trivia", categoryLabel:"🧠 טריוויה" },
  { q:"כמה שעות וידאו מועלות ליוטיוב בכל דקה?", hint:"מדהים בכמותו", a:"500 שעות בכל דקה", category:"trivia", categoryLabel:"🧠 טריוויה" },
  { q:"מה המשמעות המקורית של המילה 'סרקזם'?", hint:"מיוונית עתיקה", a:"לקרוע בשר (sarkazein)", category:"trivia", categoryLabel:"🧠 טריוויה" },
  { q:"מה הדבר שאדם עושה בממוצע 23,000 פעם ביום?", hint:"כמעט לא שמים לב", a:"נושם", category:"trivia", categoryLabel:"🧠 טריוויה" },

  // 😂 אבסורד
  { q:"מה יקרה אם תשים עגבנייה בכובע ותלבש אותו?", hint:"מדע מעשי", a:"העגבנייה תתרסק על ראשך", category:"absurd", categoryLabel:"😂 אבסורד" },
  { q:"למה דינוזאורים לא שיחקו שח?", hint:"בעיה פרקטית", a:"ידיהם היו קצרות מדי להזיז כלים", category:"absurd", categoryLabel:"😂 אבסורד" },
  { q:"מה קורה כשמנסים ללקק את המרפק שלך?", hint:"נסה עכשיו", a:"רוב בני האדם מנסים ממש עכשיו לוודא", category:"absurd", categoryLabel:"😂 אבסורד" },
  { q:"למה לא ממליצים לאכול ספגטי עם כפפות?", hint:"סיבה אסתטית לגמרי", a:"הכפפות יוכתמו ולא תרצה ללבוש אותן אחר כך", category:"absurd", categoryLabel:"😂 אבסורד" },
  { q:"מה הדבר הכי מפחיד שיכול לקרות לעכברוש בספרייה?", hint:"פילוסופי", a:"ללמוד לקרוא ולהבין את גורלו", category:"absurd", categoryLabel:"😂 אבסורד" },
  { q:"למה לא כדאי לספר בדיחות לביצה?", hint:"רגשי מאוד", a:"כי היא עלולה להישבר מצחוק", category:"absurd", categoryLabel:"😂 אבסורד" },
  { q:"כמה קוסמים צריך כדי להחליף נורה?", hint:"יש להם כוחות", a:"אחד — הוא פשוט מצהיר שהנורה דולקת", category:"absurd", categoryLabel:"😂 אבסורד" },
  { q:"מה עושה אריה שנמאס לו מהסוואנה?", hint:"תשובה מעשית", a:"עובר לתל אביב ונהיה אינפלואנסר", category:"absurd", categoryLabel:"😂 אבסורד" },
  { q:"מה הסיבה שדגים לא יכולים לשחק גיטרה?", hint:"אנטומי", a:"אין להם אצבעות — ואין להם טעם מוזיקלי", category:"absurd", categoryLabel:"😂 אבסורד" },

  // 👥 על החברים
  { q:"מה הדבר הראשון שמישהו כאן יעשה מחר בבוקר?", hint:"היה כנה!", a:"יסתכל בטלפון במיטה שעה לפני שיקום", category:"friends", categoryLabel:"👥 על החברים" },
  { q:"כמה הודעות ווטסאפ לא נקראו יש לשחקן עם השם הארוך ביותר?", hint:"תחשוב", a:"מעל 300 שמחכות לו", category:"friends", categoryLabel:"👥 על החברים" },
  { q:"מה החברים יעשו אחרי המשחק הזה?", hint:"הרגל ידוע", a:"יגידו 'עוד סיבוב אחד' ויישארו שלוש שעות", category:"friends", categoryLabel:"👥 על החברים" },
  { q:"כמה זמן ייקח לקבוצה לארגן טיול ביחד?", hint:"אתם מכירים את עצמכם", a:"8 חודשים תיאום ואחד יבטל יום לפני", category:"friends", categoryLabel:"👥 על החברים" },
  { q:"מה אמר השחקן שמוביל בנקודות כשהפסיד בפעם האחרונה?", hint:"כנות מוחלטת", a:"'המשחק הזה לא הוגן בכלל'", category:"friends", categoryLabel:"👥 על החברים" },
  { q:"מי הכי סביר לשכוח את הטלפון שלו בהוצאה?", hint:"הכל יודעים מי", a:"כולם יודעים מי זה — אפילו הוא", category:"friends", categoryLabel:"👥 על החברים" },
  { q:"מה הסיבה האמיתית שמישהו כאן ניצח עד כה?", hint:"פסיכולוגי", a:"הוא שיקר בצורה משכנעת יותר", category:"friends", categoryLabel:"👥 על החברים" },
  { q:"כמה פעמים ביום השחקן הכי שקט כאן בודק את הטלפון?", hint:"יותר ממה שנדמה", a:"כ-80 פעם — כולם עושים את זה", category:"friends", categoryLabel:"👥 על החברים" },

  // 🎬 תרבות פופ
  { q:"כמה פרקים יש לסדרה 'חברים' בסך הכל?", hint:"עשור של חברות", a:"236 פרקים ב-10 עונות", category:"popculture", categoryLabel:"🎬 תרבות פופ" },
  { q:"מה השם האמיתי של ליידי גאגא?", hint:"הרבה יותר רגיל", a:"סטפני ג'רמנוטה", category:"popculture", categoryLabel:"🎬 תרבות פופ" },
  { q:"באיזה שנה יצא הסרט הראשון של הארי פוטר?", hint:"תחילת האלפיים", a:"2001 — אבן החכמים", category:"popculture", categoryLabel:"🎬 תרבות פופ" },
  { q:"כמה אלבומים הוציאה טיילור סוויפט עד 2024?", hint:"יצרנית סדרתית", a:"11 אלבומים + גרסאות Taylor's Version", category:"popculture", categoryLabel:"🎬 תרבות פופ" },
  { q:"מה הסרט שהרוויח הכי הרבה כסף בהיסטוריה?", hint:"כולם ראו אותו", a:"Avatar (2009) — כ-2.9 מיליארד דולר", category:"popculture", categoryLabel:"🎬 תרבות פופ" },
  { q:"כמה שירים מקוריים יש לביטלס?", hint:"היו פוריים מאוד", a:"כ-213 שירים מקוריים", category:"popculture", categoryLabel:"🎬 תרבות פופ" },
  { q:"מה הטלוויזיה הריאלית הכי נצפית בעולם?", hint:"כולם צופים אבל לא מודים", a:"Big Brother — עם גרסאות ב-54 מדינות", category:"popculture", categoryLabel:"🎬 תרבות פופ" },
  { q:"כמה עונות יש לסדרה 'שיט קריק'?", hint:"זכתה בכל פרסי Emmy", a:"6 עונות מושלמות", category:"popculture", categoryLabel:"🎬 תרבות פופ" },
];

// ─── ROOMS ────────────────────────────────────────────────────────────────────
const rooms = {}; // roomCode -> room object

function genCode() {
  return Math.random().toString(36).substr(2, 4).toUpperCase();
}

function getRoom(code) { return rooms[code]; }

function createRoom(hostId, hostName) {
  let code;
  do { code = genCode(); } while (rooms[code]);
  rooms[code] = {
    code,
    host: hostId,
    players: { [hostId]: { id: hostId, name: hostName, isHost: true } },
    scores: { [hostId]: 0 },
    phase: 'waiting', // waiting | writing | voting | reveal | final
    round: 0,
    totalRounds: 5,
    questions: [],
    currentQuestion: null,
    bluffs: {},
    votes: {},
    categories: ['trivia','absurd','friends','popculture'],
    timers: {},
  };
  return rooms[code];
}

function removePlayer(socketId) {
  for (const code of Object.keys(rooms)) {
    const room = rooms[code];
    if (room.players[socketId]) {
      delete room.players[socketId];
      // If host left, assign new host
      const playerIds = Object.keys(room.players);
      if (room.host === socketId && playerIds.length > 0) {
        room.host = playerIds[0];
        room.players[playerIds[0]].isHost = true;
      }
      if (playerIds.length === 0) {
        // Clear timers and delete room
        clearRoomTimers(room);
        delete rooms[code];
      } else {
        io.to(code).emit('players_update', room.players);
      }
      return code;
    }
  }
  return null;
}

function clearRoomTimers(room) {
  Object.values(room.timers).forEach(t => clearTimeout(t));
  room.timers = {};
}

function pickQuestions(room) {
  const pool = QUESTIONS.filter(q => room.categories.includes(q.category));
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, room.totalRounds);
}

// ─── SOCKET EVENTS ───────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('connected:', socket.id);

  // CREATE ROOM
  socket.on('create_room', ({ name }) => {
    const room = createRoom(socket.id, name);
    socket.join(room.code);
    socket.emit('room_created', { code: room.code, players: room.players });
  });

  // JOIN ROOM
  socket.on('join_room', ({ code, name }) => {
    const room = getRoom(code.toUpperCase());
    if (!room) { socket.emit('error', { msg: 'חדר לא נמצא!' }); return; }
    if (room.phase !== 'waiting') { socket.emit('error', { msg: 'המשחק כבר התחיל!' }); return; }
    if (Object.keys(room.players).length >= 20) { socket.emit('error', { msg: 'החדר מלא (מקסימום 20)' }); return; }

    room.players[socket.id] = { id: socket.id, name, isHost: false };
    room.scores[socket.id] = 0;
    socket.join(code.toUpperCase());
    socket.emit('room_joined', { code: room.code, players: room.players });
    io.to(room.code).emit('players_update', room.players);
  });

  // START GAME (host only)
  socket.on('start_game', ({ code, totalRounds, categories }) => {
    const room = getRoom(code);
    if (!room || room.host !== socket.id) return;
    if (Object.keys(room.players).length < 2) { socket.emit('error', { msg: 'צריך לפחות 2 שחקנים!' }); return; }

    room.totalRounds = totalRounds || 5;
    room.categories = categories || ['trivia','absurd','friends','popculture'];
    room.questions = pickQuestions(room);
    room.round = 0;
    room.scores = {};
    Object.keys(room.players).forEach(id => room.scores[id] = 0);

    startRound(room);
  });

  // SUBMIT BLUFF
  socket.on('submit_bluff', ({ code, answer }) => {
    const room = getRoom(code);
    if (!room || room.phase !== 'writing') return;
    room.bluffs[socket.id] = answer.trim() || '...לא ידעתי 🤷';

    io.to(code).emit('bluff_count', { submitted: Object.keys(room.bluffs).length, total: Object.keys(room.players).length });

    if (Object.keys(room.bluffs).length >= Object.keys(room.players).length) {
      clearRoomTimers(room);
      startVoting(room);
    }
  });

  // SUBMIT VOTE
  socket.on('submit_vote', ({ code, choiceId }) => {
    const room = getRoom(code);
    if (!room || room.phase !== 'voting') return;
    if (room.votes[socket.id]) return; // already voted
    room.votes[socket.id] = choiceId;

    io.to(code).emit('vote_count', { voted: Object.keys(room.votes).length, total: Object.keys(room.players).length });

    if (Object.keys(room.votes).length >= Object.keys(room.players).length) {
      clearRoomTimers(room);
      showReveal(room);
    }
  });

  // NEXT ROUND (host only)
  socket.on('next_round', ({ code }) => {
    const room = getRoom(code);
    if (!room || room.host !== socket.id) return;
    room.round++;
    if (room.round >= room.totalRounds) {
      showFinal(room);
    } else {
      startRound(room);
    }
  });

  // DISCONNECT
  socket.on('disconnect', () => {
    const code = removePlayer(socket.id);
    if (code) console.log(`Player ${socket.id} left room ${code}`);
  });
});

// ─── GAME FLOW ────────────────────────────────────────────────────────────────
function startRound(room) {
  room.phase = 'writing';
  room.bluffs = {};
  room.votes = {};
  room.currentQuestion = room.questions[room.round];

  io.to(room.code).emit('round_start', {
    round: room.round,
    totalRounds: room.totalRounds,
    question: room.currentQuestion,
    scores: room.scores,
  });

  // Auto-advance after 35s
  room.timers.write = setTimeout(() => {
    // Fill missing bluffs
    Object.keys(room.players).forEach(id => {
      if (!room.bluffs[id]) room.bluffs[id] = '...לא ידעתי 🤷';
    });
    startVoting(room);
  }, 35000);
}

function startVoting(room) {
  room.phase = 'voting';

  // Build choices: bluffs + real answer, shuffled
  const choices = Object.entries(room.bluffs).map(([id, text]) => ({ id, text, isReal: false }));
  choices.push({ id: 'REAL', text: room.currentQuestion.a, isReal: true });
  choices.sort(() => Math.random() - 0.5);

  io.to(room.code).emit('voting_start', {
    question: room.currentQuestion,
    choices,
  });

  // Auto-advance after 30s
  room.timers.vote = setTimeout(() => {
    // Fill missing votes with random
    Object.keys(room.players).forEach(id => {
      if (!room.votes[id]) {
        const opts = choices.map(c => c.id);
        room.votes[id] = opts[Math.floor(Math.random() * opts.length)];
      }
    });
    showReveal(room);
  }, 30000);
}

function showReveal(room) {
  room.phase = 'reveal';

  // Calculate round scores
  const roundScores = {};
  Object.keys(room.players).forEach(id => roundScores[id] = 0);

  Object.entries(room.votes).forEach(([voterId, choiceId]) => {
    if (choiceId === 'REAL') {
      roundScores[voterId] = (roundScores[voterId] || 0) + 1000;
    } else if (room.bluffs[choiceId] !== undefined && choiceId !== voterId) {
      roundScores[choiceId] = (roundScores[choiceId] || 0) + 500;
    }
  });

  // Apply to total
  Object.entries(roundScores).forEach(([id, pts]) => {
    room.scores[id] = (room.scores[id] || 0) + pts;
  });

  io.to(room.code).emit('reveal', {
    question: room.currentQuestion,
    bluffs: room.bluffs,
    votes: room.votes,
    roundScores,
    totalScores: room.scores,
    isLastRound: room.round >= room.totalRounds - 1,
  });
}

function showFinal(room) {
  room.phase = 'final';
  io.to(room.code).emit('game_over', { scores: room.scores, players: room.players });
  // Clean up room after 10 min
  room.timers.cleanup = setTimeout(() => { delete rooms[room.code]; }, 600000);
}

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => res.json({ status: 'ok', rooms: Object.keys(rooms).length }));

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`🎭 Bluff server running on port ${PORT}`));
