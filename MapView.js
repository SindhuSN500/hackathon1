// frontend/src/MapView.js
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';

/**
 * Utility: color by density score (0-100)
 */
function colorFromScore(score){
  if(score < 40) return '#2ecc71'; // green
  if(score < 70) return '#f1c40f'; // yellow/orange
  return '#e74c3c'; // red
}

function prettyTime(ms){
  if(!ms) return '—';
  return new Date(ms).toLocaleTimeString();
}

export default function MapView(){
  const [places, setPlaces] = useState([]);
  const [lastFetched, setLastFetched] = useState(null);

  async function fetchPlaces(){
    try{
      const res = await axios.get('http://localhost:4000/places');
      setPlaces(res.data);
      setLastFetched(Date.now());
    }catch(err){
      console.error('fetchPlaces error', err);
    }
  }

  useEffect(()=>{
    fetchPlaces();
    const id = setInterval(fetchPlaces, 10000); // poll every 10s
    return ()=> clearInterval(id);
  },[]);

  return (
    <div style={{height:'100vh', position:'relative'}}>
      <MapContainer center={[28.5443,77.1920]} zoom={16} style={{height:'100%'}}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>

        {places.map(p => {
          const now = Number(p.density ?? 0);
          const pred = p.prediction ? Number(p.prediction.predicted_density_score) : null;
          const delta = pred !== null ? Math.round(pred - now) : null;
          const sign = delta === null ? '' : (delta > 0 ? '▲' : (delta < 0 ? '▼' : '→'));
          // radius scaling: base 8 + up to 20px more for density
          const radius = 8 + (now/100) * 20;

          return (
            <CircleMarker
              key={p.id}
              center={[p.lat, p.lng]}
              radius={radius}
              pathOptions={{ color: colorFromScore(now), fillColor: colorFromScore(now), fillOpacity: 0.45, weight: 1.5 }}
            >
              <Popup>
                <div style={{minWidth:260}}>
                  <h3 style={{margin:'0 0 6px 0'}}>{p.name}</h3>
                  <div><b>Now:</b> {now} / 100</div>
                  <div><b>Devices:</b> {p.device_count}</div>
                  <div><b>Check-ins (60m):</b> {p.checkin_count}</div>
                  <div>
                    <b>Predicted (15m):</b> {pred !== null ? pred : '—'}
                    {delta !== null ? <span style={{marginLeft:8, color: delta>0 ? '#e74c3c' : (delta<0 ? '#2ecc71' : '#333')}}>{sign} {Math.abs(delta)}</span> : null}
                  </div>
                  {p.prediction && p.prediction.predicted_time ? <div style={{fontSize:12, color:'#666'}}><small>Pred time: {prettyTime(p.prediction.predicted_time)}</small></div> : null}

                  <div style={{marginTop:8}}>
                    <button onClick={async ()=>{
                      try{ await axios.post('http://localhost:4000/checkin',{place_id:p.id}); await fetchPlaces(); }
                      catch(e){ console.error(e); alert('Check-in failed'); }
                    }}>Check in</button>

                    <button style={{marginLeft:8}} onClick={async ()=>{
                      const density = prompt('Report density: 0=low,1=medium,2=high');
                      if(density === null) return;
                      try{ await axios.post('http://localhost:4000/report',{place_id:p.id, density: Number(density), comment: ''}); await fetchPlaces(); }
                      catch(e){ console.error(e); alert('Report failed'); }
                    }}>Report</button>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

      </MapContainer>

      {/* top-right legend + last-fetched */}
      <div style={{
        position:'absolute', top:12, right:12, background:'rgba(255,255,255,0.95)',
        padding:10, borderRadius:8, boxShadow:'0 2px 8px rgba(0,0,0,0.15)', fontSize:13, zIndex:1000
      }}>
        <div style={{marginBottom:6}}><b>Last fetched:</b> { lastFetched ? new Date(lastFetched).toLocaleTimeString() : '—' }</div>
        <div style={{display:'flex', gap:8, alignItems:'center', marginBottom:4}}>
          <div style={{width:12,height:12,background:colorFromScore(20),borderRadius:3}}></div><div>Low (&lt;40)</div>
        </div>
        <div style={{display:'flex', gap:8, alignItems:'center', marginBottom:4}}>
          <div style={{width:12,height:12,background:colorFromScore(50),borderRadius:3}}></div><div>Medium (40–70)</div>
        </div>
        <div style={{display:'flex', gap:8, alignItems:'center'}}>
          <div style={{width:12,height:12,background:colorFromScore(85),borderRadius:3}}></div><div>High (&gt;70)</div>
        </div>
      </div>
    </div>
  );
}
