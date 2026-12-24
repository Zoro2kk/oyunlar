"""Authoritative 1v1 and server-local accounts. One event loop per database."""
import asyncio
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
from collections import deque
from pathlib import Path
from websockets.exceptions import ConnectionClosed

NAME = re.compile(r"[A-Za-z0-9_ÇĞİÖŞÜçğıöşü]{3,14}")
DIR = ((1,0),(0,1),(-1,0),(0,-1))


class Accounts:
    def __init__(self, file):
        self.db = sqlite3.connect(file)
        self.db.executescript("""
          CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY, handle TEXT UNIQUE, name TEXT,
            salt BLOB, verifier BLOB, rating INTEGER DEFAULT 1000,
            games INTEGER DEFAULT 0, wins INTEGER DEFAULT 0);
          CREATE TABLE IF NOT EXISTS requests (
            src INTEGER, dst INTEGER, PRIMARY KEY(src,dst));
        """)
        self.jobs = asyncio.Semaphore(2)

    async def login(self, name, password, create):
        if not isinstance(name,str) or not NAME.fullmatch(name) or not isinstance(password,str) or not 10<=len(password)<=128:
            return None
        key=name.casefold()
        row=self.db.execute("SELECT id,salt,verifier FROM users WHERE handle=?", (key,)).fetchone()
        salt=row[1] if row else secrets.token_bytes(16)
        async with self.jobs:
            verifier=await asyncio.to_thread(hashlib.scrypt,password.encode(),salt=salt,
                n=2**17,r=8,p=1,maxmem=192*1024*1024,dklen=32)
        if not create:
            return row[0] if row and hmac.compare_digest(verifier,row[2]) else None
        if row:
            return None
        with self.db:
            cur=self.db.execute("INSERT OR IGNORE INTO users(handle,name,salt,verifier) VALUES(?,?,?,?)",
                                (key,name,salt,verifier))
            return cur.lastrowid if cur.rowcount else None

    def profile(self, uid):
        name,elo,total,wins=self.db.execute("SELECT name,rating,games,wins FROM users WHERE id=?",(uid,)).fetchone()
        top=self.db.execute("SELECT name,rating,games,wins FROM users WHERE games>0 ORDER BY rating DESC,wins DESC,id LIMIT 50").fetchall()
        people=self.db.execute("""SELECT u.name, a.src IS NOT NULL, b.src IS NOT NULL FROM users u
              LEFT JOIN requests a ON a.src=? AND a.dst=u.id
              LEFT JOIN requests b ON b.src=u.id AND b.dst=?
              WHERE a.src IS NOT NULL OR b.src IS NOT NULL ORDER BY u.name""",(uid,uid)).fetchall()
        return dict(kind='profile',id=uid,name=name,elo=elo,total=total,wins=wins,top=top,people=people)

    def friend(self, uid, name, remove):
        if not isinstance(name,str) or not NAME.fullmatch(name):
            return
        other=self.db.execute("SELECT id FROM users WHERE handle=?", (name.casefold(),)).fetchone()
        if not other or other[0]==uid:
            return
        target=other[0]
        with self.db:
            if remove:
                self.db.execute("DELETE FROM requests WHERE (src=? AND dst=?) OR (src=? AND dst=?)",
                                (uid,target,target,uid))
            else:
                if self.db.execute("SELECT count(*) FROM requests WHERE src=? OR dst=?", (uid,uid)).fetchone()[0]>=100:
                    return
                self.db.execute("INSERT OR IGNORE INTO requests VALUES(?,?)",(uid,target))
        return target

    def result(self, players, winner):
        a,b=[self.db.execute("SELECT rating FROM users WHERE id=?",(i,)).fetchone()[0] for i in players]
        diff=round(32*((0.5 if winner<0 else int(winner==0))-1/(1+10**((b-a)/400))))
        with self.db:
            for i,uid in enumerate(players):
                self.db.execute("UPDATE users SET rating=rating+?, games=games+1,wins=wins+? WHERE id=?",
                                (diff if i==0 else -diff,int(winner==i),uid))


