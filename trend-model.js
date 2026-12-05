// A deterministic logistic model for simulated trend labels. No health outcomes
// or patient records are used for training. Features describe week-to-week changes.
function trainTrendModel(){
  let seed=29
  function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  function scenario(){
    const mood=random()*2-1,lowDays=random(),sleep=random()*2-1,screen=random()*2-1
    const x=[1,mood,lowDays,sleep,screen]
    const label=Number(1.7*mood+lowDays+.33*sleep+.23*screen>1.22)
    return {x,label}
  }
  const train=Array.from({length:640},scenario),test=Array.from({length:160},scenario)
  const weights=[0,0,0,0,0]
  const estimate=x=>1/(1+Math.exp(-x.reduce((v,n,i)=>v+n*weights[i],0)))
  for(let epoch=0;epoch<32;epoch++)for(const {x,label} of train){
    const error=label-estimate(x)
    for(let k=0;k<weights.length;k++)weights[k]+=.035*(error*x[k]-.0008*weights[k])
  }
  const correct=test.filter(({x,label})=>Number(estimate(x)>=.5)===label).length
  return {estimate,correct,total:test.length}
}
let fittedTrendModel
function trendModel(){return fittedTrendModel??=trainTrendModel()}

