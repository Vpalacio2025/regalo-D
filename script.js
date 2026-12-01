const intro = document.getElementById('intro');
const awakening = document.getElementById('awakening');
const eyeScene = document.getElementById('eyeScene');
const story = document.getElementById('story');
const ending = document.getElementById('ending');
const curtain = document.getElementById('transitionCurtain');
const soundToggle = document.getElementById('soundToggle');
const letterDialog = document.getElementById('letterDialog');
const chapters = [
  { eyebrow:'CAPÍTULO I · UNA INFANCIA DIFÍCIL', title:'Antes de poder elegir', text:'Gaara nació en un mundo que decidió temerle antes de conocerlo. Desde muy pequeño, fue tratado como alguien peligroso, alguien de quien los demás debían mantenerse lejos. En lugar de recibir el cariño y la seguridad que un niño necesita, tuvo que aprender a vivir con miradas de miedo y rechazo.', note:'Mereces cariño y ternura, sin tener que hacer nada para ganártelos.', image:'childhood.jpg' },
  { eyebrow:'CAPÍTULO II · CRECER DEMASIADO PRONTO', title:'Le exigieron ser fuerte', text:'Sin el refugio de sus padres y rodeado de responsabilidades que nunca debieron recaer sobre él, Gaara tuvo que crecer antes de tiempo. Le enseñaron a desconfiar, a protegerse y a cargar con un peso que no había elegido. Su soledad terminó convirtiéndose en una armadura.', note:'No tienes que poder con todo a solas; también mereces descansar y dejarte cuidar.', image:'loneliness.jpg' },
  { eyebrow:'CAPÍTULO III · ENCONTRAR A OTROS', title:'La amistad abrió una puerta', text:'Pero su historia no quedó detenida en el dolor. Al conocer personas que se acercaron a él sin reducirlo a sus miedos, Gaara descubrió algo nuevo: podía confiar, podía cuidar y también podía ser querido. Poco a poco comprendió que no estaba condenado a vivir aislado.', note:'Ojalá siempre encuentres personas que te escuchen, te cuiden y te quieran tal como eres.', image:'friendship.jpg' },
  { eyebrow:'CAPÍTULO IV · ELEGIR SER MEJOR', title:'El pasado no decidió su final', text:'Gaara no pudo cambiar lo que vivió, pero sí pudo decidir qué hacer con ello. Aprendió a mirar a los demás con empatía y a convertirse en alguien que protege, en vez de alguien que solo espera ser herido. Su pasado siguió formando parte de él, pero dejó de ser lo único que lo definía.', note:'Avanza a tu ritmo: mereces una vida llena de calma, ilusión y momentos felices.', image:'growth.jpg' }
];
let index = 0;
let started = false;
let audioContext = null;
let masterGain = null;
let musicOn = true;
let noteTimer = null;
let awakeningTimer = null;
const notes = [146.83,174.61,220,196,164.81,130.81];
// El GIF dura 3,52 s por vuelta; se muestra una sola vuelta aunque esté configurado en bucle.
const awakeningDuration = 3520;
const awakeningGif = document.querySelector('.awakening-gif');

