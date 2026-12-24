"""Local İZ server. Use a TLS reverse proxy for internet play."""
import argparse
import asyncio
import json
import re
import secrets
import socket
import webbrowser
from collections import deque
from dataclasses import dataclass, field
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from websockets.asyncio.server import serve
from websockets.exceptions import ConnectionClosed

ROOT = Path(__file__).resolve().parent
ASSETS = {
    "/" + name: ROOT / name for name in
    ("index.html", "arena.css", "controls.js", "bots.js", "round.js",
     "map-store.js", "editor-board.js", "map-editor.js", "portals.js",
     "powers.js", "deployables.js", "objectives.js", "challenges.js",
     "territory.js", "modes.js", "tournament.js", "lobby.js", "peer-room.js", "netplay.js",
     "rooms27.js", "visual28.js", "career29.js", "arena30.js",
     "rooms27.css", "visual28.css", "career29.css", "arena30.css")
}
ASSETS["/"] = ASSETS["/index.html"]
TYPES = {".html": "text/html", ".css": "text/css", ".js": "text/javascript"}
VERSION = json.loads((ROOT / "package.json").read_text(encoding="utf-8-sig"))["version"]
COMMANDS = frozenset("0123456")
attempts = {}
pairs = {}
rooms = {}


def http(connection, request):
    path = urlsplit(request.path).path
    if path in ("/room", "/lobby", "/arena"):
        return None
    asset = ASSETS.get(path)
    if not asset:
        return connection.respond(404, "Not found")
    content = asset.read_text(encoding="utf-8-sig")
    if asset.suffix == ".html":
        content = content.replace("<title>", '<meta name="iz-relay" content="local"><title>', 1)
    response = connection.respond(200, content)
    del response.headers["Content-Type"]
    response.headers["Content-Type"] = TYPES[asset.suffix] + "; charset=utf-8"
    response.headers["Cache-Control"] = "no-store"
    return response


@dataclass
class Room:
    host: object
    capacity: int
    players: dict = field(default_factory=dict)
    identities: dict = field(default_factory=dict)


def allow(address):
    # Bound short-code attempts. Don't retain inactive client addresses.
    now = asyncio.get_running_loop().time()
    for ip in list(attempts):
        if now - attempts[ip][-1] >= 60:
            del attempts[ip]
    if address not in attempts and len(attempts) >= 4096:
        return False
    recent = attempts.setdefault(address, deque())
    while recent and now - recent[0] >= 60:
        recent.popleft()
    if len(recent) >= 30:
        return False
    recent.append(now)
    return True


async def host_room(ws, capacity):
    if len(rooms) >= 1000:
        return await ws.send("error busy")
    code = f"{secrets.randbelow(1000000):06d}"
    while code in rooms:
        code = f"{secrets.randbelow(1000000):06d}"
    room = rooms[code] = Room(ws, capacity)
    try:
        await ws.send("code " + code)
        async for frame in ws:
            if isinstance(frame, str) and re.fullmatch(r"kick [123]",frame):
                i = int(frame[-1])
                client = room.players.pop(i, None)
                room.identities.pop(i, None)
                if client:
                    await ws.send(f"left {i}")
                    try:
                        await client.send("error kicked")
                        await client.close(4003, "kicked")
                    except ConnectionClosed:
                        pass
                continue
            if not isinstance(frame, str) or not frame.startswith("!"):
                break
            # Each frame is a complete snapshot. A slow viewer may skip one.
            for client in list(room.players.values()):
                if client.transport.get_write_buffer_size() > 65536:
                    continue
                try:
                    await asyncio.wait_for(client.send(frame), timeout=0.3)
                except (TimeoutError, ConnectionClosed):
                    client.transport.abort()
    finally:
        rooms.pop(code, None)
        await asyncio.gather(*(c.close(4001, "host left") for c in list(room.players.values())))


async def join_room(ws, code, name, identity=None):
    room = rooms.get(code)
    if room is None:
        return await ws.send("error missing")
    if not isinstance(identity,str) or not re.fullmatch("[a-f0-9]{32}",identity):
        identity = None
    slot = next((i for i,v in room.identities.items() if identity and identity==v),None)
    if slot is None:
        slot = next((i for i in range(1, room.capacity) if i not in room.players), None)
    if slot is None:
        return await ws.send("error full")
    old = room.players.get(slot)
    room.identities[slot] = identity
    room.players[slot] = ws
    try:
        if old:
            await room.host.send(f"left {slot}")
            await old.close(4002, "rejoined")
            if room.players.get(slot) is not ws:
                return
        await ws.send(f"seat {slot}")
        await room.host.send(f"add {slot} {name}")
        social = deque()
        async for cmd in ws:
            if room.players.get(slot) is not ws or not isinstance(cmd,str):
                break
            if re.fullmatch(r"ping [0-9]{1,16}",cmd):
                await ws.send("pong "+cmd[5:])
                continue
            if cmd.startswith("social ") and len(cmd)<=487:
                now=asyncio.get_running_loop().time()
                while social and now-social[0]>2:
                    social.popleft()
                if len(social)<12:
                    social.append(now)
                    await room.host.send(f"social {slot} {cmd[7:]}")
                continue
            if cmd in ("ready 0", "ready 1"):
                await room.host.send(f"ready {slot} {cmd[-1]}")
                continue
            if cmd not in COMMANDS:
                break
            await room.host.send(f"key {slot} {cmd}")
    finally:
        if room.players.get(slot) is ws:
            room.players.pop(slot)
            if rooms.get(code) is room:
                await room.host.send(f"left {slot}")


