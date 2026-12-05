const moodCharacters = [
  { light:'#e7d8ff', mid:'#ba9de4', dark:'#8a71bc', shape:'M13 42Q9 29 18 20Q29 10 43 13Q59 16 61 33L63 48Q62 58 50 58L24 59Q14 58 13 49Z', eyes:'M23 35l7-2m13 0 7 2', mouth:'M31 46q5-6 11 0' },
  { light:'#ffdfc9', mid:'#f0b292', dark:'#c98972', shape:'M10 45Q12 34 24 16Q34 4 45 17L60 40Q68 55 53 59Q37 63 18 58Q8 55 10 45Z', eyes:'M24 36l6-1m12 0 6 1', mouth:'M32 46q4-3 9-1' },
  { light:'#ffefac', mid:'#eacc75', dark:'#b79f57', shape:'M11 33Q11 16 25 14L49 13Q61 15 62 31L61 47Q59 60 47 60H26Q12 60 11 47Z', eyes:'M25 33v4m22-4v4', mouth:'M32 46h9' },
  { light:'#c9fbe5', mid:'#8fd8bc', dark:'#58ac93', shape:'M10 37Q9 15 30 12Q54 7 61 27Q68 50 50 59Q33 67 18 55Q11 49 10 37Z', eyes:'M22 35q3-5 7 0m12 0q3-5 7 0', mouth:'M30 42q7 9 15-1' },
  { light:'#c4edff', mid:'#96c9f3', dark:'#699bcc', shape:'M36 11Q48 4 52 18Q67 18 62 32Q74 43 59 49Q58 65 43 58Q33 70 25 58Q11 63 12 49Q-1 40 11 31Q6 17 22 18Q25 5 36 11Z', eyes:'M21 33q4-6 8 0m12 0q4-6 8 0', mouth:'M28 40q9 16 18 0Z' }
]
function face(i) {
  const c=moodCharacters[i], id='mood-shade-'+i
  return '<svg class="face" viewBox="0 0 72 72" aria-hidden="true"><defs><radialGradient id="'+id+'" cx=".33" cy=".21" r=".86"><stop stop-color="'+c.light+'"/><stop offset=".61" stop-color="'+c.mid+'"/><stop offset="1" stop-color="'+c.dark+'"/></radialGradient></defs>'+
    '<ellipse cx="37" cy="63" rx="20" ry="3" fill="'+c.dark+'" opacity=".19"/><path d="'+c.shape+'" fill="url(#'+id+')"/>'+
    '<path d="M19 26q2-6 9-8" fill="none" stroke="white" opacity=".49" stroke-width="3" stroke-linecap="round"/>'+
    '<g stroke="#34434e" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+c.eyes+'"/><path d="'+c.mouth+'" '+(i===4?'fill="#34434e"':'')+'/></g></svg>'
}