function show(scene){ [intro,awakening,eyeScene,story,ending].forEach(s=>{s.classList.remove('active');s.setAttribute('aria-hidden','true')}); scene.classList.add('active');scene.setAttribute('aria-hidden','false'); }
function startAmbientMusic(){
  if(!musicOn || audioContext) return;
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC) return;
  audioContext=new AC(); masterGain=audioContext.createGain(); masterGain.gain.value=.055; masterGain.connect(audioContext.destination);
  // Paisaje sonoro original y discreto, no es una grabación de la banda sonora de Naruto.
  const pad=audioContext.createOscillator(); const padGain=audioContext.createGain(); pad.type='sine';pad.frequency.value=73.42;padGain.gain.value=.22;pad.connect(padGain);padGain.connect(masterGain);pad.start();
  const noiseBuffer=audioContext.createBuffer(1,audioContext.sampleRate*4,audioContext.sampleRate);const noiseData=noiseBuffer.getChannelData(0);for(let i=0;i<noiseData.length;i++)noiseData[i]=Math.random()*2-1;
  const wind=audioContext.createBufferSource();const windHighpass=audioContext.createBiquadFilter();const windLowpass=audioContext.createBiquadFilter();const windGain=audioContext.createGain();const gust=audioContext.createOscillator();const gustDepth=audioContext.createGain();
  wind.buffer=noiseBuffer;wind.loop=true;windHighpass.type='highpass';windHighpass.frequency.value=90;windLowpass.type='lowpass';windLowpass.frequency.value=650;windGain.gain.value=.24;gust.frequency.value=.12;gustDepth.gain.value=.1;
  wind.connect(windHighpass);windHighpass.connect(windLowpass);windLowpass.connect(windGain);windGain.connect(masterGain);gust.connect(gustDepth);gustDepth.connect(windGain.gain);wind.start();gust.start();
  let n=0;
  const playNote=()=>{ if(!audioContext||!musicOn)return; const osc=audioContext.createOscillator();const gain=audioContext.createGain();osc.type='triangle';osc.frequency.value=notes[n++%notes.length];gain.gain.setValueAtTime(.0001,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.14,audioContext.currentTime+.7);gain.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+3.4);osc.connect(gain);gain.connect(masterGain);osc.start();osc.stop(audioContext.currentTime+3.5); };
  playNote();noteTimer=window.setInterval(playNote,3000);
}
function stopMusic(){if(masterGain)masterGain.gain.setTargetAtTime(0,audioContext.currentTime,.12);if(noteTimer)clearInterval(noteTimer);musicOn=false;soundToggle.innerHTML='♫ <span>SONIDO: SILENCIADO</span>';}
function resumeMusic(){musicOn=true;soundToggle.innerHTML='♫ <span>SONIDO: ACTIVADO</span>';if(audioContext){audioContext.resume();masterGain.gain.setTargetAtTime(.055,audioContext.currentTime,.2)}else startAmbientMusic();}
function playCrystalChimes(count){if(!musicOn||!audioContext)return;const tones=[659.25,783.99,987.77,1174.66];for(let i=0;i<count;i++){const start=audioContext.currentTime+i*.24;[1,2.01,2.73].forEach((partial,partIndex)=>{const osc=audioContext.createOscillator();const gain=audioContext.createGain();osc.type='sine';osc.frequency.value=tones[(index+i)%tones.length]*partial;gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(partIndex===0?.045:.018/(partIndex),start+.025);gain.gain.exponentialRampToValueAtTime(.0001,start+2.4-partIndex*.35);osc.connect(gain);gain.connect(masterGain);osc.start(start);osc.stop(start+2.5)})}}
function begin(){if(started)return;started=true;startAmbientMusic();show(awakening);awakeningGif.addEventListener('load',()=>{if(started&&awakening.classList.contains('active'))awakeningTimer=window.setTimeout(continueFromAwakening,awakeningDuration)},{once:true});awakeningGif.src=awakeningGif.dataset.src}
function continueFromAwakening(){if(!started||!awakening.classList.contains('active'))return;if(awakeningTimer)window.clearTimeout(awakeningTimer);awakeningTimer=null;show(eyeScene);window.setTimeout(()=>{curtain.classList.add('cover');window.setTimeout(()=>{show(story);curtain.classList.remove('cover');renderChapter()},850)},3600)}
function renderChapter(){const c=chapters[index];story.style.setProperty('--chapter-image',"url('assets/images/"+c.image+"')");document.getElementById('chapterEyebrow').textContent=c.eyebrow;document.getElementById('chapterTitle').textContent=c.title;document.getElementById('chapterText').textContent=c.text;document.getElementById('chapterNote').textContent=c.note;document.getElementById('chapterCount').textContent=String(index+1).padStart(2,'0')+' / '+String(chapters.length).padStart(2,'0');document.getElementById('progressBar').style.width=((index+1)/chapters.length*100)+'%';const inner=document.querySelector('.story-inner');inner.style.animation='none';void inner.offsetWidth;inner.style.animation='textRise 1.2s forwards'}
function advance(){if(!started)return;if(story.classList.contains('active')){if(index<chapters.length-1){index++;renderChapter();playCrystalChimes(index)}else{show(ending);playCrystalChimes(chapters.length)}}}
intro.addEventListener('click',begin);
story.addEventListener('click',advance);
soundToggle.addEventListener('click',e=>{e.stopPropagation();if(!audioContext){startAmbientMusic();return}musicOn?stopMusic():resumeMusic()});
document.getElementById('restart').addEventListener('click',()=>{started=false;index=0;if(awakeningTimer)window.clearTimeout(awakeningTimer);awakeningTimer=null;awakeningGif.removeAttribute('src');show(intro);curtain.classList.remove('cover')});
document.getElementById('openLetter').addEventListener('click',()=>letterDialog.showModal());
document.getElementById('closeLetter').addEventListener('click',()=>letterDialog.close());
letterDialog.addEventListener('click',event=>{if(event.target===letterDialog)letterDialog.close()});
// Permite avanzar con teclado, además de pulsar/tocar la pantalla.
window.addEventListener('keydown',e=>{if(['Enter',' ','ArrowRight'].includes(e.key)){if(!started)begin();else advance()}});