async def lobby(ws):
    if not allow(ws.remote_address[0]):
        return await ws.send("error limit")
    try:
        hello = json.loads(await asyncio.wait_for(ws.recv(), 10))
        if not isinstance(hello, dict):
            return
    except (ValueError, RecursionError):
        return
    if hello.get("version") != VERSION:
        return await ws.send("error version")
    if hello.get("action") == "create" and type(hello.get("count")) is int and 2 <= hello["count"] <= 4:
        return await host_room(ws, hello["count"])
    code, name = hello.get("code"), hello.get("name")
    if (hello.get("action") == "join" and isinstance(code, str)
            and len(code) == 6 and code.isascii() and code.isdigit()
            and isinstance(name, str) and name.isprintable() and 1 <= len(name.strip()) <= 14):
        return await join_room(ws, code, name.strip(),hello.get('clientId'))
    await ws.send("error invalid")


async def legacy(ws):
    """Compatibility with existing single-guest relay invites."""
    query = parse_qs(urlsplit(ws.request.path).query)
    host = query.get("host", [""])[0]
    token = query.get("room", [""])[0]
    if host in ("1", "2", "3"):
        token = secrets.token_urlsafe(16)
        pair = pairs[token] = [ws, None, host]
    elif not host and token in pairs and pairs[token][1] is None:
        pair = pairs[token]
        pair[1] = ws
    else:
        return
    try:
        if host:
            await ws.send("code " + token)
        else:
            await ws.send("start " + pair[2])
            await pair[0].send("start " + pair[2])
        async for msg in ws:
            other = pair[1 if host else 0]
            if other and isinstance(msg, str) and (host or msg in COMMANDS):
                await other.send(msg)
    finally:
        pairs.pop(token, None)
        await asyncio.gather(*(peer.close() for peer in pair[:2] if peer))


async def handler(ws):
    try:
        async with asyncio.timeout(14400):
            if urlsplit(ws.request.path).path == "/arena":
                from arena_service import arena
                if allow(ws.remote_address[0]):
                    await arena.handle(ws, VERSION)
            elif urlsplit(ws.request.path).path == "/lobby":
                await lobby(ws)
            else:
                await legacy(ws)
    except (TimeoutError, ConnectionClosed):
        pass


def choose_address():
    addresses = ["127.0.0.1"]
    for addr in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
        ip = addr[4][0]
        if ip not in addresses and ip.startswith(("192.168.", "10.", "172.")):
            if ip.startswith("172.") and not 16 <= int(ip.split(".")[1]) <= 31:
                continue
            addresses.append(ip)
    print("1  Bu bilgisayarda dene")
    for i, addr in enumerate(addresses[1:], 2):
        print(f"{i}  Aynı ağdaki arkadaşlarınla oyna ({addr})")
    print("Ağ seçeneğini yalnız güvendiğin bir ağda kullan.")
    while True:
        answer = input("Seçim [1]: ").strip() or "1"
        if answer in {str(i+1) for i in range(len(addresses))}:
            return addresses[int(answer)-1]


async def main(bind, port, launch=False):
    async with serve(handler, bind, port, process_request=http, max_size=2_000_000,
                     max_queue=8, close_timeout=2, server_header=None):
        url = f"http://{bind}:{port}/"
        print(f"İZ {VERSION} · {url}", flush=True)
        if launch:
            if bind != "127.0.0.1":
                print("Arkadaşın da aynı ağda yukarıdaki adresi açsın.")
            print("Arena → Hesap aç veya Online → Oda kur. Oyun boyunca pencereyi açık tut. Çıkış için Ctrl+C.")
            webbrowser.open(url)
        await asyncio.Future()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--bind", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    launch = parser.add_mutually_exclusive_group()
    launch.add_argument("--play", action="store_true")
    launch.add_argument("--open-local", action="store_true")
    args = parser.parse_args()
    try:
        address = "127.0.0.1" if args.open_local else choose_address() if args.play else args.bind
        asyncio.run(main(address, args.port, args.play or args.open_local))
    except OSError as error:
        raise SystemExit(f"Sunucu başlatılamadı. Adres ve portu kontrol et. {error}") from error
    except KeyboardInterrupt:
        pass
