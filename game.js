(() => {
'use strict';

const $ = (s, root=document) => root.querySelector(s);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORAGE = 'adventure-madrid-v6';
const TOPICS = {
  greetings:['Greetings & courtesy','Lesson 1'], identity:['Names, origins & pronouns','Lesson 1'],
  numbers:['Numbers, dates & time','Lesson 1'], classroom:['Classroom & subjects','Lesson 2'],
  ar:['Present-tense -AR verbs','Lesson 2'], gustar:['Gustar & preferences','Lesson 2'],
  questions:['Question words & questions','Lessons 1–2'], serestar:['SER, ESTAR & HAY','Lessons 1–2'],
  location:['Location words','Lesson 2'], culture:['Culture, reading & writing','Lessons 1–2']
};

const choice = (id, topic, prompt, choices, answer, explain, context='') => ({id,topic,type:'choice',prompt,choices,answer,explain,context});
const text = (id, topic, prompt, accept, explain, context='') => ({id,topic,type:'text',prompt,accept:Array.isArray(accept)?accept:[accept],explain,context});
const build = (id, topic, prompt, answer, tokens, explain, context='') => ({id,topic,type:'build',prompt,answer,tokens,explain,context});
const write = (id, topic, prompt, rubric, model, context='') => ({id,topic,type:'write',prompt,rubric,model,context});

const Q = [
  choice('g1','greetings','Sofía says “¡Buenos días!” What is the best reply?',['¡Buenos días!','Hasta mañana.','De nada.','Mal.'],'¡Buenos días!','Use the same morning greeting.'),
  choice('g2','greetings','Choose the polite response to “Muchas gracias.”',['De nada.','Lo siento.','Buenas noches.','Me llamo Ana.'],'De nada.','“De nada” means “you’re welcome.”'),
  text('g3','greetings','Write “See you tomorrow” in Spanish.',['Hasta mañana'], 'Hasta mañana = See you tomorrow.'),
  text('g4','greetings','Complete the introduction: “Hola, ____ James.”',['me llamo'], 'Me llamo means “my name is.”'),
  choice('g5','greetings','Which phrase is a leave-taking?',['Hasta luego.','Mucho gusto.','¿Cómo estás?','Por favor.'],'Hasta luego.','Hasta luego means “see you later.”'),
  build('g6','greetings','Build a polite introduction.','Hola, me llamo James.',['llamo','James.','Hola,','me'],'A natural introduction is “Hola, me llamo James.”'),
  text('g7','greetings','Write “Pleased to meet you” in Spanish.',['Mucho gusto','Encantado','Encantada'],'Mucho gusto is the standard expression.'),
  choice('g8','greetings','How would you answer “¿Cómo estás?” if you feel well?',['Estoy bien.','Soy bien.','Es la una.','Hasta luego.'],'Estoy bien.','Use estar for a temporary condition.'),

  text('i1','identity','Answer in a full sentence: “¿Cómo te llamas?”',['Me llamo James','Yo me llamo James'],'Use “Me llamo…” to give your name.'),
  choice('i2','identity','Which subject pronoun means “we” (a mixed group)?',['nosotros','ellos','vosotros','ustedes'],'nosotros','Nosotros means we.'),
  choice('i3','identity','Choose the correct form: “Yo ___ estudiante.”',['soy','eres','estoy','son'],'soy','Use soy for identity.'),
  text('i4','identity','Complete: “Ella ___ de México.”',['es'],'Use ser for origin: ella es.'),
  choice('i5','identity','Which question asks where someone is from?',['¿De dónde eres?','¿Dónde estás?','¿Cómo estás?','¿Qué hora es?'],'¿De dónde eres?','De dónde asks “from where.”'),
  build('i6','identity','Build the sentence: “We are students.”','Nosotros somos estudiantes.',['estudiantes.','Nosotros','somos'],'The nosotros form of ser is somos.'),
  choice('i7','identity','Choose the correct pronoun for Ana and Lucía.',['ellas','ellos','nosotras','usted'],'ellas','Ellas refers to a group of females.'),
  text('i8','identity','Write “He is my friend” in Spanish.',['Él es mi amigo','El es mi amigo'],'Él is the pronoun “he”; es is the third-person form of ser.'),

  choice('n1','numbers','What number is “treinta y dos”?',['32','23','42','30'],'32','Treinta y dos = 32.'),
  text('n2','numbers','Write 47 in Spanish.',['cuarenta y siete'],'47 is cuarenta y siete.'),
  choice('n3','numbers','“Es la una y media” means…',['It is 1:30.','It is 12:30.','It is 1:15.','It is 2:30.'],'It is 1:30.','Media means half past.'),
  text('n4','numbers','Write “It is 8:15” in Spanish.',['Son las ocho y cuarto','Son las ocho y quince'],'Use son las for hours other than one; y cuarto means quarter past.'),
  choice('n5','numbers','Which date is “el cinco de octubre”?',['October 5','May 10','October 15','May 5'],'October 5','Spanish dates use el + day + de + month.'),
  build('n6','numbers','Build the question “What time is it?”','¿Qué hora es?',['hora','¿Qué','es?'],'The fixed question is ¿Qué hora es?'),
  choice('n7','numbers','Which number is “cien”?',['100','10','50','0'],'100','Cien is exactly one hundred.'),
  text('n8','numbers','Write “Monday” in Spanish.',['lunes','el lunes'],'Lunes means Monday.'),
  choice('n9','numbers','Which days form the weekend?',['sábado y domingo','lunes y martes','jueves y viernes','miércoles y jueves'],'sábado y domingo','The weekend is sábado y domingo.'),

  choice('c1','classroom','Which item is “la mochila”?',['backpack','desk','window','clock'],'backpack','La mochila means backpack.'),
  text('c2','classroom','Write “the blackboard” in Spanish, including the article.',['la pizarra'],'The textbook form is la pizarra.'),
  choice('c3','classroom','Where would you usually find “la calculadora”?',['in math class','in the cafeteria','at the stadium','in a bedroom'],'in math class','A calculator is used in mathematics.'),
  text('c4','classroom','Write “the teacher” in Spanish (either gender).',['el profesor','la profesora','el maestro','la maestra'],'Profesor/profesora means teacher.'),
  choice('c5','classroom','Which subject is “la química”?',['chemistry','physics','history','literature'],'chemistry','La química = chemistry.'),
  choice('c6','classroom','What does “la tarea” mean?',['homework','quiz','schedule','semester'],'homework','La tarea means homework.'),
  build('c7','classroom','Build “The book is on the table.”','El libro está sobre la mesa.',['mesa.','está','El','sobre','libro','la'],'Use está for location and sobre for on.'),
  choice('c8','classroom','Choose the school place where you borrow books.',['la biblioteca','la cafetería','el laboratorio','el estadio'],'la biblioteca','La biblioteca is the library.'),
  text('c9','classroom','Write “the test” in Spanish.',['el examen','la prueba'],'Both el examen and la prueba can mean test.'),

  text('a1','ar','Conjugate HABLAR for yo.',['hablo'],'Drop -ar and add -o: hablo.'),
  choice('a2','ar','Complete: “Nosotros ___ español.” (estudiar)',['estudiamos','estudian','estudio','estudiáis'],'estudiamos','The nosotros -ar ending is -amos.'),
  text('a3','ar','Complete: “Tú ___ música.” (escuchar)',['escuchas'],'The tú ending is -as.'),
  choice('a4','ar','Complete: “Ellos ___ en la biblioteca.” (trabajar)',['trabajan','trabajamos','trabajas','trabaja'],'trabajan','The ellos ending is -an.'),
  build('a5','ar','Build “The professor explains the lesson.”','La profesora explica la lección.',['lección.','explica','La','la','profesora'],'The third-person singular ending is -a.'),
  text('a6','ar','Conjugate LLEGAR for yo.',['llego'],'Llego is the yo form in the present tense.'),
  choice('a7','ar','Which ending belongs with vosotros?',['-áis','-amos','-an','-as'],'-áis','Regular -ar verbs use -áis with vosotros.'),
  text('a8','ar','Complete: “Usted ___ la pregunta.” (contestar)',['contesta'],'Usted uses the él/ella form: contesta.'),

  choice('u1','gustar','Complete: “Me ___ la música.”',['gusta','gustan','gusto','gustas'],'gusta','The liked thing, la música, is singular.'),
  choice('u2','gustar','Complete: “Nos ___ las ciencias.”',['gustan','gusta','gustamos','gustas'],'gustan','Las ciencias is plural, so use gustan.'),
  text('u3','gustar','Translate: “I like to travel.”',['Me gusta viajar'],'An infinitive takes gusta: Me gusta viajar.'),
  build('u4','gustar','Build “She does not like Mondays.”','No le gustan los lunes.',['gustan','No','los','le','lunes.'],'Use le for her and gustan for plural lunes.'),
  choice('u5','gustar','Ask a friend “Do you like art?”',['¿Te gusta el arte?','¿Le gustan el arte?','¿Tú gustas arte?','¿Te gustan el arte?'],'¿Te gusta el arte?','Use te for a friend and gusta for singular arte.'),
  text('u6','gustar','Translate: “We like Spanish class.”',['Nos gusta la clase de español','Nos gusta el español'],'Nos gusta agrees with the singular liked thing.'),
  choice('u7','gustar','Which is correct for “They like books”?',['Les gustan los libros.','Les gusta los libros.','Ellos gustan libros.','Le gustan los libros.'],'Les gustan los libros.','Use les for them and gustan for plural books.'),

  choice('q1','questions','Which question word means “why”?',['por qué','porque','cuándo','cuál'],'por qué','Por qué is two words and carries an accent in a question.'),
  text('q2','questions','Complete: “¿___ está mi mochila?”',['Dónde','dónde'],'Dónde asks where something is.'),
  choice('q3','questions','Which question asks “Who is the teacher?”',['¿Quién es el profesor?','¿Qué es el profesor?','¿Dónde es el profesor?','¿Cuándo es el profesor?'],'¿Quién es el profesor?','Quién means who.'),
  build('q4','questions','Build “How many classes do you take?”','¿Cuántas clases tomas?',['tomas?','clases','¿Cuántas'],'Cuántas agrees with the feminine plural noun clases.'),
  text('q5','questions','Write the question word meaning “when.”',['cuándo','Cuándo'],'Cuándo has a written accent in a question.'),
  choice('q6','questions','The answer is “Porque hay un examen.” Which question fits?',['¿Por qué estudias?','¿Dónde estudias?','¿Cuándo estudias?','¿Qué estudias?'],'¿Por qué estudias?','A porque answer responds to por qué.'),
  text('q7','questions','Complete: “¿___ estudiantes hay?”',['Cuántos','cuántos'],'Cuántos asks how many masculine plural items.'),
  choice('q8','questions','Which word asks “which one”?',['cuál','qué','cómo','quién'],'cuál','Cuál means which/which one.'),

  choice('s1','serestar','Complete: “La mochila ___ debajo de la mesa.”',['está','es','hay','son'],'está','Use estar for the location of an object.'),
  choice('s2','serestar','Complete: “Madrid ___ en España.”',['está','es','hay','son'],'está','Use estar for geographic location.'),
  text('s3','serestar','Complete: “Ellos ___ estudiantes.”',['son'],'Use ser for identity: ellos son.'),
  choice('s4','serestar','Complete: “___ una cafetería cerca.”',['Hay','Está','Es','Son'],'Hay','Hay means there is/there are.'),
  text('s5','serestar','Complete: “Yo ___ cansado hoy.”',['estoy'],'Use estar for a temporary condition.'),
  choice('s6','serestar','Complete: “El examen ___ el martes.”',['es','está','hay','son'],'es','Use ser for when an event takes place.'),
  build('s7','serestar','Build “There are twenty students in class.”','Hay veinte estudiantes en la clase.',['la','veinte','Hay','clase.','en','estudiantes'],'Hay expresses there are.'),
  choice('s8','serestar','Which sentence describes origin?',['Sofía es de España.','Sofía está en España.','Hay una Sofía.','Sofía está cansada.'],'Sofía es de España.','Use ser + de for origin.'),

  choice('l1','location','What does “al lado de” mean?',['next to','far from','behind','between'],'next to','Al lado de = next to.'),
  text('l2','location','Write “under” in Spanish.',['debajo de'],'Debajo de means under/below.'),
  choice('l3','location','Complete: “El museo está ___ el parque y el banco.”',['entre','encima de','sin','allí'],'entre','Entre means between.'),
  build('l4','location','Build “The clock is above the door.”','El reloj está encima de la puerta.',['la','está','reloj','puerta.','El','encima de'],'Encima de means on top of/above.'),
  text('l5','location','Write “to the right of” in Spanish.',['a la derecha de'],'A la derecha de = to the right of.'),
  choice('l6','location','Which phrase means “in front of”?',['delante de','detrás de','lejos de','cerca de'],'delante de','Delante de means in front of.'),
  choice('l7','location','Choose the opposite of “cerca de.”',['lejos de','al lado de','sobre','con'],'lejos de','Lejos de means far from.'),

  choice('x1','culture','Madrid is the capital of…',['Spain','Mexico','Argentina','Colombia'],'Spain','Madrid is Spain’s capital.'),
  choice('x2','culture','Which Madrid museum is famous for works by Velázquez and Goya?',['Museo del Prado','Museo Frida Kahlo','El Louvre','El Zócalo'],'Museo del Prado','The Prado is one of Madrid’s major art museums.'),
  choice('x3','culture','In much of Spain, the informal plural “you” is…',['vosotros','ustedes only','ellos','nosotros'],'vosotros','Vosotros is commonly used in Spain for informal plural you.'),
  choice('x4','culture','A Spanish schedule often uses the 24-hour clock. What is 18:00?',['6:00 p.m.','8:00 p.m.','4:00 p.m.','6:00 a.m.'],'6:00 p.m.','Subtract 12 from an hour above 12.'),
  write('w1','culture','Write 3–4 Spanish sentences introducing yourself. Include your name, where you are from, and how you are today.',[
    {label:'Gives a name with me llamo or soy',terms:['me llamo','soy']},
    {label:'States origin with soy de',terms:['soy de']},
    {label:'States a condition with estoy',terms:['estoy']}
  ],'Hola. Me llamo James. Soy de los Estados Unidos. Hoy estoy bien.'),
  write('w2','culture','Write 3–4 Spanish sentences about school. Name two classes and say which one you like.',[
    {label:'Names at least two school subjects',terms:['matemáticas|historia|español|inglés|ciencias|arte|música|biología|química|geografía']},
    {label:'Uses tengo or tomo to describe classes',terms:['tengo','tomo']},
    {label:'Uses me gusta or me gustan',terms:['me gusta','me gustan']}
  ],'Tomo matemáticas y español. Me gusta la clase de español. No me gustan los exámenes.'),
  write('w3','culture','Write directions in Spanish using at least three location phrases.',[
    {label:'Uses a form of estar',terms:['está','estan','están']},
    {label:'Uses one location phrase',terms:['al lado de|cerca de|delante de|detrás de|debajo de|encima de|entre']},
    {label:'Uses a second different location phrase',terms:['a la derecha de|a la izquierda de|lejos de|sobre|en']}
  ],'El museo está al lado del parque. La cafetería está delante del museo y el banco está a la derecha.'),
  write('w4','culture','Write a short question-and-answer exchange about a class schedule.',[
    {label:'Includes a Spanish question mark or question word',terms:['¿','qué|cuándo|dónde|cuál|cómo']},
    {label:'Mentions a class or subject',terms:['clase|matemáticas|historia|español|ciencias']},
    {label:'Includes a day or time',terms:['lunes|martes|miércoles|jueves|viernes|hora|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez']}
  ],'—¿Cuándo es la clase de español? —Es el lunes a las nueve.')
];
const BY_ID = Object.fromEntries(Q.map(q => [q.id,q]));

const MISSIONS = [
  {id:'sol',n:1,name:'Puerta del Sol',short:'Sol',icon:'☀️',npc:'Sofía',color:'#f4a261',hair:'#3b2338',skin:'#d59667',accessory:'scarf',lesson:'Lesson 1 · Greetings',objective:'Meet your guide and earn the first compass shard.',intro:'¡Hola! Soy Sofía. Someone scattered the Prado’s golden compass across Madrid. First, prove you can greet people and introduce yourself.',questions:['g1','g3','g4','i1','i3','w1'],pos:[15,70],theme:'sunset'},
  {id:'market',n:2,name:'Mercado de San Miguel',short:'Market',icon:'🍊',npc:'Mateo',color:'#e76f51',hair:'#4b2b22',skin:'#b86e4f',accessory:'cap',lesson:'Lesson 1 · Numbers & time',objective:'Decode the vendor’s receipt and discover the next clue.',intro:'Welcome to the market! The thief bought fruit at exactly the wrong time. Read the numbers, dates, and clock to find the trail.',questions:['n1','n2','n3','n4','n6','n8'],pos:[29,48],theme:'market'},
  {id:'plaza',n:3,name:'Plaza Mayor',short:'Plaza',icon:'🏛️',npc:'Elena',color:'#8d5ac8',hair:'#1f1a31',skin:'#e0a475',accessory:'glasses',lesson:'Lessons 1–2 · Identity & questions',objective:'Question a witness and identify the courier.',intro:'I saw the courier—but I need precise questions. Ask who, where, when, and why. Then tell me who the suspect is.',questions:['i5','i6','q1','q2','q4','q6'],pos:[46,65],theme:'plaza'},
  {id:'prado',n:4,name:'Museo del Prado',short:'Prado',icon:'🎨',npc:'Dr. Ruiz',color:'#2a9d8f',hair:'#6b4430',skin:'#bf7958',accessory:'coat',lesson:'Lesson 2 · School vocabulary',objective:'Search the restoration classroom for a hidden shard.',intro:'The compass passed through our student studio. Identify the classroom objects and subjects to search the right places.',questions:['c1','c2','c5','c6','c7','c8'],pos:[64,53],theme:'museum'},
  {id:'retiro',n:5,name:'Parque del Retiro',short:'Retiro',icon:'🛶',npc:'Lucía',color:'#4aa96c',hair:'#b35c3f',skin:'#d99364',accessory:'flower',lesson:'Lesson 2 · Verbs & gustar',objective:'Help Lucía interview park visitors about what they do and like.',intro:'The courier rested by the lake. Tell me what people do here—and what they like. Every correct verb brings us closer.',questions:['a1','a2','a3','a5','u1','u4'],pos:[79,72],theme:'park'},
  {id:'palace',n:6,name:'Palacio Real',short:'Palace',icon:'👑',npc:'Nico',color:'#457b9d',hair:'#34203c',skin:'#c9845d',accessory:'guard',lesson:'Lesson 2 · SER, ESTAR & location',objective:'Navigate the palace rooms and recover the final map fragment.',intro:'The palace is a maze. Describe where everything is, use ser and estar carefully, and I’ll open the royal archive.',questions:['s1','s3','s4','s6','l1','l4'],pos:[20,24],theme:'palace'},
  {id:'atocha',n:7,name:'Atocha Finale',short:'Finale',icon:'🚆',npc:'Inés',color:'#d95d8c',hair:'#28213d',skin:'#9c5d43',accessory:'beret',lesson:'Lessons 1–2 · Mastery finale',objective:'Stop the courier and restore the golden compass.',intro:'The courier is boarding the train! This final route mixes everything you’ve learned. Recover the compass before departure.',questions:['g8','n5','c9','a8','u5','q7','s7','l5','x2','w2','w3','w4'],pos:[50,20],theme:'station',pick:8}
];

const blankState = () => ({xp:0,streak:0,bestStreak:0,unlocked:1,selected:'sol',completed:{},questionScores:{},achievements:[],written:0,exactAccents:0,attempts:0,view:'map',run:null});
let state = load();
let toastTimer;
const app = document.getElementById('game');

function load(){
  try{return {...blankState(),...JSON.parse(localStorage.getItem(STORAGE)||'{}')};}
  catch{return blankState();}
}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state));}catch{}}
function fold(value){return String(value||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¿?¡!.,;:—–-]/g,' ').replace(/\s+/g,' ').trim()}
function tidy(value){return String(value||'').toLowerCase().replace(/[.,;:—–]/g,' ').replace(/\s+/g,' ').trim()}
function distance(a,b){
  const x=[...a],y=[...b],d=Array.from({length:x.length+1},()=>Array(y.length+1).fill(0));
  for(let i=0;i<=x.length;i++)d[i][0]=i;for(let j=0;j<=y.length;j++)d[0][j]=j;
  for(let i=1;i<=x.length;i++)for(let j=1;j<=y.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(x[i-1]===y[j-1]?0:1));
  return d[x.length][y.length];
}
function grade(q,value){
  if(q.type==='choice'||q.type==='build') return {score:tidy(value)===tidy(q.answer)?1:0,label:tidy(value)===tidy(q.answer)?'Perfect':'Not quite'};
  if(q.type==='write'){
    const f=fold(value); const met=q.rubric.filter(r=>r.terms.some(group=>group.split('|').some(term=>f.includes(fold(term)))));
    const score=value.trim()?Math.max(.25,met.length/q.rubric.length):0;
    return {score,label:score===1?'Mission-ready writing':score>=.66?'Strong partial credit':score>0?'Developing response':'No response',met:met.map(x=>x.label)};
  }
  let best={score:0,label:'Try again'};
  for(const answer of q.accept){
    if(tidy(value)===tidy(answer))return {score:1,label:'Perfect'};
    if(fold(value)===fold(answer))best={score:.9,label:'Almost perfect — accent or punctuation'};
    else{
      const dist=distance(fold(value),fold(answer)),len=fold(answer).length;
      if(dist===1&&best.score<.8)best={score:.8,label:'Minor spelling slip'};
      else if(dist===2&&len>=9&&best.score<.7)best={score:.7,label:'Close — two small spelling slips'};
    }
  }
  return best;
}
function readiness(){
  const totals={}; Object.keys(TOPICS).forEach(t=>totals[t]={points:0,count:0});
  for(const [id,score] of Object.entries(state.questionScores)){const q=BY_ID[id];if(q){totals[q.topic].points+=score;totals[q.topic].count++;}}
  const target=3;
  const topicPct={}; let sum=0;
  for(const [topic,v] of Object.entries(totals)){topicPct[topic]=Math.round(100*Math.min(v.points,target)/target);sum+=topicPct[topic];}
  return {pct:Math.round(sum/Object.keys(TOPICS).length),topicPct};
}
function rankFor(pct){
  if(pct>=90)return {tier:'S',grade:'A',level:10,name:'Madrid Master'};
  if(pct>=80)return {tier:'A',grade:'B+',level:9,name:'City Scholar'};
  if(pct>=70)return {tier:'B',grade:'B',level:8,name:'Clue Hunter'};
  if(pct>=60)return {tier:'C',grade:'C',level:7,name:'Trail Finder'};
  if(pct>=45)return {tier:'D',grade:'D',level:5,name:'Explorer'};
  if(pct>=25)return {tier:'E',grade:'Developing',level:3,name:'New Adventurer'};
  return {tier:'—',grade:'Starting',level:1,name:'New Arrival'};
}
function missionFor(id){return MISSIONS.find(m=>m.id===id)}
function currentMission(){return missionFor(state.run?.mission)}
function actionButton(label,action,cls='',extra=''){return `<button class="game-btn ${cls}" data-action="${action}" ${extra}>${label}</button>`}
function hud(){
  const r=readiness(),rank=rankFor(r.pct);
  return `<header class="hud">
    <button class="brand-btn" data-action="map"><small>AN ADVENTURE IN</small>MADRID</button>
    <div class="xp-wrap"><span>LV ${rank.level}</span><div class="meter" aria-label="Mastery ${r.pct}%"><i style="width:${r.pct}%"></i></div><span>${r.pct}%</span></div>
    <div class="hud-stats"><button class="stat" data-action="guide" title="Field guide">📕 <span>Guide</span></button><button class="stat" data-action="achievements" title="Achievements">🏆 <span>${state.achievements.length}</span></button><div class="stat" title="Experience points">✨ <span>${state.xp}</span></div></div>
  </header>`;
}
function cityMap(){
  return `<svg viewBox="0 0 900 650" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="mapSky" x2="0" y2="1"><stop stop-color="#6f59b1"/><stop offset=".5" stop-color="#e98583"/><stop offset="1" stop-color="#f3b564"/></linearGradient><pattern id="blocks" width="90" height="70" patternUnits="userSpaceOnUse"><rect x="9" y="8" width="67" height="43" rx="9" fill="#f3d2a3" stroke="#633b70" stroke-width="5"/><path d="M19 8h47L54-3H30z" fill="#bd5365"/></pattern></defs>
    <rect width="900" height="650" fill="url(#mapSky)"/><circle cx="760" cy="95" r="52" fill="#ffd166" opacity=".9"/>
    <path d="M0 300C180 245 250 390 430 330s285-90 470-17v337H0z" fill="#563779"/><rect y="337" width="900" height="313" fill="url(#blocks)" opacity=".94"/>
    <path d="M-30 590C170 510 260 615 450 526S720 455 940 535" fill="none" stroke="#78d8e5" stroke-width="47" opacity=".85"/>
    <path d="M82 500L190 312 330 455 462 270 612 390 748 220" fill="none" stroke="#f9d57c" stroke-width="12" stroke-linecap="round" stroke-dasharray="4 26"/>
    <g fill="#468b67"><ellipse cx="735" cy="455" rx="120" ry="90"/><circle cx="688" cy="390" r="40"/><circle cx="802" cy="382" r="52"/></g><ellipse cx="750" cy="455" rx="65" ry="28" fill="#69c9db"/>
    <g fill="#ffffff4d"><path d="M0 160l80-65 80 61 76-88 98 87 98-112 110 110 80-80 110 86 68-38v190H0z"/></g>
  </svg>`;
}
function mapView(){
  const selected=missionFor(state.selected)||MISSIONS[0],r=readiness(),rank=rankFor(r.pct);
  const doneCount=Object.values(state.completed).filter(x=>x.cleared).length;
  const nodes=MISSIONS.map(m=>{
    const locked=m.n>state.unlocked,done=state.completed[m.id]?.cleared;
    return `<button class="map-node ${locked?'locked':done?'done':m.id===selected.id?'current':''}" style="left:${m.pos[0]}%;top:${m.pos[1]}%" data-action="select-mission" data-id="${m.id}" ${locked?'disabled':''} aria-label="${m.name}${locked?', locked':done?', completed':''}">${locked?'🔒':done?'✓':m.icon}<span class="node-label">${esc(m.short)}</span></button>`;
  }).join('');
  return `<section class="screen map-screen"><div class="screen-head"><div><div class="eyebrow">The Case of the Golden Compass</div><h1>Choose your route</h1><p class="lede">Travel across Madrid, complete Spanish encounters, and recover all seven compass shards.</p></div>${actionButton('Field guide','guide')}</div>
    <div class="map-layout"><section class="map-card" aria-label="Madrid mission map">${cityMap()}${nodes}<div class="map-legend">✓ cleared &nbsp; · &nbsp; 🔒 complete the previous mission</div></section>
    <aside class="sidebar"><section class="side-card mission-preview"><div class="location">${selected.icon} ${esc(selected.name)}</div><h2>Mission ${selected.n}: ${esc(selected.lesson)}</h2><p>${esc(selected.objective)}</p><div class="clue-slots" aria-label="${doneCount} of 7 compass shards found">${MISSIONS.map(m=>`<span class="clue ${state.completed[m.id]?.cleared?'found':''}">${state.completed[m.id]?.cleared?'◆':'?'}</span>`).join('')}</div>${selected.n<=state.unlocked?actionButton(state.completed[selected.id]?.cleared?'Replay mission':'Travel here','start-mission','primary',`data-id="${selected.id}"`):''}</section>
    <section class="side-card"><div class="rank-row"><div class="rank-badge">${rank.tier}</div><div class="rank-copy"><strong>${rank.name}</strong><small>${rank.grade} range · Level ${rank.level}/10</small></div></div><div class="mini-bars">${Object.entries(r.topicPct).slice(0,5).map(([t,p])=>`<div class="mini-bar"><span>${TOPICS[t][0].split(' ')[0]}</span><div class="meter"><i style="width:${p}%"></i></div><b>${p}</b></div>`).join('')}</div></section></aside></div></section>`;
}
function landmark(theme){
  const common=`<rect width="1000" height="520" fill="url(#sky)"/><circle cx="830" cy="85" r="48" fill="#ffd166"/><path d="M0 350L120 250l110 95 130-165 150 170 120-105 110 112 130-145 150 145v163H0z" fill="#4a3276" opacity=".6"/>`;
  const defs=`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#6f59b1"/><stop offset="1" stop-color="#f08a79"/></linearGradient></defs>`;
  const scenes={
    sunset:`<path d="M0 390h1000v130H0z" fill="#dc9756"/><g fill="#e7c694" stroke="#613c69" stroke-width="6"><rect x="300" y="210" width="400" height="210" rx="8"/><path d="M260 215l240-130 240 130z" fill="#c64d61"/><circle cx="500" cy="302" r="70" fill="#f6e4be"/></g>`,
    market:`<rect y="385" width="1000" height="135" fill="#d69a5d"/><g stroke="#583559" stroke-width="7"><path d="M180 210h640v220H180z" fill="#eed5aa"/><path d="M145 220l355-125 355 125z" fill="#c45562"/><path d="M220 260h560" stroke="#e86a5d" stroke-width="35" stroke-dasharray="70 35"/></g><g fill="#f3a43b">${[280,370,460,550,640,730].map(x=>`<circle cx="${x}" cy="375" r="22"/>`).join('')}</g>`,
    plaza:`<rect y="405" width="1000" height="115" fill="#d9a05f"/><g fill="#dfb982" stroke="#5d3766" stroke-width="7"><rect x="80" y="185" width="840" height="250"/><path d="M50 190l450-118 450 118z" fill="#af465c"/></g><g fill="#593463">${[150,260,370,520,650,780].map(x=>`<rect x="${x}" y="268" width="55" height="105" rx="25"/>`).join('')}</g>`,
    museum:`<rect y="410" width="1000" height="110" fill="#c08b58"/><g fill="#e6d0ab" stroke="#56345e" stroke-width="7"><rect x="170" y="188" width="660" height="240"/><path d="M130 195l370-120 370 120z" fill="#cf665b"/></g><g fill="#52335e">${[240,330,420,530,620,710].map(x=>`<rect x="${x}" y="250" width="42" height="175"/>`).join('')}</g>`,
    park:`<rect y="350" width="1000" height="170" fill="#52905d"/><ellipse cx="590" cy="435" rx="280" ry="70" fill="#68c5d3"/><g fill="#327554">${[90,190,820,910].map(x=>`<circle cx="${x}" cy="320" r="80"/><rect x="${x-12}" y="340" width="24" height="100" fill="#70443b"/>`).join('')}</g><path d="M440 420q140-85 280 0-140 70-280 0" fill="#f1c66d" stroke="#5a385f" stroke-width="7"/>`,
    palace:`<rect y="408" width="1000" height="112" fill="#cc985a"/><g fill="#f0d8ae" stroke="#57345f" stroke-width="7"><rect x="90" y="170" width="820" height="260"/><path d="M65 175h870L500 66z" fill="#d27762"/></g><g fill="#57345f">${[155,270,385,500,615,730,845].map(x=>`<rect x="${x}" y="250" width="40" height="130" rx="18"/>`).join('')}</g>`,
    station:`<rect y="400" width="1000" height="120" fill="#987057"/><g fill="#e4c79c" stroke="#57345f" stroke-width="7"><path d="M80 415V155h840v260"/><path d="M50 160L500 55l450 105z" fill="#b84c5f"/><circle cx="500" cy="280" r="115" fill="#8bd0d4"/></g><path d="M330 520l120-120h100l120 120M420 520l45-120M580 520l-45-120" stroke="#3b304e" stroke-width="10"/>`
  };
  return `<svg viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid slice">${defs}${common}${scenes[theme]||scenes.sunset}</svg>`;
}
function avatar(m){
  const accessory={
    scarf:`<path d="M104 182h98l-14 48-76-4z" fill="#ffd166"/>`,
    cap:`<path d="M88 84q62-65 137 1l-7 22H95z" fill="#315d7b"/><path d="M205 99h46q-12 25-51 20z" fill="#315d7b"/>`,
    glasses:`<g fill="none" stroke="#38243e" stroke-width="7"><rect x="102" y="112" width="48" height="30" rx="12"/><rect x="163" y="112" width="48" height="30" rx="12"/><path d="M150 124h13"/></g>`,
    coat:`<path d="M72 220l47-52h76l48 52 28 125H44z" fill="#f2eee2"/><path d="M153 184v152" stroke="#466e76" stroke-width="7"/>`,
    flower:`<g transform="translate(205 72)" fill="#ffd166"><circle r="11"/><circle cx="18" r="11"/><circle cx="9" cy="-15" r="11"/><circle cx="9" cy="12" r="7" fill="#b44f68"/></g>`,
    guard:`<path d="M80 85q75-70 150 0l-12 42H92z" fill="#293852"/><circle cx="155" cy="86" r="14" fill="#ffd166"/>`,
    beret:`<ellipse cx="153" cy="83" rx="78" ry="32" fill="#8b3358"/><circle cx="177" cy="55" r="10" fill="#8b3358"/>`
  }[m.accessory]||'';
  return `<svg viewBox="0 0 300 360" role="img" aria-label="${esc(m.npc)}">
    <ellipse cx="150" cy="342" rx="110" ry="18" fill="#180d2f" opacity=".45"/><path d="M55 350l28-138q12-55 67-55t70 55l30 138z" fill="${m.color}" stroke="#fff" stroke-opacity=".2" stroke-width="5"/>
    <circle cx="153" cy="123" r="72" fill="${m.skin}"/><path d="M82 125Q75 35 158 38q83 3 73 94-22-53-67-58-47 33-82 51z" fill="${m.hair}"/>
    <circle cx="126" cy="124" r="5" fill="#2c1c34"/><circle cx="182" cy="124" r="5" fill="#2c1c34"/><path d="M132 150q22 18 44 0" fill="none" stroke="#70384a" stroke-width="5" stroke-linecap="round"/>
    ${accessory}<path d="M83 215q-45 28-55 85" stroke="${m.skin}" stroke-width="22" stroke-linecap="round"/><path d="M218 217q42 30 48 82" stroke="${m.skin}" stroke-width="22" stroke-linecap="round"/>
  </svg>`;
}
function startMission(id){
  const m=missionFor(id); if(!m||m.n>state.unlocked)return;
  let ids=[...m.questions]; if(m.pick)ids=shuffle(ids).slice(0,m.pick);
  state.run={mission:id,phase:'intro',index:0,ids,answers:[],score:0,max:ids.length,xpEarned:0,hearts:3,selected:'',built:[],feedback:null};
  state.view='scene';save();render();
}
function shuffle(a){return a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])}
function sceneView(){
  const m=currentMission();
  return `<section class="screen scene"><div class="scene-stage" style="--scene:${m.color}">${landmark(m.theme)}<div class="scene-title">${m.icon} Mission ${m.n} · ${esc(m.name)}</div><div class="npc">${avatar(m)}</div><div class="dialogue"><div class="speaker">${esc(m.npc)}</div><p>${esc(m.intro)}</p><div class="dialogue-actions">${actionButton('Back to map','map')}${actionButton('Accept mission','begin-encounters','primary')}</div></div></div><div class="card side-card"><b>Objective:</b> ${esc(m.objective)} &nbsp; <span class="eyebrow">${esc(m.lesson)}</span></div></section>`;
}
function answerInput(q,run){
  const disabled=!!run.feedback;
  if(q.type==='choice')return `<div class="choices">${q.choices.map(x=>`<button class="choice ${run.selected===x?'selected':''} ${run.feedback?(tidy(x)===tidy(q.answer)?'good':run.selected===x?'bad':''):''}" data-action="choose" data-value="${esc(x)}" ${disabled?'disabled':''}>${esc(x)}</button>`).join('')}</div>`;
  if(q.type==='build'){
    const remaining=q.tokens.map((x,i)=>({x,i})).filter(o=>!run.built.includes(o.i));
    return `<div class="build-line">${run.built.map(i=>`<button class="chip" data-action="unbuild" data-index="${i}" ${disabled?'disabled':''}>${esc(q.tokens[i])}</button>`).join('')}</div><div class="chips">${remaining.map(o=>`<button class="chip" data-action="build" data-index="${o.i}" ${disabled?'disabled':''}>${esc(o.x)}</button>`).join('')}</div>`;
  }
  if(q.type==='write')return `<textarea id="answer" placeholder="Write your response in Spanish…" ${disabled?'disabled':''}>${esc(run.selected||'')}</textarea><div class="rubric-list">${q.rubric.map(r=>`<span>${esc(r.label)}</span>`).join('')}</div>`;
  return `<input class="text-answer" id="answer" value="${esc(run.selected||'')}" placeholder="Type your answer in Spanish" autocomplete="off" autocapitalize="off" spellcheck="false" ${disabled?'disabled':''}><div class="accent-keys" aria-label="Spanish characters">${['á','é','í','ó','ú','ü','ñ','¿','¡'].map(x=>`<button class="chip" data-action="accent" data-value="${x}" ${disabled?'disabled':''}>${x}</button>`).join('')}</div>`;
}
function encounterView(){
  const run=state.run,m=currentMission(),q=BY_ID[run.ids[run.index]],pct=Math.round(100*run.index/run.max);
  const kind={choice:'Choose your response',text:'Decode the clue',build:'Build the phrase',write:'Written mission'}[q.type];
  const icon={choice:'💬',text:'🔎',build:'🧩',write:'✍️'}[q.type];
  const feedback=run.feedback?`<div class="feedback ${run.feedback.score===1?'':run.feedback.score>0?'partial':'wrong'}"><strong>${esc(run.feedback.label)} · ${Math.round(run.feedback.score*100)}%</strong><p>${esc(q.type==='write'?`Model: ${q.model}`:q.explain)}</p></div>`:'';
  return `<section class="screen encounter-wrap"><div class="encounter-top"><span>${m.icon} ${esc(m.short)}</span><div class="meter"><i style="width:${pct}%"></i></div><span>${run.index+1} / ${run.max}</span></div>
    <article class="encounter-card"><div class="encounter-icon">${icon}</div><div class="kind">${kind} · ${TOPICS[q.topic][1]}</div><h2>${esc(q.prompt)}</h2>${q.context?`<div class="context">${esc(q.context)}</div>`:''}<div class="answer-zone">${answerInput(q,run)}</div>${feedback}
    <div class="answer-actions"><span class="hearts" aria-label="${run.hearts} hearts">${'♥'.repeat(run.hearts)}${'♡'.repeat(3-run.hearts)}</span><span class="grow"></span>${run.feedback?actionButton(run.index+1===run.max?'Finish mission':'Next encounter','next-encounter','primary'):actionButton('Check answer','check-answer','cyan')}</div></article></section>`;
}
function submitAnswer(){
  const run=state.run,q=BY_ID[run.ids[run.index]];
  let value=run.selected||'';
  if(q.type==='build')value=run.built.map(i=>q.tokens[i]).join(' ');
  if((q.type==='text'||q.type==='write')&&$('#answer'))value=$('#answer').value;
  if(!String(value).trim()){showToast('Add an answer first','The clue needs your best attempt.');return;}
  const result=grade(q,value); run.selected=value;run.feedback=result;run.answers.push({id:q.id,value,score:result.score});run.score+=result.score;state.attempts++;
  const old=state.questionScores[q.id]||0;state.questionScores[q.id]=Math.max(old,result.score);
  const gained=Math.round(20*result.score)+(result.score===1?5:0);state.xp+=gained;run.xpEarned+=gained;
  if(result.score===1){state.streak++;state.bestStreak=Math.max(state.bestStreak,state.streak);spark();}
  else{state.streak=0;if(result.score<.6)run.hearts=Math.max(0,run.hearts-1);}
  if(q.type==='write'&&result.score>=.66)state.written++;
  if(q.type==='text'&&result.score===1&&(q.accept||[]).some(a=>/[áéíóúüñ¿¡]/i.test(a)))state.exactAccents++;
  checkAchievements();save();render();
}
function nextEncounter(){
  const run=state.run;
  if(run.index+1>=run.max){finishMission();return;}
  run.index++;run.selected='';run.built=[];run.feedback=null;save();render();
}
function finishMission(){
  const run=state.run,m=currentMission(),pct=Math.round(100*run.score/run.max),cleared=pct>=60;
  const previous=state.completed[m.id];state.completed[m.id]={best:Math.max(previous?.best||0,pct),cleared:previous?.cleared||cleared};
  if(cleared)state.unlocked=Math.max(state.unlocked,Math.min(MISSIONS.length,m.n+1));
  const bonus=cleared?50:15;state.run.xpEarned+=bonus;state.run.result={pct,cleared,newShard:cleared&&!previous?.cleared};state.view='results';state.xp+=bonus;checkAchievements();save();render();
}
function resultsView(){
  const run=state.run,m=currentMission(),res=run.result,rank=rankFor(readiness().pct);
  return `<section class="screen results"><article class="card result-hero"><div class="result-orb">${res.cleared?'◆':'↻'}</div><div class="eyebrow">${res.cleared?'Compass shard recovered':'Clue trail incomplete'}</div><h1>${res.cleared?'Mission complete!':'Try the route again'}</h1><p class="lede" style="margin:auto">${res.cleared?`${m.npc} adds the ${m.name} shard to the golden compass.`:'Reach 60% to recover this shard. Review the answers below, then replay when ready.'}</p><div class="reward-row"><span class="reward">🎯 ${res.pct}% mission score</span><span class="reward">✨ ${run.xpEarned ?? Math.round(run.score*20)+(res.cleared?50:15)} XP earned</span><span class="reward">🏅 ${rank.tier==='—'?'Starting rank':rank.tier+'-tier overall'}</span></div><div>${actionButton('Return to Madrid map','map','primary')} ${actionButton('Replay mission','replay')}</div></article>
    <article class="side-card card"><h2>Encounter report</h2><div class="review-list">${run.answers.map((a,i)=>{const q=BY_ID[a.id];return `<div class="review-item"><strong>${i+1}. ${Math.round(a.score*100)}%</strong> ${esc(q.prompt)}<br><small>Your answer: ${esc(a.value)}</small></div>`}).join('')}</div></article></section>`;
}
function guideModal(){
  const r=readiness();
  const cards=Object.entries(TOPICS).map(([id,[name,lesson]])=>`<article class="guide-card"><h3>${esc(name)}</h3><p>${lesson} · Mastery ${r.topicPct[id]}%</p><div class="meter" style="margin-top:10px"><i style="width:${r.topicPct[id]}%"></i></div></article>`).join('');
  return `<div class="overlay" role="dialog" aria-modal="true" aria-label="Field guide"><section class="modal"><div class="modal-head"><div><div class="eyebrow">Spanish 1 · Complete coverage</div><h2>Field guide</h2><p class="lede">Mastery grows from your best score on varied encounters. Three strong encounters in every topic can reach 100%; S-tier begins at 90% overall.</p></div><button class="close" data-action="close-modal" aria-label="Close">×</button></div><div class="guide-grid">${cards}</div><p class="lede" style="margin-top:18px"><b>Partial credit:</b> missing accents or punctuation earn 90%; one minor spelling slip earns 80%; longer answers with two small slips earn 70%. Written missions score each required idea separately.</p></section></div>`;
}
const ACHIEVEMENTS=[
  ['first','🧭','First Steps','Clear one Madrid mission'],['streak','🔥','Hot Streak','Get 5 perfect answers in a row'],
  ['writer','✍️','Storyteller','Earn strong credit on a writing mission'],['accent','á','Accent Ace','Enter 3 accented answers perfectly'],
  ['explorer','🗺️','City Explorer','Clear 4 Madrid locations'],['compass','◆','Compass Keeper','Clear all 7 missions'],
  ['s','S','S-tier Scholar','Reach 90% overall mastery']
];
function achievementModal(){
  return `<div class="overlay" role="dialog" aria-modal="true" aria-label="Achievements"><section class="modal"><div class="modal-head"><div><div class="eyebrow">Adventure rewards</div><h2>Achievements</h2></div><button class="close" data-action="close-modal" aria-label="Close">×</button></div><div class="achievement-grid">${ACHIEVEMENTS.map(([id,icon,name,desc])=>`<article class="achievement ${state.achievements.includes(id)?'':'locked'}"><div class="icon">${icon}</div><strong>${name}</strong><small>${desc}</small></article>`).join('')}</div></section></div>`;
}
function checkAchievements(){
  const done=Object.values(state.completed).filter(x=>x.cleared).length,r=readiness().pct;
  const tests={first:done>=1,streak:state.bestStreak>=5,writer:state.written>=1,accent:state.exactAccents>=3,explorer:done>=4,compass:done>=7,s:r>=90};
  for(const [id,ok] of Object.entries(tests))if(ok&&!state.achievements.includes(id)){state.achievements.push(id);const a=ACHIEVEMENTS.find(x=>x[0]===id);setTimeout(()=>showToast('Achievement unlocked',`${a[1]} ${a[2]}`),250);}
}
function showToast(title,message){
  $('.toast')?.remove();clearTimeout(toastTimer);
  const el=document.createElement('div');el.className='toast';el.innerHTML=`<strong>${esc(title)}</strong>${esc(message)}`;document.body.append(el);toastTimer=setTimeout(()=>el.remove(),3000);
}
function spark(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  for(let i=0;i<8;i++){const el=document.createElement('span');el.className='spark';el.textContent=['✨','◆','★'][i%3];el.style.left=`${45+Math.random()*10}%`;el.style.top='55%';el.style.setProperty('--x',`${-90+Math.random()*180}px`);document.body.append(el);setTimeout(()=>el.remove(),950);}
}
function render(){
  let content=state.view==='scene'?sceneView():state.view==='encounter'?encounterView():state.view==='results'?resultsView():mapView();
  app.innerHTML=`<div class="shell">${hud()}${content}</div>`;
}
function resetProgress(){
  if(!confirm('Reset all Madrid adventure progress on this browser?'))return;
  state=blankState();save();render();
}
document.addEventListener('click',event=>{
  const b=event.target.closest('[data-action]');if(!b)return;
  const {action,id,value,index}=b.dataset;
  if(action==='map'){state.view='map';state.run=null;save();render();}
  if(action==='select-mission'){state.selected=id;save();render();}
  if(action==='start-mission')startMission(id);
  if(action==='begin-encounters'){state.view='encounter';state.run.phase='encounter';save();render();}
  if(action==='choose'&&!state.run.feedback){state.run.selected=value;render();}
  if(action==='build'&&!state.run.feedback){state.run.built.push(Number(index));render();}
  if(action==='unbuild'&&!state.run.feedback){state.run.built=state.run.built.filter(x=>x!==Number(index));render();}
  if(action==='accent'&&!state.run.feedback){const input=$('#answer');if(input){const start=input.selectionStart,end=input.selectionEnd;input.setRangeText(value,start,end,'end');state.run.selected=input.value;input.focus();}}
  if(action==='check-answer')submitAnswer();
  if(action==='next-encounter')nextEncounter();
  if(action==='replay')startMission(state.run.mission);
  if(action==='guide'){document.body.insertAdjacentHTML('beforeend',guideModal());}
  if(action==='achievements'){document.body.insertAdjacentHTML('beforeend',achievementModal());}
  if(action==='close-modal')b.closest('.overlay')?.remove();
  if(action==='reset')resetProgress();
});
app.addEventListener('input',event=>{if(event.target.id==='answer'&&state.run)state.run.selected=event.target.value;});
app.addEventListener('keydown',event=>{if(event.key==='Enter'&&event.target.id==='answer'&&!event.shiftKey&&!state.run.feedback){event.preventDefault();submitAnswer();}});
document.addEventListener('keydown',event=>{if(event.key==='Escape')$('.overlay')?.remove();});

render();
if(location.hash==='#field-guide')setTimeout(()=>document.body.insertAdjacentHTML('beforeend',guideModal()),50);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
