// backend/scripts/simulate.js
const axios = require('axios');
const BACKEND = 'http://localhost:4000';
const PLACES = [1,2,3];
let tick = 0;

async function step(){
  tick++;
  for(const p of PLACES){
    let base = 10;
    if(p===1) base = 20 + Math.floor(10*Math.sin(tick/3) + tick/3);
    if(p===2) base = 30 + Math.floor(3*Math.cos(tick/5));
    if(p===3) base = 5 + Math.floor((tick%10) > 6 ? 30 : 2);
    const device_count = Math.max(0, base + Math.floor(Math.random()*5 -2));
    try {
      await axios.post(`${BACKEND}/wifi_count`, {place_id: p, device_count});
    } catch(err) {
      // ignore network errors (backend might be down)
    }
    if(Math.random() < 0.4){
      const checkins = Math.floor(Math.random()*3);
      for(let i=0;i<checkins;i++){
        try {
          await axios.post(`${BACKEND}/checkin`, {place_id: p});
        } catch(err) {}
      }
    }
  }
  console.log('tick', tick, '— posted wifi & some checkins');
}

setInterval(step, 5000);
step();
