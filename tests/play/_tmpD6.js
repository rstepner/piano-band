import {SCENARIOS} from './scenarios.js';
import {eachJob, errorsOf, record} from './record.js';
import {serve} from '../serve.js';
import {KEY, SEL} from './selectors.js';
import {byId, LESSONS} from './content.js';
const J=JSON.stringify, NEWEST={};
const base = JSON.parse(SCENARIOS.reunion.store);
const words = (t, s) => t.evalIn(s => document.querySelector(s).innerText, s);
const saved = t => t.evalIn(k => JSON.parse(localStorage[k]), KEY);
const many = n => { const s=J({...base}); const o=JSON.parse(s); o.pd={};o.mine={};o.fin={};o.last={};
 LESSONS.slice(0,n).forEach(l=>{o.pd[l.id]=l.parts.map(()=>1); const p=l.parts.findLast(p=>!p.kind); o.mine[p.id]=1;o.fin[p.id]=1;o.last[p.id]='2025-11-16';}); o.back={}; return J(o)};
const sizes=[[808,336],[667,375],[568,320],[640,300],[375,667],[320,568]];
const look = (n)=>({front:true,store:many(n),async run(t){ console.log(n,(await words(t,SEL.career)).replace(/\n/g,' | ')); await t.enter('career');
 for(const s of sizes){await t.resize(...s); const r=await t.evalIn(()=>{const x=document.querySelector('#warm .tell > div');return [x.scrollHeight,x.clientHeight,x.innerText.replace(/\n/g,' | ')]}); console.log(n,s.join('x'),J(r));}
 console.log(J((await saved(t)).day[1]))}});
const S={look2:look(2),look13:look(13),look40:look(40)};
const play=(cfg,how,after)=>({front:true,...(cfg&&{cfg}),store:many(6),async run(t){await t.enter('career');console.log(J((await saved(t)).day[1]));await t.tap('warmGo');await how(t);
 console.log(cfg?'mic':'midi',J(await words(t,'#warm .tell > div')),J((await saved(t)).back),J((await saved(t)).day[1]));}});
S.silent=play(null,async t=>{await t.adv(1000);for(let i=0;i<12;i++)await t.adv(8000);});
const all=Object.fromEntries([...Array(60).keys()].map(i=>[i,'wrong3']));
const ev={ledBeat:60000/byId('maryEven').bpm,until:SEL.told};
S.none=play(null,async t=>{await t.play('maryEven',{...ev,slips:Object.fromEntries(Object.keys(all).map(i=>[i,'wrong']))}).catch(e=>console.log('E',e.message));await t.adv(5000);await t.adv(5000);});
S.mic=play({midi:false,mic:true},async t=>{await t.adv(1600,'quiet');await t.play('maryEven',{beat:900,until:SEL.told})});
S.micbad=play({midi:false,mic:true},async t=>{await t.adv(1600,'quiet');await t.play('maryEven',{beat:900,until:SEL.told,slips:Object.fromEntries([3,7,11,15,19,23].map(i=>[i,'miss']))})});

Object.assign(SCENARIOS,S);
const server=await serve();
await eachJob(process.argv.slice(2).length?process.argv.slice(2):Object.keys(S),async(b,n)=>{const r=await record(b,n,{url:server.url});console.log('DONE',n,errorsOf(r))});
server.close();process.exit(0);
