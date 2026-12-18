// WebAudio synth: no audio files, every sound is an oscillator envelope.
window.GT = window.GT || {};
GT.audio = { ctx:null, muted:false,
  ensure(){ if(!this.ctx){ try{ this.ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
    if(this.ctx && this.ctx.state==="suspended") this.ctx.resume(); },
  tone(freq,dur,type="sine",gain=0.08,slide=0){ if(this.muted) return; this.ensure(); if(!this.ctx) return;
    const t=this.ctx.currentTime, o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.type=type; o.frequency.setValueAtTime(freq,t);
    if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(40,freq+slide),t+dur);
    g.gain.setValueAtTime(gain,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t+dur+0.02); },
  play(name){ const m={click:[660,.06,"triangle"],play:[392,.14,"triangle",.09,180],hit:[140,.16,"sawtooth",.07,-70],
    spell:[880,.25,"sine",.08,-420],draw:[520,.08,"sine"],win:[523,.5,"triangle",.1,260],lose:[220,.6,"sawtooth",.06,-120],
    reward:[784,.3,"triangle",.09,196]}[name]; if(m) this.tone(m[0],m[1],m[2],m[3]||0.08,m[4]||0); }
};