class Duel:
    def __init__(self, ids, names, ranked):
        self.ids=ids
        self.ranked=ranked
        self.elapsed=-3000
        self.end=None
        self.reason=''
        self.radius=0
        self.serial=secrets.randbits(48)
        self.cells={}
        self.add=[]
        self.drop=[]
        self.p=[]
        for i,name in enumerate(names):
            actor=dict(i=i,name=name,x=9 if i==0 else 86,y=28,d=2*i,live=True,
                       q=[],turnAck=0,next=95,period=95,jumps=0,cd=0,kills=0,jump=False)
            self.p.append(actor)
            self.mark(actor,-1)

    def mark(self,p,prev):
        k=p['y']*96+p['x']
        v=[p['i'],max(0,self.elapsed),prev]
        self.cells[k]=v
        self.add.append([k,v])

    def command(self,uid,d):
        if self.elapsed<0 or self.end is not None or type(d)!=int or not 0<=d<=4:
            return
        p=self.p[self.ids.index(uid)]
        q=p['q']
        if d==4:
            if self.elapsed>=p['cd']:
                p['jump']=True
        else:
            p['turnAck']+=1
            if len(q)<2 and d%2!=(q[-1] if q else p['d'])%2:
                q.append(d)

    def inside(self,x,y):
        r=self.radius
        return r<=x<96-r and r<=y<56-r

    def tick(self):
        if self.end is not None:
            return
        self.elapsed+=5
        t=self.elapsed
        if t<=0:
            return
        if t>=90000:
            self.end=-1
            self.reason='Süre doldu'
            return
        if t%15000==0:
            self.radius+=2
        if t%50==0:
            for k,v in list(self.cells.items()):
                if t-v[1]>=30000:
                    self.drop.append(k)
                    del self.cells[k]
        dead=[not self.inside(p['x'],p['y']) for p in self.p]
        if t==self.p[0]['next']:
            moves=[]
            heads={(p['x'],p['y']) for p in self.p}
            for i,p in enumerate(self.p):
                if p['q']:
                    p['d']=p['q'].pop(0)
                u,v=DIR[p['d']]
                x,y=p['x']+u,p['y']+v
                if (p['jump'] and t>=p['cd'] and (x,y) not in heads and self.inside(x,y)
                        and y*96+x in self.cells and self.inside(x+u,y+v)
                        and (y+v)*96+x+u not in self.cells):
                    x,y=x+u,y+v
                    p['cd']=t+15000
                    p['jumps']+=1
                p['jump']=False
                p['next']+=95
                dead[i]|=not self.inside(x,y) or y*96+x in self.cells
                moves.append((x,y))
            if moves[0]==moves[1]:
                dead=[True,True]
            for i,p in enumerate(self.p):
                if not dead[i]:
                    prev=p['y']*96+p['x']
                    x,y=moves[i]
                    link=abs(p['x']-x)+abs(p['y']-y)==1
                    p.update(x=x,y=y)
                    self.mark(p,prev if link else -1)
        if any(dead):
            self.end=-1 if all(dead) else int(dead[0])
            self.reason='Çarpışma'
            for i,p in enumerate(self.p):
                p['live']=not dead[i]
                if self.end==i:
                    p['kills']=1

    def packet(self):
        return dict(kind='duel',serial=self.serial,t=max(0,self.elapsed),ready=max(0,-self.elapsed),
                    p=self.p,put=self.add,drop=self.drop,r=self.radius,ranked=self.ranked,
                    winner=self.end,reason=self.reason)


async def send(ws,data):
    try:
        await asyncio.wait_for(ws.send(json.dumps(data,separators=(',',':'),ensure_ascii=False)),1)
        return True
    except (TimeoutError,ConnectionClosed):
        return False

