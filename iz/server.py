"""Optional room server. Put behind HTTPS for access over the Internet."""
import asyncio
import secrets
from pathlib import Path
from aiohttp import web, WSMsgType

rooms = {}

def asset(name):
    path = Path(__file__).with_name(name)

    async def serve(request):
        return web.FileResponse(path)

    return serve

async def room(request):
    ws = web.WebSocketResponse(heartbeat=20, max_msg_size=65536)
    await ws.prepare(request)
    host = request.query.get('host')
    token = secrets.token_urlsafe(16) if host else request.query.get('room','')
    if host in ('1','2','3'):
        pair = [ws, None, host]
        rooms[token] = pair
        await ws.send_str('code '+token)
    elif not host and token in rooms and not rooms[token][1]:
        pair = rooms[token]
        pair[1] = ws
        await ws.send_str('start '+pair[2])
        await pair[0].send_str('start '+pair[2])
    else:
        await ws.close()
        return ws
    try:
        async with asyncio.timeout(14400):
            async for msg in ws:
                if msg.type != WSMsgType.TEXT:
                    break
                other = pair[1 if host else 0]
                if other and (host or msg.data in ('0','1','2','3','4','5','6')):
                    await other.send_str(msg.data)
    except (TimeoutError, ConnectionError):
        pass
    finally:
        rooms.pop(token, None)
        for sock in pair[:2]:
            if sock is not None and not sock.closed:
                await sock.close()
    return ws

app = web.Application()
app.add_routes([web.get('/room', room)])
for asset_name in ('index.html', 'arena.css', 'controls.js', 'bots.js', 'round.js',
                   'map-store.js', 'editor-board.js', 'map-editor.js', 'portals.js',
                   'powers.js', 'deployables.js', 'objectives.js', 'challenges.js', 'territory.js', 'modes.js', 'tournament.js'):
    url = '/' if asset_name == 'index.html' else '/' + asset_name
    app.router.add_get(url, asset(asset_name))
if __name__ == '__main__':
    web.run_app(app, host='127.0.0.1', port=8765)
