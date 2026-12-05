let chartOverlay='Mood only'
function overlayControls(){return '<label class="overlay-control">Compare with <select onchange="chartOverlay=this.value;render()">'+options(['Mood only','Sleep','PHQ-9','GAD-7'],chartOverlay)+'</select></label>'}
function overlaySeries(xFor){
  if(chartOverlay==='Mood only')return ''
  const sleep=chartOverlay==='Sleep',maximum=sleep?24:screens[chartOverlay][1]
  const rows=(sleep?sleepEntries().map(x=>({day:x.day,v:x.hours})):state.screens.filter(x=>x.kind===chartOverlay).map(x=>({day:x.date,v:x.score}))).filter(x=>x.day>=past(range-1)&&x.day<=currentDay()).sort((a,b)=>a.day.localeCompare(b.day))
  if(!rows.length)return '<text x="250" y="12">No '+esc(chartOverlay)+' entries in this period</text>'
  const pts=rows.map(x=>[xFor(x.day),104-x.v/maximum*84])
  return '<polyline fill="none" stroke="#95526e" stroke-width="2" stroke-dasharray="4 2" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+pts.map(([x,y],i)=>'<circle r="4" cx="'+x+'" cy="'+y+'" fill="#95526e"><title>'+rows[i].day+' · '+chartOverlay+' · '+rows[i].v+(sleep?' h':' points')+'</title></circle>').join('')+'<text x="330" y="12">'+chartOverlay+' · 0–'+maximum+(sleep?' h':' pts')+'</text>'
}