class Arena:
    def __init__(self):
        self.users={}
        self.queue={}
        self.matches={}
        self.store=None
        self.tasks=set()

    async def notify(self, uid):
        if uid in self.users:
            await send(self.users[uid],self.store.profile(uid))

    def start(self, a,b,ranked):
        names=[self.store.profile(uid)['name'] for uid in (a,b)]
        game=Duel((a,b),names,ranked)
        for uid in game.ids:
            self.queue.pop(uid,None)
            self.matches[uid]=game
        task=asyncio.create_task(self.run(game))
        self.tasks.add(task)
        task.add_done_callback(self.tasks.discard)

    async def run(self, game):
        links=[self.users.get(uid) for uid in game.ids]
        clock=asyncio.get_running_loop().time
        start=clock()
        try:
            while True:
                goal=min(90000,int((clock()-start)*1000)-3000)
                while game.elapsed+5<=goal and game.end is None:
                    game.tick()
                if game.end is not None and game.ranked:
                    self.store.result(game.ids,game.end)
                packet=game.packet()
                finished=game.end is not None
                ok=await asyncio.gather(*(send(link,packet) if link else asyncio.sleep(0,result=False) for link in links))
                if finished:
                    break
                game.add=[]
                game.drop=[]
                if not all(ok) and game.end is None:
                    game.end=-1 if not any(ok) else ok.index(True)
                    game.reason='Bağlantı koptu'
                await asyncio.sleep(.04)
        finally:
            for uid in game.ids:
                self.matches.pop(uid,None)
            await asyncio.gather(*(self.notify(uid) for uid in game.ids))

    async def action(self,uid,msg):
        ws=self.users[uid]
        op=msg.get('op')
        game=self.matches.get(uid)
        if game:
            if op=='move':
                game.command(uid,msg.get('d'))
            if op=='leave' and game.end is None:
                game.end=1-game.ids.index(uid)
                game.reason='Oyuncu çekildi'
            return
        if op=='profile':
            await self.notify(uid)
        elif op in ('friend','remove'):
            other=self.store.friend(uid,msg.get('name'),op=='remove')
            if other is None:
                return await send(ws,dict(kind='error',message='Oyuncu bulunamadı veya davet sınırına ulaşıldı.'))
            await self.notify(uid)
            await self.notify(other)
        elif op=='queue':
            ranked=msg.get('ranked') is True
            candidates=[other for other,value in self.queue.items() if value==ranked and other!=uid]
            if candidates:
                self.start(secrets.choice(candidates),uid,ranked)
            else:
                self.queue[uid]=ranked
                await send(ws,dict(kind='queue',ranked=ranked))
        elif op in ('cancel','leave'):
            self.queue.pop(uid,None)
            await self.notify(uid)

    async def handle(self,ws,version):
        uid=None
        try:
            raw=await asyncio.wait_for(ws.recv(),15)
            if not isinstance(raw,str) or len(raw)>1024:
                return
            msg=json.loads(raw)
            if not isinstance(msg,dict) or msg.get('version')!=version:
                return await send(ws,dict(kind='error',message='Sunucu ve oyun sürümleri farklı.'))
            if msg.get('op') not in ('register','login'):
                return
            if self.store is None:
                path=Path(os.environ.get('IZ_ARENA_DB',str(Path.home()/'.iz-arena'/'oyuncular.sqlite3')))
                path.parent.mkdir(parents=True,exist_ok=True)
                self.store=Accounts(path)
            account=await self.store.login(msg.get('name'),msg.get('password'),msg['op']=='register')
            del raw,msg
            if not account or account in self.users or account in self.matches:
                return await send(ws,dict(kind='error',message='İşlem yapılamadı. Bilgileri ve açık oturumları kontrol et.'))
            uid=account
            self.users[uid]=ws
            await self.notify(uid)
            recent=deque()
            async for raw in ws:
                if not isinstance(raw,str) or len(raw)>512:
                    break
                now=asyncio.get_running_loop().time()
                while recent and now-recent[0]>1:
                    recent.popleft()
                if len(recent)>=36:
                    break
                recent.append(now)
                msg=json.loads(raw)
                if isinstance(msg,dict):
                    await self.action(uid,msg)
        except (ValueError,RecursionError,ConnectionClosed,TimeoutError):
            pass
        finally:
            if uid is not None:
                self.queue.pop(uid,None)
                self.users.pop(uid,None)
                game=self.matches.get(uid)
                if game and game.end is None:
                    game.end=1-game.ids.index(uid)
                    game.reason='Rakip ayrıldı'


arena=Arena()

