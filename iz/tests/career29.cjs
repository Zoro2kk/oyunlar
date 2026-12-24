'use strict'
// node tests/career29.cjs, no browser or network needed.
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const path=require('node:path')
const records=new Map()
const state={
  games:{classic:[],race:[]},arenaOnline:{userId:null},O:{game:'classic'},
  guest:null,peers:{},mode:'menu',
  localStorage:{setItem:(k,v)=>records.set(k,v)},
  read:(k,d)=>records.has(k)?JSON.parse(records.get(k)):d,
  text(){},click(){}
}
const code=fs.readFileSync(path.join(__dirname,'..','career29.js'),'utf8')
const {init,sync,award,style,equipped,parse,earn,load,store,daily}=vm.runInNewContext(
  code.replace('return {init,sync,award,style,equipped}','return {init,sync,award,style,equipped,parse,earn,load,store,daily}')+
  '\ncareer29',state)
function packet(serial){
  return {serial,p:[0,1,2,3].map(i=>({i,name:'Oyuncu '+i,time:9000,kills:i===0?3:0,
    pickups:1,jumps:1,bot:i===2,remote:i===3})),winners:[0],champions:[0]}
}
state.G=packet(1)
init()
sync()
state.mode='run'
sync()
state.mode='end'
award()
const first=load(0)
assert.equal(first.wins,1)
assert.equal(first.kills,3)
assert.equal(first.rounds,1)
assert.equal(first.matches,1)
assert(first.xp>=120)
assert.equal(load(1).matches,1)
assert.equal(load(1).wins,0)
assert.equal(load(2).rounds+load(3).rounds,0)
award()
sync()
assert.deepEqual(first,load(0))
store(0,{...first,ship:1,trail:3})
assert.equal(equipped().ship,1)
assert.equal(equipped().trail,0)
state.G=packet(2)
state.mode='menu'
sync()
assert.equal(state.G.p[0].ship,1)
state.arenaOnline.userId='second'
sync()
assert.equal(load(0).rounds,0)
assert.equal(equipped().ship,0)
assert.equal(state.G.p[0].ship,0)
store(0,{xp:900,ship:3,trail:2})
state.guest=3
state.G=packet(3)
state.mode='end'
sync()
assert.equal(load(0).wins,0)
assert.equal(load(0).matches,0,'Joining the results screen is not participation')
state.G=packet(4)
state.mode='run'
sync()
assert.equal(style(state.G.p[3],'ship'),3)
assert.equal(style(state.G.p[3],'trail'),2)
state.mode='round'
const before=JSON.stringify(state.G)
sync()
assert.equal(JSON.stringify(state.G),before)
state.G=packet(4)
sync()
assert.equal(load(0).rounds,1)
assert.equal(load(0).roundWins,0)
assert.equal(load(0).matches,0)
state.G=packet(5)
state.mode='run'
sync()
state.G.champions=[3]
state.G.winners=[3]
state.mode='end'
sync()
assert.equal(load(0).rounds,2)
assert.equal(load(0).wins,1)
assert.equal(load(0).best,1)
assert.equal(load(0).roundWins,1)
assert.equal(load(1).matches,1)
state.arenaOnline.userId=null
assert.equal(load(0).matches,1)
assert.equal(load(0).xp,first.xp)
let save=parse(null,20)
const summary={p:packet(1).p[0],game:'classic',won:true,champion:true,ended:true}
const completed=[]
for(let i=0;i<6;i++)completed.push(...earn(save,{...summary,game:i%2?'race':'classic'}).rewards)
assert.equal(completed.filter(t=>t[0]==='rounds'&&t[1]===1).length,1)
for(const task of daily(20))assert.equal(completed.filter(t=>t===task).length,1)
const next=parse(save,21)
assert.equal(next.daily.rounds,0)
assert.equal(next.rounds,6)
assert.equal(next.xp,save.xp)
assert.equal(earn(next,summary).rewards.filter(t=>t[0]==='rounds'&&t[1]===1).length,0)
assert.equal(parse({ship:3,trail:999,xp:-100},22).ship,0)
state.localStorage.setItem=()=>{throw Error('device full')}
store(0,{...first,ship:1})
assert.equal(load(0).ship,1)
console.log('PASS career: player and account isolation, host/guest XP, duplicate snapshots, daily reset, badges, level locks, storage fallback')
