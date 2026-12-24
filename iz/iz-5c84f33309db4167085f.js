'use strict'
document.head.appendChild(document.createElement("style")).textContent="\n*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 30% 0,#20204b,#090918 68%);min-height:100vh;color:#f4f5ff;font:14px system-ui;display:grid;place-items:center;color-scheme:dark}\nmain{width:min(96vw,calc(166vh - 313px),1160px);min-width:min(96vw,650px);padding:10px 0}main.wide{width:min(96vw,calc(175vh - 332px),1360px)}\nnav,header,footer,#scores,.row{display:flex;align-items:center;gap:7px;flex-wrap:wrap}header,footer{justify-content:space-between}h1{margin:0;font:italic 1000 36px Arial;letter-spacing:-2px}small{font:600 11px monospace;letter-spacing:1px;color:#b3b3d3}\nbutton,select,input,textarea{font:600 13px system-ui;border:1px solid #424269;border-radius:9px;color:white;background:#20203e;padding:9px;min-width:0}button,select,label,input[type=color]{cursor:pointer}button:hover{border-color:#ada1ff}button:disabled{opacity:.5;cursor:default}.hot{background:#ccff5b;color:#111421;border:0;padding:11px 22px}#scores{margin:10px 0;flex-wrap:nowrap}article{background:#171833;flex:1;min-width:0;padding:8px 13px;border-bottom:2px solid;border-radius:10px;font-weight:bold;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}b{float:right;font:800 21px monospace}article small{display:block;margin-top:4px}section{position:relative;isolation:isolate}canvas{display:block;width:100%;border-radius:12px;outline:2px solid #52517a;background:#0c0d20}aside{position:absolute;inset:0;display:grid;place-content:center;text-align:center;justify-items:center;background:#09091838}h2{margin:0;font:italic 1000 clamp(26px,5vw,66px) Arial;letter-spacing:-.055em;text-shadow:0 4px #583bbc;overflow-wrap:anywhere}p,footer{color:#c7c8e4;line-height:1.55}aside p{background:#101128ea;padding:6px 12px;border-radius:9px}footer{margin-top:10px;font-size:12px}dialog{background:#171831;border:1px solid #535682;border-radius:18px;color:white;width:min(94vw,660px);padding:22px}dialog::backdrop{background:#060617c9}h3{font-size:22px;margin:0 0 14px}label{display:flex;align-items:center;gap:6px;background:#222343;border-radius:9px;padding:9px}input{accent-color:#ccff5b}input[type=color]{padding:2px;height:38px;width:40px}.row{margin:10px 0}.group{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:6px;margin:12px 0}textarea{width:100%;height:66px}#cup{font-size:54px;animation:win .65s infinite alternate} @keyframes win{to{transform:translateY(-10px) rotate(7deg)}}[hidden]{display:none!important}#msg{color:#ccff5b}#clock{font:700 13px monospace;color:#cbff56}#panel{max-width:95%}\narticle small{white-space:normal;overflow-wrap:anywhere}article span{display:block;overflow:hidden;text-overflow:ellipsis}\n.version{font:700 11px monospace;letter-spacing:.04em;color:#ccff5b;border:1px solid #ccff5b66;border-radius:5px;padding:3px 5px;vertical-align:middle}\n.player{border-top:1px solid #373859;padding:12px 0;gap:6px}\n.player small{flex-basis:100%;color:#c4c5ea}\n.player input:not([type]),.player input[type=text]{flex:1;width:80px}\n.player select,.player label{padding:8px}\n.player .level{color:#ccff5b;border-color:#ccff5b77}\n.presets button{text-align:left;line-height:1.7;padding:10px 12px}\n.presets small{display:block;font:11px system-ui;letter-spacing:0;color:inherit;opacity:.85}\nbutton[aria-pressed=true]{background:#ccff5b;color:#111421;border-color:#ccff5b}\n.actions{justify-content:center;gap:10px}\n#panel{justify-self:center;max-width:min(95%,800px)}\n#hint{border-radius:12px;width:fit-content;margin:12px auto 18px}\n#result,#feed,#events{white-space:pre-line;line-height:1.7;overflow-wrap:anywhere}\n#result,#feed{width:fit-content;padding:6px 14px;font-weight:600}\n#result{margin:0 auto 16px;color:#d7dae9;border-top:1px solid #393b60;padding-top:12px}\n#feed{background:#0a0b21ef;border-radius:10px;font-size:13px;position:absolute;right:10px;top:10px;color:#ffcad9;pointer-events:none}\n#events{color:#dadbf7;font-variant-numeric:tabular-nums}\ndialog:has(#film){width:min(94vw,1000px,calc(165vh - 355px));min-width:min(94vw,480px)}\n#film{margin:16px 0}\n#clip{max-width:100%}\n.transport{gap:12px}\n#toggle{min-width:92px}\n#elapsed{font:12px monospace}\n#seek{flex:1;padding:0}\n.scroll{overflow:auto}\ntable{width:100%;margin:15px 0;border-collapse:collapse;text-align:right;font-variant-numeric:tabular-nums}\nth,td{padding:12px 6px;border-bottom:1px solid #373859;white-space:nowrap}\nth{color:#adafd0;font-size:12px}\nth:first-child,td:first-child{text-align:left;font-weight:700}\naside{grid-template-columns:minmax(0,1fr);align-items:center;overflow:auto}\n#stage{display:block;color:#ccff5b;letter-spacing:.2em;margin:0 auto 10px}\n#stage:empty{display:none}\n#panel:has(#result:not([hidden])){background:linear-gradient(135deg,#171831fa,#0e1026f5);border:1px solid #55557c;border-radius:20px;padding:24px 36px;box-shadow:0 12px 60px #06071680}\n#panel:has(#result:not([hidden])) h2{font-size:clamp(26px,4vw,48px)}\n#cup{font-size:40px}\n#play{font-size:15px;min-width:132px}\n#play:hover{background:#dfff96;box-shadow:0 0 22px #ccff5b26}\nbutton:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid #43faff;outline-offset:2px}\n@media(max-height:740px){\n #panel:has(#result:not([hidden])){padding:12px 18px}\n #cup{font-size:25px}\n #hint{margin:6px auto}\n #result{margin-bottom:10px}\n}\n\n/* Game selection and tournament board */\n#games{color:#ccff5b;border-color:#738253}\ndialog:has(#gameGrid){width:min(94vw,730px);background:linear-gradient(145deg,#1c1d3c,#11122a)}\n#gameGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:16px 0}\n#gameGrid button{position:relative;display:grid;justify-items:start;gap:4px;text-align:left;background:#10112a;border:1px solid #383b60;padding:14px;color:#f5f6ff;transition:background .15s,border-color .15s}\n#gameGrid svg{width:25px;height:25px;color:var(--accent);margin-bottom:6px}\n#gameGrid span{font-size:16px;font-weight:750}\n#gameGrid small{font:500 12px system-ui;letter-spacing:0}\n#gameGrid button:hover,#gameGrid [aria-pressed=true]{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 9%,#12142c)}\n#gameGrid [aria-pressed=true]::after{content:'✓';position:absolute;right:12px;top:12px;width:18px;height:18px;border-radius:50%;background:var(--accent);color:#11122a;text-align:center;line-height:18px}\n#gameInfo{color:#d5d5ef;font-size:14px;line-height:1.5;min-height:63px}\n.pick{justify-content:space-between;border-top:1px solid #373959;padding-top:12px}\n#requirements{font-weight:600;color:#b7bad7}\n#bracket{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:left;margin:10px auto 16px}\n#bracket div{background:#161833;border:1px solid #434568;border-radius:10px;padding:10px 14px;min-width:125px}\n#bracket .now{border-color:#bded57;background:#242944}\n#bracket span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:bold;max-width:160px;margin-top:5px}\n#bracket small{text-transform:uppercase}\n#panel:has(#bracket:not([hidden])){padding:12px 18px}\n#panel:has(#bracket:not([hidden])) h2{font-size:clamp(24px,4vw,42px)}\n#panel:has(#bracket:not([hidden])) #hint{margin:5px auto}\n#panel:has(#bracket:not([hidden])) #cup{font-size:26px}\n#scores:has(article:nth-child(4)) small{letter-spacing:0}\n#feed{max-width:65%}\n#msg{overflow-wrap:anywhere}\n\n/* Power selection and the two inventory slots. */\n#loadout.active{color:#68e6fc;border-color:#4387a5}\ndialog:has(#pool){width:min(94vw,820px);background:linear-gradient(155deg,#1c1e3e,#111229)}\n#usage{display:grid;grid-template-columns:repeat(4,1fr);margin:12px 0}\n#usageHint{margin:6px 0 14px;font-size:13px}\n#poolBar strong{margin-right:auto;color:#d5daef}\n#poolBar button{font-size:12px;padding:6px 10px}\n#pool{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0 16px}\n#pool button{display:flex;position:relative;align-items:center;gap:10px;text-align:left;line-height:1.25;padding:8px 26px 8px 10px;background:#111228;border-color:#383958;color:#cbcbe2}\n#pool button[aria-pressed=true]{background:color-mix(in srgb,var(--tone) 7%,#13142c);color:white;border-color:color-mix(in srgb,var(--tone) 34%,#212342)}\n#pool button:hover{border-color:var(--tone)}\n#pool i{flex:none;font:700 19px system-ui;display:grid;place-items:center;width:30px;height:30px;background:#313254;color:#a0a4c7;border-radius:50%}\n#pool [aria-pressed=true] i{background:var(--tone);color:#111329}\n#pool button::after{content:\"\";position:absolute;right:9px;border:1px solid #515375;width:12px;height:12px;border-radius:4px;text-align:center;line-height:1}\n#pool [aria-pressed=true]::after{content:\"✓\";color:#15162c;background:var(--tone);border-color:var(--tone)}\n#pool small{display:block;font:400 12px system-ui;color:#b9bdd8;letter-spacing:0;margin-top:2px}\n.slots{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:6px}\n.powerSlot:only-child{grid-column:1/-1}\n@media(max-width:620px){#usage{grid-template-columns:1fr 1fr}}\n.slots.locked{opacity:.5}\n.powerSlot{display:flex;align-items:center;gap:6px;border-radius:5px;background:#0b0d21;padding:4px;color:#9094b6;min-width:0;font:600 12px system-ui}\n.powerSlot kbd{padding:2px 5px;border:1px solid #4c5170;border-radius:4px;background:#1d203c;color:#dedff4;min-width:21px;text-align:center;font:700 11px monospace}\n.powerSlot span{min-width:0}\nmain.inventory{width:min(96vw,calc(166vh - 380px),1160px)}\nmain.wide.inventory{width:min(96vw,calc(175vh - 415px),1360px)}\n.inventory #scores:has(article:nth-child(4)) article{padding:7px}\n.inventory #scores:has(article:nth-child(4)) .powerSlot{font-size:11px;gap:3px}\n@media(max-height:820px){\n dialog:has(#pool){padding:15px 20px}\n #pool button{padding-block:6px}\n #pool{margin:8px 0}\n #usageHint{margin:6px 0}\n #usage{margin:8px 0}\n}\n\n@media(max-height:755px){\n main>header nav{gap:4px}\n main>header nav :is(button,select){padding:7px;font-size:12px}\n main>header h1{font-size:30px}\n main>header h1 small{letter-spacing:0}\n main #scores{margin:6px 0}\n}\n\n/* Map editor. The canvas always has the same aspect ratio as the game. */\ndialog:has(#studio){width:min(96vw,1160px,max(949px,calc(168vh - 115px)));max-height:96vh;padding:20px 22px;background:linear-gradient(140deg,#1b1e3e,#14152d 70%)}\ndialog:has(#studio)>header{margin-bottom:15px}\ndialog:has(#studio) h3{margin:0}\n#studio{display:grid;grid-template-columns:minmax(0,1fr) 238px;gap:14px 20px}\n#studio svg{flex:none;width:17px;height:17px}\n#studio button{display:inline-flex;align-items:center;justify-content:center;gap:6px}\n#studio button:not(.hot),#studio input,#studio select{height:38px}\n#studio :is(input,select,textarea){background:#0f112a;width:100%;border-color:#43466e}\n#studio textarea{height:74px;resize:vertical;word-break:break-all;font:13px monospace;padding:9px}\n#studio input:focus,#studio textarea:focus{outline:2px solid #55ffe4}\n#workbench{min-width:0;align-self:start}\n#workbench[inert]{opacity:.58}\n#mapPreview,#mapTools{min-height:38px;margin-bottom:12px;gap:5px}\n#mapPreview{display:flex;align-items:center;gap:15px}\n#mapPreview strong{font-size:18px;color:#ccff5b}\n#mapPreview span{font-size:13px;color:#c5c9e8}\n#mapTools button{padding:7px 10px;font-size:13px}\n#mapTools #undo{margin-left:auto}\n#mapTools [aria-pressed=false]{background:#191b37;color:#d5dafa}\n#mapTools [data-tool=gate][aria-pressed=true]{background:#55ffe4;border-color:#55ffe4}\n#mapTools [data-tool=erase][aria-pressed=true]{background:#ff9aab;border-color:#ff9aab}\n#deleteMap:hover,#clear:hover:enabled{border-color:#ff859b;color:#ffacbd}\n#board{display:block;width:100%;height:auto;border-radius:9px;outline:1px solid #51567e}\n#board.drawing{touch-action:none;cursor:crosshair}\n.boardBar{display:flex;justify-content:space-between;color:#b2b9dd;font:600 12px monospace;white-space:pre;margin-top:12px}\n#mapSide{border-left:1px solid #383b5d;padding-left:20px;min-width:0}\n#mapSide label{display:block;color:#d1d6f2;background:none;font-size:13px;font-weight:650;padding:0;margin:12px 0 6px;cursor:default}\n#mapSide .mapLabel{display:flex;justify-content:space-between;align-items:baseline}\n#mapSide .mapLabel label{margin-top:0}\n#mapSize{letter-spacing:0;font-size:11px;color:#aeb7dc}\n#mapSide button{width:100%;margin-top:9px}\n#mapSide .mapRow{flex-wrap:nowrap;gap:6px}\n#mapSide .mapRow button{width:auto}\n#newMap{flex:1}\n#newMap,#openCustom,#importMap{color:#ccff5b;border-color:#778959}\n#mapSide p{font-size:13px;line-height:1.5;color:#b8bfe1;margin:13px 0 0}\n#mapSide #sampleMap{margin-top:14px}\n#mapSide #shareMap{color:#7ee8ff;border-color:#457284}\n#mapSide #backMap{margin:0}\n#mapSharing label{margin-top:18px}\n#mapFooter{grid-column:1/-1;display:flex;justify-content:space-between;border-top:1px solid #393d62;padding-top:14px}\n#mapMessage{color:#b2b9dd;font-size:13px;line-height:1.4;flex:1;min-width:180px}\n#mapMessage.notice{color:#ffda86}\n@media(max-height:780px) and (min-width:951px){\n dialog:has(#studio){padding-block:14px}\n #mapSide label{margin-top:9px}\n #mapSide button:not(.hot),#mapSide :is(input,select){height:34px}\n #mapSide p{margin-top:9px}\n}\n@media(max-width:950px){\n #studio{grid-template-columns:1fr}\n #mapSide{border-left:0;border-top:1px solid #383b5d;padding:10px 0 0}\n #mapSide #mapSettings,#mapSide #mapSharing{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n #mapSide #mapSettings>*:not(button),#mapSide #mapSharing>*{grid-column:1/-1}\n #mapSide #mapSettings button{margin-top:0}\n #mapTools button{padding:6px 8px}\n}\n\n/* The 12 game cards fit in three rows on a desktop. */\n@media(min-width:960px) {\n dialog:has(#gameGrid){width:min(94vw,940px)}\n #gameGrid{grid-template-columns:repeat(4,minmax(0,1fr))}\n}\n#gameGrid .newMode::before{content:'YENİ';position:absolute;top:15px;right:40px;color:var(--accent);font:700 10px monospace;letter-spacing:.09em}\n#gameGrid .newMode{background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 9%,#10112a),#10112a)}\n#gameGrid .newMode[aria-pressed=true]{border-color:var(--accent)}\n@media(max-width:640px){\n #gameGrid{grid-template-columns:repeat(2,minmax(0,1fr))}\n #gameGrid button{padding:10px}\n #gameGrid .newMode::before{right:32px;top:12px}\n}\n#game.swipe,#touchPad button{touch-action:none;user-select:none}\n#touchPad{margin:10px 0;gap:5px;justify-content:center}\n#touchPad button{min-width:44px;min-height:48px;padding:6px;flex:1;font-size:13px;overflow-wrap:anywhere}\n#swipeHint{width:100%;text-align:center;color:#ccff5b;font-weight:600}\n#touchGoal{display:none}\n@media(orientation:landscape) and (max-height:550px){\n #touchGoal:not(:empty){display:block;font-size:12px;text-align:center;overflow-wrap:anywhere}\n main:has(#game.swipe){min-width:0;width:98vw;display:grid;grid-template-columns:minmax(0,1fr) 105px;gap:8px;padding:2px}\n main:has(#game.swipe) :is(header,footer,#scores small,#scores .slots){display:none}\n main:has(#game.swipe) #scores{grid-column:1;margin:0;font-size:11px}\n main:has(#game.swipe) article{padding:2px 5px}\n main:has(#game.swipe) article b{font-size:13px}\n main:has(#game.swipe) section{align-self:center}\n #game.swipe{max-height:calc(98dvh - 34px);width:auto;max-width:100%;margin:auto}\n #touchPad{grid-column:2;grid-row:1/3;flex-direction:column;margin:0;align-self:center}\n #touchPad button{width:100%}\n}\n/* Lobby */\n#poster,#identity{display:none}\nbody.lobby{background:radial-gradient(ellipse at 18% 28%,#24145588,transparent 56%),radial-gradient(ellipse at 92% 82%,#0e494a40,transparent 50%),#080913}\n.lobby main[class]{width:min(94vw,1040px);min-width:0;display:flex;flex-direction:column;gap:16px;padding:22px 0}\n.lobby main>header{gap:12px}\n.lobby h1{font:italic 1000 45px Arial;letter-spacing:-4px;color:#ccff5b}\n.lobby h1 small{font:800 11px system-ui;letter-spacing:2px;color:white}\n.lobby .version{color:#a9a7bf;border:0}\n.lobby main>header button,.lobby footer button,.lobby #count{background:#141521;border:1px solid #303144;border-radius:10px;padding:10px;color:#dbddea}\n.lobby #online{color:#60eeff;border-color:#246475}\n.lobby main button:hover{border-color:#ad9bff;filter:brightness(1.19)}\n.lobby main button:active{transform:translateY(1px)}\n.lobby section{order:1;display:grid;grid-template-columns:1.55fr 1fr;box-shadow:0 24px 80px #0005;border:1px solid #393958;border-radius:24px;overflow:hidden;background:#131421}\n.lobby #game{display:none}\n.lobby #poster{display:flex;flex-direction:column;justify-content:space-between;position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 60% 10%,#372779,#13122d 75%)}\n.scene,#poster:after{position:absolute;inset:0;width:100%;height:100%;z-index:-2}\n#poster:after{content:\"\";background:linear-gradient(transparent 34%,#0b0c20aa 60%,#0b0c1f 92%);z-index:-1}\n#posterBar{display:flex;align-items:center;justify-content:space-between;padding:22px 26px;gap:6px}\n#posterBar button,#modeNumber{border:1px solid #ffffff35;background:#0c0e23d9;border-radius:12px;color:white}\n#posterBar button{font:22px Arial;min-width:44px;height:44px;padding:0}\n#modeNumber{padding:10px 14px;letter-spacing:2px;font:700 12px monospace}\n#caption{padding:40px 34px 32px}\n#modeTitle{display:flex;align-items:center;gap:15px;font:italic 1000 clamp(33px,4.1vw,55px)/1 Arial;letter-spacing:-.045em;text-transform:uppercase;overflow-wrap:anywhere}\n#modeTitle svg{width:1em;height:1em;color:var(--accent);filter:drop-shadow(0 0 12px var(--accent));flex:none}\n#rule{margin:14px 0 0;max-width:54ch;color:#d9daee;font-size:15px;font-weight:500}\n.lobby aside{display:block;position:static;background:linear-gradient(130deg,#1d1d32,#131421);padding:32px;text-align:left;overflow:visible}\n.lobby #panel{max-width:none;width:100%;display:flex;flex-direction:column}\n.lobby #stage{color:#ccff5b;margin:0 0 10px}\n.lobby h2{font:800 32px system-ui;text-shadow:none;letter-spacing:-1.4px}\n.lobby #hint{padding:0;background:none;margin:6px 0 18px;font-size:13px}\n.lobby #identity{display:block}\n#identity label{padding:0;background:none;margin-bottom:7px;font-weight:600;color:#aaaaca;font-size:13px}\n#identity div{display:flex;align-items:center;background:#0c0d19;border:1px solid #393957;border-radius:12px;padding:0 14px;gap:10px}\n#identity input{min-width:0;width:100%;font-size:17px;background:none;border:0;color:white;padding:13px 0}\n.lobby .actions{display:grid;grid-template-columns:1fr 1fr;margin-top:18px;gap:9px}\n.lobby .actions button{min-height:46px;border-radius:12px}\n.lobby #play{grid-column:1/-1;grid-row:1;min-height:58px;font:900 19px system-ui;box-shadow:0 8px 26px #afff3514;text-transform:uppercase;letter-spacing:1.5px}\n.lobby #scores{order:2;margin:0;gap:10px}\n.lobby #scores article{background:#17182a;border:1px solid #34354d;border-left:4px solid currentColor;padding:12px 16px}\n.lobby #scores b{display:none}\n.lobby footer{order:3;margin:0}\n.lobby #clock{color:#a7aac6}\n@media(max-width:790px){\n .lobby main[class]{padding:12px 0;gap:10px}\n .lobby section{grid-template-columns:1fr}\n .lobby #poster{min-height:220px}\n .lobby aside{padding:18px}\n .lobby #caption{padding:22px 18px 16px}\n .lobby #rule{font-size:13px;margin:8px 0 0}\n .lobby #posterBar{padding:12px 16px}\n .lobby h2,.lobby #stage{display:none}\n .lobby #hint{margin:0 0 10px}\n .lobby #scores{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n .lobby main>header nav{flex-wrap:nowrap;overflow-x:auto;max-width:100%;padding-bottom:4px}\n .lobby main>header button{white-space:nowrap}\n}\ndialog:has(#shortRoom){width:min(94vw,510px);padding:24px;background:linear-gradient(155deg,#20213d,#101123);box-shadow:0 25px 100px #0009}\n#shortRoom .codeRow{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:10px;margin:12px 0}\n#shortRoom :is(input,select,button){min-height:46px;min-width:0;border-radius:11px}\n#shortRoom .codeRow>*{width:100%}\n#roomInput,#roomCode{font:800 clamp(19px,5vw,29px) monospace;letter-spacing:.13em;text-align:center;color:#ccff5b}\n#roomInput{background:#090c1d;padding:4px;letter-spacing:.09em}\n#roomJoin{color:#65f5ff;border-color:#388496}\n#shortRoom .roomUrl{display:grid;background:none;color:#bcc0dc;font-size:12px;padding:6px 0}\n#roomServer{background:#101226;color:#eee;min-width:0;width:100%;font:14px monospace}\n#roomMembers{padding:0;list-style:none}\n#roomMembers li{padding:11px 14px;background:#111327;margin:5px 0;border-radius:10px;font-weight:700;color:#b8b7da;overflow-wrap:anywhere}\n#roomMembers li{display:flex;align-items:center;justify-content:space-between;gap:8px}\n#roomMembers .roomBadge{flex:none;font-size:12px;letter-spacing:.02em;border-radius:20px;padding:5px 10px}\n#roomMembers .owner{background:#25274e;color:#c6caff}\n#roomMembers .ready{background:#0e3832;color:#6ffcd7}\n#roomMembers .waiting{background:#3b2e22;color:#ffd090}\n#roomReady[aria-pressed=true]{background:#192438;color:#8fffd6;border:1px solid #417e71;box-shadow:none}\n#shortRoom nav button{flex:1}\n@media(max-width:480px),(max-height:550px){\n dialog:has(#shortRoom){padding:14px}\n #roomMembers li{padding:7px 10px}\n #shortRoom p{font-size:13px;margin:8px 0}\n #shortRoom h3{margin:5px 0}\n}\n#roomStatus{font-size:14px;color:#fff1ab}\n#roomStatus:empty{display:none}\n#net summary{cursor:pointer;padding:14px 0;color:#bed6ef;font-weight:600}\n#net{border-top:1px solid #393d5a;margin-top:16px}\n#roomNotice{position:fixed;inset:auto 5% 5%;text-align:center;background:#25213c;padding:16px;border-radius:12px;color:#fff1ab;z-index:5}\n@media(max-width:790px){.lobby #online{order:-1}}\n\n#fps,#swipeHint{overflow-wrap:anywhere;font-variant-numeric:tabular-nums}\n@media(orientation:landscape) and (max-height:550px){#swipeHint{font-size:11px;line-height:1.15}}\n\ndialog:has(#roomDesk){width:min(96vw,1030px);max-width:96vw;max-height:96dvh;padding:20px 24px 24px;border:1px solid #464969;background:radial-gradient(ellipse at 0 0,#18334188,transparent 58%),#111326;color:#f8faff;overflow:auto;scrollbar-color:#444861 #111326}\ndialog:has(#roomDesk) header{display:flex;align-items:center;justify-content:space-between;margin:0 0 16px}\ndialog:has(#roomDesk) h3{font-size:21px;letter-spacing:-.4px;margin:0}\ndialog:has(#roomDesk) h3:before{content:\"\";display:inline-block;width:9px;height:9px;border-radius:50%;background:#53f3ca;box-shadow:0 0 15px #30ecbe99;vertical-align:3px;margin-right:11px}\n#roomDesk{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:22px;font:500 14px system-ui;text-align:left}\n#roomDesk > div{min-width:0}\n#roomMain .roomContext,.roomHeading,#roomDecision,#roomMain nav,.roomChoices,.proposal>div{display:flex;align-items:center;gap:8px}\n#roomMain .roomContext{justify-content:space-between;color:#70f4dd;font:700 12px monospace;letter-spacing:.04em}\n#roomResult{color:#c9cbee;text-align:right}\n#roomPrompt{font-size:clamp(23px,3vw,32px);letter-spacing:-1px;font-weight:850;margin:3px 0 8px}\n#roomMain .codeRow{grid-template-columns:auto 1fr auto;gap:7px;margin:0 0 12px;border-top:1px solid #ffffff15;padding-top:10px}\n#roomMain .codeRow:has(#roomInvite){grid-template-columns:auto 1fr auto auto}\n.codeLabel{font-size:13px;color:#bcc6df}\n#roomMain #roomCode{font-size:24px;text-align:left;padding-left:4px}\n#roomDesk :is(input,select,button){min-height:40px;font-size:13px;padding:8px 12px;border-radius:10px;letter-spacing:0}\n#roomDesk :is(input,select){flex:1 1 0;width:100%;background:#0d1020;color:#f6f6ff;border-color:#363b57}\n#roomMain nav{margin:0}\n#roomMain nav button{min-height:46px;font-size:15px}\n#roomMain #roomExit{flex:0 0 auto;font-size:13px;color:#ffc0cf;background:#302134;border-color:#523449}\n#roomMain #roomStatus{color:#cad1ed;font-size:13px;margin:9px 0 0}\n#roomMain #roomMembers{margin:14px 0 0}\n#roomMain #roomMembers li{margin:5px 0;padding:7px 12px;min-height:45px;border:1px solid #2b324d;background:#0c1020aa}\n#roomMembers li>span:first-child{flex:1 1 0;min-width:0}\n#roomMembers .roomPing{display:inline-block;margin-left:7px;color:#b7bbcf;font-size:11px}\n#roomDesk #roomMembers :is(.kickSeat,.botSeat){font-size:12px;min-height:32px;padding:5px 9px}\n#roomMembers .kickSeat{color:#ffb2c7;background:#402133;border-color:#66314a}\n#roomMembers .botSeat{color:#7ffbe7}\n#roomBallot{margin-top:15px;padding-top:13px;border-top:1px solid #ffffff1a}\n.roomHeading{font-size:16px;font-weight:800;margin-bottom:10px}\n#jumpChat,#jumpRoom{display:none;margin-left:auto}\n#roomVote,#roomSend{background:#74f5e1;color:#0a1f29;border:0;font-weight:750}\n#roomDecision{margin-top:8px;justify-content:space-between;color:#b6bfde;font-size:13px}\n#roomDecision button{color:#ddff8a;flex-shrink:0}\n#roomExtras{display:flex;flex-direction:column;background:#090c1c;border:1px solid #333754;border-radius:16px;overflow:hidden}\n#roomChat{padding:15px 17px;margin:0;border-bottom:1px solid #ffffff17;background:#191c34}\n#roomChat svg{color:#77f7e0}\n#roomChatCount{font:700 12px monospace;color:#8fffe8}\n#roomLines{flex:1 1 0;height:0;overflow:auto;padding:4px 17px;scrollbar-color:#444861 #090c1c;overscroll-behavior:contain}\n#roomLines>div{padding:10px 0;overflow-wrap:anywhere;line-height:1.45}\n#roomLines strong{display:block;font-size:12px;margin-bottom:3px}\n#roomLines .roomHint{display:grid;place-items:center;height:100%;color:#aeb6d5;text-align:center}\n#roomExtras .roomChoices{padding:12px;border-top:1px solid #ffffff14}\n.proposal>div{padding:12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--accent) 34%,#191c34);background:linear-gradient(105deg,color-mix(in srgb,var(--accent) 13%,#11142a),#15182e);margin-top:7px}\n.proposal svg{width:31px;color:var(--accent);flex-shrink:0}\n.proposal span{flex:1;font-weight:700}\n.proposal small{display:block;color:var(--accent)}\n#roomLines button{flex:none;border-color:var(--accent);color:var(--accent);background:#121424}\n#roomLines button[aria-pressed=true]{opacity:1;background:var(--accent);color:#121424}\n@media(max-width:840px){\n dialog:has(#roomDesk){width:min(96vw,560px);padding:14px}\n #roomDesk{grid-template-columns:100%;gap:14px}\n #roomExtras{height:clamp(300px,70dvh,470px)}\n #jumpRoom,#jumpChat{display:block}\n #roomDesk :is(input,select,button){font-size:13px;padding:7px 9px}\n #roomDesk #roomMessage{font-size:16px}\n}\n@media(max-width:500px){\n #roomDesk .codeLabel{display:none}\n #roomMain .codeRow{grid-template-columns:1fr auto}\n #roomMain .codeRow:has(#roomInvite){grid-template-columns:1fr auto auto}\n #roomMain #roomCode{font-size:clamp(16px,5vw,22px);padding:0}\n #roomMain #roomMembers li{gap:5px;padding:6px}\n #roomMain #roomMembers .roomBadge{padding:5px 7px;font-size:11px}\n #roomBallot .roomChoices{display:grid;grid-template-columns:1fr 1fr}\n #roomVote{grid-column:1/-1}\n #roomLines{padding:4px 10px}\n #roomDesk .codeRow button{font-size:12px;padding:6px}\n}\n\n/* Neon Arena front page */\nbody.lobby{\n background:radial-gradient(ellipse at 11% 32%,#5d368e39,transparent 48%),\n radial-gradient(ellipse at 90% 76%,#00809224,transparent 52%),#090b16;\n}\n.lobby main[class]{width:min(94vw,1180px);gap:18px;padding-block:26px}\n.lobby main>header{display:flex;align-items:center;justify-content:space-between;gap:10px}\n.lobby main>header h1{font:bold italic 53px/.92 Arial,sans-serif;display:grid;align-items:center;grid-template-columns:auto auto;column-gap:13px;letter-spacing:-5px;color:#edffed;text-shadow:0 3px #51bf90}\n.lobby .izWordmark{grid-row:1/3}\n.lobby main>header h1 small{font:900 italic 13px/1.2 Arial;letter-spacing:.05em;text-shadow:none;color:#d3ff77;align-self:end}\n.lobby h1 .version{font:600 10px/1.5 monospace;grid-column:2;text-shadow:none;padding:0;align-self:start}\n.lobby main>header nav{justify-content:flex-end;flex:1;gap:5px}\n.lobby main>header button,.lobby footer button,.lobby #count{\n padding:8px 10px;font:650 13px system-ui;background:#151827;color:#d3d6ea;\n border:1px solid #ffffff12;border-radius:9px;min-height:39px;white-space:nowrap;\n}\n.lobby main button{transition:color .18s,background-color .18s,border-color .18s}\n.lobby main>header :is(#arenaOnline,#online,#career){font-weight:750}\n.lobby main #online{background:#0b303d;color:#7df8fa;border-color:#40ebfd55}\n.lobby main #arenaOnline{background:#282040;color:#d2b1ff;border-color:#b184fb58}\n.lobby main #career{color:#ffda84;background:#342736;border-color:#ffc57940}\n.lobby main #online::before{content:\"\";display:inline-block;width:7px;height:7px;border-radius:50%;background:currentColor;margin-right:7px;box-shadow:0 0 9px #44e3fb}\n.lobby section{\n grid-template-columns:minmax(0,1.64fr) minmax(340px,1fr);border-radius:24px;\n box-shadow:0 24px 75px #0006,0 0 60px #674aab1f;border-color:#51577977;background:#101423;\n}\n.lobby #poster{background:#0a0c22;min-height:clamp(392px,36vw,450px)}\n.lobby #poster:after{background:linear-gradient(180deg,#06091955 0,transparent 26%,transparent 48%,#0b0d25a8 66%,#0a0c20 97%),linear-gradient(70deg,#080a2080,transparent 49%)}\n.lobby .scene{pointer-events:none}\n@media(prefers-reduced-motion:no-preference) and (min-width:800px){\n .lobby .izPulse{animation:izSignal 7s linear infinite}\n @keyframes izSignal{to{stroke-dashoffset:-444}}\n}\n.lobby #posterBar{padding:22px 28px}\n.lobby #posterBar button,.lobby #modeNumber{background:#10142fcb;border:1px solid #d5d6ff40}\n.lobby #posterBar button{border-radius:50%;width:44px;min-height:44px}\n.lobby #posterBar button+button{margin-left:4px}\n.lobby #modeNumber{border-radius:8px;letter-spacing:.12em}\n.lobby #modeNumber:before{content:\"\";display:inline-block;width:6px;height:10px;background:var(--accent);transform:skew(-17deg);margin-right:9px}\n.lobby #caption{padding:30px 36px 31px}\n.lobby #modeTitle{font-size:clamp(37px,4.7vw,62px);text-shadow:0 3px 12px #0b0d28;letter-spacing:-.055em;gap:.26em}\n.lobby #modeTitle.long{font-size:clamp(30px,3.9vw,53px)}\n.lobby #modeTitle svg{width:.85em;height:.85em}\n.lobby #rule{max-width:58ch;font:500 15px/1.5 system-ui;color:#d6d9f1;margin-top:11px}\n#izPages{display:flex;gap:5px;margin-top:20px}\n#izPages i{height:4px;width:12px;border-radius:3px;background:#464766}\n#izPages .on{width:31px;background:var(--accent);box-shadow:0 0 10px color-mix(in srgb,var(--accent),transparent 50%)}\n.lobby aside{\n display:flex;align-items:center;text-align:left;padding:clamp(24px,3.1vw,42px);border-left:1px solid #646da133;\n background:radial-gradient(ellipse at 98% -40%,#49507969,transparent 70%),linear-gradient(140deg,#191d31,#111527);\n}\n.lobby #stage{font:800 11px/1.5 monospace;letter-spacing:.18em;color:#bafa79}\n.lobby h2{font:800 clamp(29px,3.1vw,42px)/1.12 system-ui;letter-spacing:-.055em}\n.lobby #hint{margin:8px 0 25px;color:#aeb4d0}\n.lobby #identity label{font-size:12px;letter-spacing:.03em;color:#c3c8df}\n.lobby #identity div{background:#0a0f20;border:1px solid #3e4763;border-radius:11px}\n.lobby #identity div:focus-within{border-color:#60e3f3;box-shadow:0 0 0 3px #40dce624}\n.lobby #identity input{outline:none;min-height:52px}\n.lobby #emblem{font-size:22px}\n.lobby .actions{gap:10px;margin-top:17px;grid-template-columns:repeat(2,minmax(0,1fr))}\n.lobby .actions button{background:#21283f;border-color:#37405d;font-weight:650;color:#e2e9ff}\n.lobby #play{\n color:#112115;background:linear-gradient(135deg,#dcff80,#98f673);font:1000 italic 21px Arial;\n letter-spacing:.1em;min-height:60px;box-shadow:inset 0 -3px #203c241f,0 7px 28px #a8fc7617;\n}\n.lobby main #scores article{padding:12px 17px;background:#131728;border:1px solid #ffffff16;border-left:3px solid currentColor;border-radius:13px;line-height:1.35}\n.lobby #scores article small{color:#aeb3cc;letter-spacing:.04em}\n.lobby footer button{background:transparent;color:#bfc4d9;min-height:36px}\n.lobby #clock{color:#abb2c9}\n\n/* Results stay inside the arena so the controls remain available on phones. */\n#panel:has(#izMvp){max-height:100%;overflow:auto;overscroll-behavior:contain;background:linear-gradient(145deg,#1d2142fe,#0d1026fe);border:1px solid #55557c;border-radius:18px;padding:18px 24px}\naside:has(#izMvp){grid-template-rows:minmax(0,1fr);padding:8px;background:#09091a88}\n#panel:has(#izMvp) #cup{display:none}\n#izMvp{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 15px;align-items:center;text-align:left;padding:13px 19px;border:1px solid #f8d17844;border-radius:12px;margin:0 auto 15px;background:linear-gradient(110deg,#f19a2424,#ffca4f05)}\n#izMvp span{grid-row:span 2;font:1000 italic 23px/1 Arial;color:#ffdc88;letter-spacing:-1px}\n#izMvp strong{color:var(--izWinner);font-size:17px;overflow-wrap:anywhere}\n#izMvp small{color:#e8e0ce;letter-spacing:0}\n@media(max-width:1110px){\n .lobby main>header nav{flex-basis:100%;justify-content:flex-start}\n .lobby main>header h1{display:flex;gap:14px;align-items:center;font-size:40px}\n .lobby main>header h1 small,.lobby main>header h1 .version{align-self:center}\n .lobby main>header button,.lobby #count{font-size:12px;padding:7px 9px}\n}\n@media(max-width:790px){\n .lobby main[class]{padding:13px 0;gap:10px}\n .lobby main>header nav{order:2;min-width:0;overflow-x:auto;scrollbar-width:thin;scrollbar-color:#464d70 transparent}\n .lobby main>header nav>*{flex:none}\n .lobby main>header :is(#online,#arenaOnline,#career){order:-2;min-height:43px}\n .lobby main>header :is(#count,#games){order:-1}\n .lobby section{grid-template-columns:minmax(0,1fr);border-radius:19px}\n .lobby #poster{min-height:clamp(255px,56vw,320px)}\n .lobby #posterBar{padding:12px 15px}\n .lobby #modeNumber{padding:8px 11px;font-size:11px}\n .lobby #caption{padding:12px 17px 16px}\n .lobby #modeTitle{font-size:clamp(28px,7.2vw,41px)}\n .lobby #modeTitle.long{font-size:clamp(24px,6.2vw,35px)}\n .lobby #rule{font-size:13px;line-height:1.4;margin-top:6px}\n #izPages{margin-top:11px}\n .lobby aside{padding:16px 19px;border:0;border-top:1px solid #595c7d44}\n .lobby #hint{margin-bottom:9px}\n .lobby #identity input{min-height:45px;padding:8px 0}\n .lobby #identity label{margin-bottom:5px}\n .lobby .actions{margin-top:12px;gap:8px}\n .lobby #play{min-height:52px;font-size:19px}\n .lobby main #scores article{padding:9px 11px}\n .lobby footer{justify-content:center}\n}\n@media(max-width:560px),(max-height:550px){\n aside #panel:has(#izMvp){padding:10px 12px}\n #panel:has(#izMvp) #result{font-size:12px;line-height:1.4;margin-bottom:6px;padding:5px}\n #panel:has(#izMvp) #stage{margin:0 0 2px}\n #panel:has(#izMvp) h2{font-size:22px}\n #izMvp{padding:6px 10px;gap:2px 10px;margin:4px 0 8px}\n #izMvp strong{font-size:14px}\n #izMvp span{font-size:18px}\n}\n@media(max-width:560px) and (orientation:portrait){\n main section:has(#izMvp){display:grid;align-items:center}\n main section:has(#izMvp) #game,aside:has(#izMvp){grid-area:1/1}\n aside:has(#izMvp){position:relative;grid-template-rows:auto;overflow:visible;padding:4px 0}\n aside #panel:has(#izMvp){max-height:none;overflow:visible;width:96%}\n #panel:has(#izMvp) button{min-height:44px}\n}\n\n.lobby #poster.izPoster .scene{animation:izReveal .3s ease-out both}\n.lobby #poster.izPoster:after{background:linear-gradient(180deg,#0609192e,transparent 24%,transparent 46%,#0b0d258a 61%,#0a0c20 93%)}\n@keyframes izReveal{from{opacity:.4;transform:scale(1.03)}to{opacity:1;transform:none}}\n@media(prefers-reduced-motion:reduce){.lobby #poster.izPoster .scene{animation:none}}\n@media(max-width:790px){\n .lobby #poster.izPoster{min-height:0}\n .lobby #poster.izPoster .scene{height:clamp(222px,69vw,435px);object-position:top}\n .lobby #poster.izPoster #caption{margin-top:clamp(70px,calc(44vw - 77px),210px);background:linear-gradient(transparent,#0a0c20de 40%,#0a0c20)}\n}\n\ndialog:has(#careerView){\n  background:radial-gradient(ellipse 90% 360px at 100% -10%,#2a3854,transparent),#101122;\n  border-color:#414862;\n  box-shadow:0 20px 90px #0009;\n  width:min(94vw,570px)\n}\n#careerView{--accent:#cdff60;--ice:#68f7ec;--muted:#b6bbd3}\n#careerView h4{font-size:15px;letter-spacing:-.01em;margin:20px 0 10px}\n#careerView p{font-size:13px;line-height:1.5;color:var(--muted)}\n#careerView progress{\n  height:6px;display:block;border:none;border-radius:9px;background:#343750;\n  accent-color:var(--accent);overflow:hidden;width:100%\n}\n#careerView progress::-webkit-progress-bar{background:#343750}\n#careerView progress::-webkit-progress-value{background:var(--accent);border-radius:9px}\n#careerView progress::-moz-progress-bar{background:var(--accent);border-radius:9px}\n.crHead{display:flex;justify-content:space-between;align-items:center;gap:15px;overflow-wrap:anywhere}\n#crProfile{max-width:45%;text-overflow:ellipsis}\n#crOwner{color:var(--ice)}\n#careerView #crLevel{font:900 30px/1.1 system-ui;letter-spacing:-.045em;margin:4px 0 12px}\n#careerView #crResult{margin:8px 0 20px;color:var(--accent)}\n#crTabs,.crGrid,.crStats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}\n#careerView button{background:#20243a;color:var(--muted);border:1px solid #343852;min-height:44px;padding:6px 2px}\n#careerView button:hover:enabled{border-color:var(--ice)}\n#careerView button[aria-pressed=true]{background:#23383b;border-color:var(--ice);color:var(--ice)}\n#crTabs button[aria-pressed=true]{color:#10162c;background:var(--accent);border-color:var(--accent)}\n#careerView span,#careerView em{font:500 12px/1.5 system-ui;color:var(--muted);display:block}\n.crTask{display:grid;grid-template-columns:1fr auto;align-items:center;gap:9px;padding:13px;background:#1b1e34;border-radius:11px;margin:6px 0}\n#careerView .crTask progress{grid-column:1/-1;height:3px;--accent:var(--ice)}\n#careerView .crTask.isDone progress{--accent:#cdff60}\n#careerView .isDone em{color:var(--accent)}\n#careerView em{font-family:ui-monospace,monospace;font-weight:700;color:var(--ice)}\n.crGrid svg{display:block;width:45px;height:36px;margin:6px auto 9px}\n.crGrid strong{display:block;line-height:1.6}\n#careerView .crGrid button{padding:6px 2px 10px}\n#careerView .crGrid button:disabled{opacity:.7}\n.crStats{grid-template-columns:repeat(3,minmax(0,1fr))}\n.crStats div{display:grid;align-content:space-between;padding:12px;border-radius:9px;background:#1d2035}\n.crStats strong{color:var(--ice);font-size:17px}\n#careerView #crNote{padding-top:12px;border-top:1px solid #333853;margin:15px 0 0;font-size:12px}\n@media(max-width:490px){\n dialog:has(#careerView){padding:16px}\n #crTabs{grid-template-columns:1fr 1fr}\n .crStats{grid-template-columns:repeat(2,minmax(0,1fr))}\n #careerView .crGrid strong,#careerView .crGrid span{font-size:11px}\n .crTask{padding:10px}\n}\n@media(max-width:355px){.crGrid{grid-template-columns:1fr 1fr}}\n\n#skinPicker{display:inline-flex;align-items:center;gap:6px;color:#78ebff;background:#123044;border:1px solid #296078;padding:6px 12px;margin-bottom:6px}\n#skinPicker:before{content:\"\";background:currentColor;width:16px;height:13px;clip-path:polygon(0 0,100% 50%,0 100%,23% 50%)}\n#skinPreview{width:100%;display:block;margin:12px auto 0;background:radial-gradient(ellipse at 50% 0,#2f2765,transparent 80%),#090d21}\n#crContent .crGrid{grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}\n#crContent .crGrid strong{font-size:12px}\n#crContent .crGrid span{font-size:11px}\n@media(max-width:530px){\n #crContent .crGrid{grid-template-columns:repeat(3,minmax(0,1fr))}\n #careerView .crGrid button{padding:4px}\n #crContent .crGrid svg{height:26px;margin:3px auto}\n}\n\n﻿#arenaPanel{display:grid;gap:15px}\n#arenaHead{color:#d3f599;line-height:1.6;background:#171e2e;padding:14px;border-radius:12px;overflow-wrap:anywhere}\n#arenaList{display:grid;gap:10px;max-height:55vh;overflow:auto}\n#arenaList label{justify-content:space-between;flex-wrap:wrap;gap:8px}\n#arenaList input{flex:1;max-width:100%;min-height:44px}\n#arenaList h4,#arenaList p,#arenaNote{margin:0}\n#arenaPanel button{min-height:42px}\n#arenaTabs:empty,#arenaNote:empty{display:none}\n#arenaTabs [aria-pressed=true]{color:#ceff68;border-color:#97cc47}\n.arenaLine{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 0;border-bottom:1px solid #2e354c}\n.arenaLine strong{flex:1;overflow-wrap:anywhere}\n.arenaLine span{font-size:13px;color:#b4bbd8}\n#arenaNote{color:#ffcb90}\n#arenaOnline{color:#87ecff}\n\n";
'use strict'

const mapStore = (() => {
  const prefix = 'IZ1-'
  const storageKey = n => 'iz.maps.v1.' + n
  const invalidCode = 'Harita kodu eksik veya bozuk. Kodu yeniden kopyala.'
  function check(ok, message) {
    if (!ok) throw new Error(message)
  }
  function size(n) {
    check([2,3,4].includes(n), 'Oyuncu sayısı 2, 3 veya 4 olmalı.')
    return n === 2 ? [96,56] : [128,72]
  }
  function isWall(k, cols, rows) {
    return Number.isInteger(k) && k >= 0 && k < cols*rows &&
      k%2 === 0 && Math.floor(k/cols)%2 === 0
  }
  function validate(n, map) {
    const [cols,rows] = size(n)
    const name = typeof map?.name === 'string' ? map.name.trim() : ''
    check(name && name.length <= 28 && !/[\u0000-\u001f\u007f\ud800-\udfff]/u.test(name),
      'Harita adı 1–28 karakter olmalı.')
    check(Array.isArray(map.walls) && map.walls.length <= cols*rows/4,
      'Haritanın duvar listesi geçersiz.')
    const walls = new Set()
    for (const k of map.walls) {
      check(isWall(k,cols,rows) && !walls.has(k), 'Duvar konumu geçersiz veya tekrarlanmış.')
      walls.add(k)
    }
    check(Array.isArray(map.gates) && map.gates.length <= 8 && map.gates.length%2 === 0,
      'Portalları çift olarak yerleştir. En fazla 4 çift ekleyebilirsin.')
    const gates = []
    for (const gate of map.gates) {
      check(Array.isArray(gate) && gate.length === 2, 'Portal konumu geçersiz.')
      const [x,y] = gate
      check(Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < cols && y < rows,
        'Portal haritanın dışında.')
      check(!walls.has((y-y%2)*cols+x-x%2), 'Portal duvarın üzerinde olamaz.')
      check(gates.every(([a,b]) => Math.hypot(x-a,y-b) >= 4),
        'Portallar arasında en az 4 kare olmalı.')
      gates.push([x,y])
    }
    return {name, walls:[...walls].sort((a,b)=>a-b), gates}
  }

  function read(key) {
    try {
      const data = localStorage.getItem(key)
      if (data && data.length <= 320000) return JSON.parse(data)
    } catch { /* Storage can be unavailable or contain an interrupted edit. */ }
  }
  function load(n) {
    const [cols,rows] = size(n)
    const data = read(storageKey(n))
    if (Array.isArray(data?.maps)) {
      const maps = []
      let active = 0
      for (const [i,map] of data.maps.slice(0,24).entries()) {
        try {
          maps.push(validate(n,map))
          if (i === data.active) active = maps.length-1
        } catch { /* Keep the rest of the library if one map was damaged. */ }
      }
      if (maps.length) return {active,maps}
    }
    const old = read('iz.map'+n)
    const walls = Array.isArray(old) ? [...new Set(old.filter(k=>isWall(k,cols,rows)))] : []
    return {active:0,maps:[{name:'Kendi haritam',walls:walls.sort((a,b)=>a-b),gates:[]}]}
  }
  function save(n, library) {
    size(n)
    const {active,maps} = library || {}
    check(Array.isArray(maps) && maps.length >= 1 && maps.length <= 24,
      'Her oyuncu sayısı için 1–24 harita kaydedebilirsin.')
    check(Number.isInteger(active) && active >= 0 && active < maps.length, 'Bir harita seç.')
    const clean = {active,maps:Array.from(maps,map=>validate(n,map))}
    try {
      localStorage.setItem(storageKey(n),JSON.stringify(clean))
    } catch {
      throw new Error('Harita kaydedilemedi. Tarayıcının depolama iznini ve boş alanı kontrol et.')
    }
  }

  // The final two bytes are a Fletcher checksum for copying errors.
  function checksum(bytes) {
    let a = 0, b = 0
    for (const v of bytes) {
      a = (a+v)%255
      b = (b+a)%255
    }
    return [a,b]
  }
  function encode(n, map) {
    const {name,walls,gates} = validate(n,map)
    const [cols,rows] = size(n)
    const title = new TextEncoder().encode(name)
    const bytes = [n,title.length,gates.length,...title,...gates.flat()]
    // Sparse maps use two bytes per wall. Full boards use one bit per 2×2 tile.
    const bits = new Uint8Array(cols*rows/32)
    if (walls.length*2 < bits.length) {
      for (const k of walls) bytes.push(k>>8,k&255)
    } else {
      for (const k of walls) {
        const tile = Math.floor(k/(2*cols))*(cols/2)+(k%cols)/2
        bits[tile>>3] |= 1 << (tile%8)
      }
      bytes.push(...bits)
    }
    return prefix+btoa(String.fromCharCode(...bytes,...checksum(bytes)))
      .replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
  }
  function decode(n, text) {
    const [cols,rows] = size(n)
    check(typeof text === 'string' && text.length <= 1024, invalidCode)
    const code = text.replace(/\s/g,'')
    check(code.startsWith(prefix), 'Harita kodu bu sürümle uyumlu değil.')
    let bytes, name
    try {
      const raw = atob(code.slice(prefix.length).replace(/-/g,'+').replace(/_/g,'/'))
      bytes = Uint8Array.from(raw,c=>c.charCodeAt(0))
      name = new TextDecoder('utf-8',{fatal:true}).decode(bytes.slice(3,3+bytes[1]))
    } catch { throw new Error(invalidCode) }
    const [players,titleSize,portals] = bytes
    const end = bytes.length-2
    const [a,b] = checksum(bytes.slice(0,end))
    check(bytes[end]===a && bytes[end+1]===b && portals<=8 && [2,3,4].includes(players),invalidCode)
    check(n===players,'Bu harita '+players+' kişilik. Önce oyuncu sayısını değiştir.')
    const gates = [], walls = []
    let i = 3+titleSize
    for (let j=0;j<portals;j++) gates.push([bytes[i++],bytes[i++]])
    const length = end-i
    check(length>=0 && length<=cols*rows/32 && length%2===0,invalidCode)
    if (length === cols*rows/32) {
      for (let tile=0;tile<cols*rows/4;tile++) {
        if (bytes[i+(tile>>3)] & (1<<(tile%8)))
          walls.push(Math.floor(tile/(cols/2))*2*cols+(tile%(cols/2))*2)
      }
    } else {
      while (i<end) walls.push((bytes[i++]<<8)|bytes[i++])
    }
    const map = {name,walls,gates}
    // Re-encoding validates geometry and rejects non-canonical input.
    check(encode(n,map)===code,invalidCode)
    return map
  }
  return {load,save,encode,decode}
})()

;
'use strict'

// The editor snaps walls to 2×2 tiles, but portal centers to individual cells.
function createEditorBoard(changed, message) {
  const board = by('board'), ctx = board.getContext('2d')
  board.width = cols*10
  board.height = rows*10
  const mirror = by('symmetry'), tools = by('mapTools').querySelectorAll('[data-tool]')
  const histories = new WeakMap()
  const tips = {
    wall:'Sürükleyerek çiz. Duvarın üstünden başlarsan silersin.',
    line:'İki nokta arasında düz bir duvar çizmek için sürükle.',
    box:'Dikdörtgenin iki köşesi arasında sürükle.',
    erase:'Duvarları silmek için sürükle. Bir halkayı silersen çifti de silinir.',
    gate:'İlk halkayı yerleştir. Her çift için iki ayrı noktaya tıkla.'
  }
  let map, layout, reserved, history, walls, gates
  let tool = 'wall', stroke, pending, hover

  function select(design, base) {
    map = design
    layout = base
    reserved = startZone(base.p.map(p => [p.x,p.y,p.d]))
    if (map) {
      if (!histories.has(map)) histories.set(map,{past:[],future:[]})
      history = histories.get(map)
    }
    hover = null
    reset()
  }
  function reset() {
    pending = stroke = null
    walls = new Set(map?.walls)
    gates = map ? map.gates.slice() : layout.gates
    refresh()
  }
  function refresh() {
    for (const button of tools) button.setAttribute('aria-pressed',button.dataset.tool===tool)
    by('undo').disabled = !pending && !history?.past.length
    by('redo').disabled = !!pending || !history?.future.length
    by('clear').disabled = !pending && !walls.size && !gates.length
    mirror.disabled = tool==='gate'
    board.classList.toggle('drawing',!!map)
    text('drawTip',pending ? 'Şimdi ikinci halkayı yerleştir. İptal için Esc.' : tips[tool])
    text('mapStats',(map ? walls.size+' duvar' : layout.blocks.length+' engel')+'   ·   '+gates.length/2+' portal çifti')
    paint()
  }
  // A complete drag, shape or pair is one history step. Snapshots only
  // reference immutable arrays so a long drawing session stays bounded.
  const snapshot = () => ({walls:map.walls,gates:map.gates})
  function commit() {
    stroke = null
    if (walls.size===map.walls.length && map.walls.every(k=>walls.has(k)) &&
        gates.length===map.gates.length && gates.every((p,i)=>p===map.gates[i])) {
      reset()
      return
    }
    history.past.push(snapshot())
    if (history.past.length>60) history.past.shift()
    history.future.length=0
    map.walls = [...walls].sort((a,b)=>a-b)
    map.gates = gates
    reset()
    changed()
  }
  function travel(redo) {
    if (!map) return
    if (stroke || pending) return reset()
    const {past,future} = history
    const next = (redo ? future : past).pop()
    if (!next) return
    ;(redo ? past : future).push(snapshot())
    Object.assign(map,next)
    reset()
    changed()
  }
  click('undo',()=>travel(false))
  click('redo',()=>travel(true))
  click('clear',()=>{
    walls.clear()
    gates = []
    commit()
  })
  for (const button of tools) button.onclick = () => {
    tool = button.dataset.tool
    message('')
    reset()
  }
  mirror.onchange = paint

  const tile = ([x,y]) => key(x-x%2,y-y%2)
  function eachTile(point, visit) {
    const [x,y] = point
    const horizontal = ['x','xy'].includes(mirror.value)
    const vertical = ['y','xy'].includes(mirror.value)
    for (const a of horizontal ? [x,cols-1-x] : [x])
      for (const b of vertical ? [y,rows-1-y] : [y]) visit(tile([a,b]))
  }
  function stamp(point) {
    eachTile(point,k=>{
      const gate = gates.findIndex(p=>tile(p)===k)
      if (stroke.erase) {
        walls.delete(k)
        if (gate>=0) gates.splice(gate-gate%2,2)
      } else if (gate<0) walls.add(k)
    })
  }
  function segment([x,y],[u,v]) {
    x -= x%2
    y -= y%2
    u -= u%2
    v -= v%2
    const steps = Math.max(1,Math.abs(u-x)/2,Math.abs(v-y)/2)
    for (let i=0;i<=steps;i++)
      stamp([x+2*Math.round((u-x)*i/(2*steps)),y+2*Math.round((v-y)*i/(2*steps))])
  }
  function draw(point) {
    if (tool==='line' || tool==='box') {
      walls = new Set(map.walls)
      const [x,y] = stroke.start, [u,v] = point
      if (tool==='line') segment(stroke.start,point)
      else {
        segment([x,y],[u,y])
        segment([u,y],[u,v])
        segment([u,v],[x,v])
        segment([x,v],[x,y])
      }
    } else segment(stroke.last,point)
    stroke.last = point
    paint()
  }
  function addGate(point) {
    if (gates.length>=8) return message('Dört çift dolu. Önce silgiyle bir çifti kaldır.')
    if (walls.has(tile(point))) return message('Portal için duvarsız bir kare seç.')
    if (reserved.has(key(...point))) return message('Başlangıç yolu açık kalmalı. Başka bir kare seç.')
    const nearby = ([a,b]) => Math.hypot(a-point[0],b-point[1])<4
    if (gates.some(nearby) || pending && nearby(pending))
      return message('Halkalar arasında en az 4 kare bırak.')
    if (!pending) {
      pending = point
      refresh()
    } else {
      gates.push(pending,point)
      commit()
    }
  }
  function cell(e) {
    const r = board.getBoundingClientRect()
    const index = (value,max) => Math.min(max-1,Math.max(0,Math.floor(value*max)))
    return [index((e.clientX-r.left)/r.width,cols),index((e.clientY-r.top)/r.height,rows)]
  }
  board.onpointerdown = e=>{
    if (!map || e.button!==0 || !e.isPrimary || stroke) return
    const point = cell(e)
    message('')
    hover = point
    if (tool==='gate') return addGate(point)
    board.setPointerCapture(e.pointerId)
    stroke = {id:e.pointerId,start:point,last:point,erase:tool==='erase' || tool==='wall' && walls.has(tile(point))}
    draw(point)
  }
  board.onpointermove = e=>{
    if (!e.isPrimary) return
    hover = cell(e)
    if (stroke?.id===e.pointerId) draw(hover)
    else paint()
  }
  board.onpointerleave = ()=>{hover=null;paint()}
  board.onpointerup = e=>{
    if (stroke?.id!==e.pointerId) return
    draw(cell(e))
    commit()
  }
  board.onpointercancel = board.onlostpointercapture = e=>{
    if (stroke?.id===e.pointerId) reset()
  }

  function paint() {
    paintEditorGrid(ctx,layout,map,walls,gates,reserved,mirror.disabled?'none':mirror.value)
    text('mapPos',hover ? 'X '+hover[0]+'   Y '+hover[1] : cols+' × '+rows)
    if (!map) return
    if (pending) ring(ctx,pending,gates.length/2)
    if (!hover) return
    if (tool==='gate') {
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.strokeRect(hover[0]*10,hover[1]*10,10,10)
    } else {
      ctx.fillStyle = tool==='erase' || stroke?.erase ? '#ff7083ad' : '#cbff5b9c'
      eachTile(hover,k=>ctx.fillRect(k%cols*10,Math.floor(k/cols)*10,20,20))
    }
  }
  function shortcut(e) {
    if (e.code==='Escape' && (stroke || pending)) {
      e.preventDefault()
      reset()
      return true
    }
    if (!map || !(e.ctrlKey || e.metaKey) || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return
    if (e.code==='KeyZ' || e.code==='KeyY') {
      e.preventDefault()
      travel(e.shiftKey || e.code==='KeyY')
      return true
    }
  }
  return {select,shortcut,get unfinished(){return !!pending || !!stroke}}
}

function ring(ctx,[x,y],index) {
  const cx = x*10+5, cy = y*10+5
  ctx.save()
  ctx.fillStyle = '#0b1028'
  ctx.strokeStyle = portals.colors[index]
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(cx,cy,15,0,Math.PI*2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = ctx.strokeStyle
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 17px system-ui'
  ctx.fillText(index+1,cx,cy)
  ctx.restore()
}

function paintEditorGrid(ctx,layout,map,walls,gates,reserved,mirror) {
  const w = ctx.canvas.width, h = ctx.canvas.height
  ctx.fillStyle = '#0d1026'
  ctx.fillRect(0,0,w,h)
  ctx.fillStyle = '#343953'
  for (let x=0;x<=w;x+=20) for (let y=0;y<=h;y+=20) ctx.fillRect(x-1,y-1,2,2)
  if (map && mirror!=='none') {
    ctx.save()
    ctx.setLineDash([6,6])
    ctx.lineWidth = 2
    ctx.strokeStyle = '#ccff5b70'
    ctx.beginPath()
    if (mirror.includes('x')) {ctx.moveTo(w/2,0);ctx.lineTo(w/2,h)}
    if (mirror.includes('y')) {ctx.moveTo(0,h/2);ctx.lineTo(w,h/2)}
    ctx.stroke()
    ctx.restore()
  }
  function block(x,y,width,height,color) {
    ctx.fillStyle = color
    ctx.fillRect(x*10+1,y*10+1,width*10-2,height*10-2)
    ctx.fillStyle = '#23154980'
    ctx.fillRect(x*10+4,y*10+4,width*10-8,height*10-8)
  }
  for (const b of layout.blocks) {
    if (map && gates.some(([x,y])=>x>=b.x && x<b.x+b.w && y>=b.y && y<b.y+b.h)) continue
    block(b.x,b.y,b.w,b.h,b.v || map?'#ff9c74':'#b599ff')
  }
  for (const k of walls) {
    ctx.globalAlpha = protectedTile(k,reserved) ? .22 : 1
    block(k%cols,Math.floor(k/cols),2,2,'#b599ff')
  }
  ctx.globalAlpha = 1
  for (let i=0;i<gates.length;i+=2) {
    const a = gates[i], b = gates[i+1]
    ctx.save()
    if (map && (reserved.has(key(...a)) || reserved.has(key(...b)))) ctx.globalAlpha = .28
    ctx.strokeStyle = portals.colors[i/2]+'99'
    ctx.lineWidth = 2
    ctx.setLineDash([5,7])
    ctx.beginPath()
    ctx.moveTo(a[0]*10+5,a[1]*10+5)
    ctx.lineTo(b[0]*10+5,b[1]*10+5)
    ctx.stroke()
    ctx.setLineDash([])
    ring(ctx,a,i/2)
    ring(ctx,b,i/2)
    ctx.restore()
  }
  for (const p of layout.p) {
    ctx.save()
    ctx.translate(p.x*10+5,p.y*10+5)
    ctx.rotate(p.d*Math.PI/2)
    ctx.fillStyle = p.color+'16'
    ctx.fillRect(-35,-25,240,50)
    ctx.strokeStyle = p.color+'69'
    ctx.setLineDash([5,6])
    ctx.lineWidth = 2
    ctx.strokeRect(-35,-25,240,50)
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.moveTo(17,0)
    ctx.lineTo(-12,-13)
    ctx.lineTo(-6,0)
    ctx.lineTo(-12,13)
    ctx.fill()
    ctx.restore()
  }
}

;
'use strict'

// Apply the same start lanes and random obstacles to the preview and the match.
// Work with a fresh block list so editing never changes the current round.
function installMap(state, design, reserved) {
  const {walls, gates, name} = design
  state.mapName = name
  state.gates = []
  state.gateIds = []
  for (let i = 0; i < gates.length; i += 2) {
    const pair = gates.slice(i, i+2)
    if (pair.some(point => reserved.has(key(...point)))) continue
    state.gates.push(...pair)
    state.gateIds.push(i/2)
  }
  state.blocks = state.blocks.filter(b => !state.gates.some(([x,y]) =>
    x >= b.x && x < b.x+b.w && y >= b.y && y < b.y+b.h))
  state.randomCount = state.blocks.length
  // Merge adjacent tiles on one row. Dense maps otherwise cost hundreds of
  // collision checks per step and repeat all of them in every network packet.
  let run
  for (const k of walls) {
    if (protectedTile(k,reserved)) continue
    const x = k%cols, y = Math.floor(k/cols)
    if (run && run.y === y && run.x+run.w === x) run.w += 2
    else {
      run = {x,y,w:2,h:2,v:0}
      state.blocks.push(run)
    }
  }
}

function protectedTile(k,reserved) {
  return reserved.has(k) || reserved.has(k+1) || reserved.has(k+cols) || reserved.has(k+cols+1)
}

// Use the existing arena generator without advancing the match underneath.
function mapPreview(index) {
  const saved = G, previous = O.map
  try {
    O.map = index
    return setup(true)
  } finally {
    G = saved
    O.map = previous
  }
}

// An editable example with two portal pairs and rotational symmetry.
function orbitMap() {
  const walls = new Set()
  const cx = cols/2, cy = rows/2
  function tile(x,y) {
    for (const u of [x,cols-2-x]) for (const v of [y,rows-2-y]) walls.add(key(u,v))
  }
  for (let i=0;i<6;i++) {
    tile(8+2*i,6)
    tile(cx-16,cy-12+2*i)
    tile(cx-16+2*i,cy-14)
  }
  for (let i=0;i<4;i++) {
    tile(8,8+2*i)
    tile(cx-6+2*i,cy-4)
    if (i<3) tile(cx-24,cy-10+2*i)
  }
  const gates = [[15,cy-8],[cols-16,cy+7],[15,cy+7],[cols-16,cy-8]]
  return {name:'Yörünge',walls:[...walls].sort((a,b)=>a-b),gates}
}

function editorMarkup() {
  const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
  const button = (id,title,path) => '<button id="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(path)+'</button>'
  const tools = [
    ['wall','Duvar','M3 19l1-5L16 2l5 5-12 12-6 1Zm10-14 5 5M4 14l5 5'],
    ['line','Çizgi','M6 18 18 6M3 17h4v4H3zM17 3h4v4h-4z'],
    ['box','Kutu','M4 4h16v16H4z'],
    ['erase','Silgi','M9 19 3 13 14 2l7 7-10 10zm-1-11 8 8m-6 3h11'],
    ['gate','Portal','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-5 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z']
  ]
  return `<div id="studio">
    <div id="workbench">
      <nav id="mapTools" aria-label="Çizim araçları">
        ${tools.map(([id,name,path])=>'<button data-tool="'+id+'">'+icon(path)+name+'</button>').join('')}
        ${button('undo','Geri al (Ctrl+Z)','M8 5l-5 5 5 5m-5-5h11a6 6 0 0 1 6 6v3')}
        ${button('redo','Yinele (Ctrl+Y)','M16 5l5 5-5 5m5-5H10a6 6 0 0 0-6 6v3')}
        ${button('clear','Temizle','M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7')}
      </nav>
      <div id="mapPreview"><strong></strong><span></span></div>
      <canvas id="board" aria-label="Harita çizim alanı"></canvas>
      <div class="boardBar"><span id="mapPos"></span><span id="mapStats"></span></div>
    </div>
    <div id="mapSide">
      <div id="mapSettings">
        <div class="mapLabel"><label for="map">Harita</label><small id="mapSize"></small></div>
        <select id="map"></select>
        <nav class="mapRow">
          <button id="newMap">${icon('M5 12h14M12 5v14')}Yeni harita</button>
          ${button('duplicateMap','Kopyasını oluştur','M9 9h12v12H9zM5 15H3V3h12v2')}
          ${button('deleteMap','Haritayı sil','M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7')}
        </nav>
        <div id="customSettings">
          <label for="mapName">Harita adı</label>
          <input id="mapName" maxlength="28" autocomplete="off">
          <label for="symmetry">Duvar simetrisi</label>
          <select id="symmetry"><option value="none">Kapalı</option><option value="x">Sağ ↔ Sol</option><option value="y">Üst ↕ Alt</option><option value="xy">Dört yön</option></select>
          <p id="drawTip"></p>
        </div>
        <div id="presetSettings">
          <button id="openCustom">Haritalarım</button>
          <p>Kendi oyun alanını çiz veya iki portal çiftli örnekle başla.</p>
        </div>
        <button id="sampleMap">${icon('M3 12a9 4 30 1 0 18 0 9 4 30 1 0-18 0M3 12a9 4-30 1 0 18 0 9 4-30 1 0-18 0')}Yörünge örneğini ekle</button>
        <button id="shareMap">${icon('M12 15V3m-5 5 5-5 5 5M4 13v7h16v-7')}Harita paylaş / içe aktar</button>
      </div>
      <div id="mapSharing" hidden>
        <button id="backMap">‹ Düzenlemeye dön</button>
        <div id="exportPanel">
          <label for="mapCode">Paylaşım kodun</label>
          <textarea id="mapCode" readonly></textarea>
          <button id="copyMap">Kodu kopyala</button>
        </div>
        <label for="importCode">Arkadaşının harita kodu</label>
        <textarea id="importCode" placeholder="IZ1-…" maxlength="1024" spellcheck="false"></textarea>
        <button id="importMap">Yeni harita olarak ekle</button>
      </div>
    </div>
    <nav id="mapFooter">
      <div id="mapMessage" role="status"></div>
      <button id="ok" class="hot">Kaydet ve seç</button>
    </nav>
  </div>`
}

function openMapEditor() {
  if (guest) return
  const library = mapStore.load(count)
  const initial = JSON.stringify(library.maps)
  const previews = []
  const descriptions = ['Açık arena','Geçitlerle dolu sabit duvarlar','Turuncu duvarlar hareket eder','Merkez açık, kenarlar engelli','Aynı numaralı halkalar birbirine bağlı']
  let selected = O.map===5 ? 5+library.active : O.map
  let design, preview
  show('Harita editörü',editorMarkup())
  const select = by('map'), name = by('mapName')
  const board = createEditorBoard(()=>message(''),message)
  const dirty = () => JSON.stringify(library.maps)!==initial
  function message(value) {
    let hint = 'Kesikli alanlar başlangıç için açık kalır.'
    if (design) {
      const zone = startZone(preview.p.map(p=>[p.x,p.y,p.d]))
      const state = {...preview}
      installMap(state,design,zone)
      const players = O.game==='tournament' ? state.p.slice(0,2) : state.p
      const grid = objectives.reachable(state,players.slice(0,1))
      if (grid && players.some(p=>grid[key(p.x,p.y)]!==2))
        hint = 'Başlangıçlar birbirinden kopuk. Bir geçit aç veya portal ekle.'
      else if (state.gates.length!==design.gates.length || design.walls.some(k=>protectedTile(k,zone)))
        hint = 'Başlangıç yolundaki soluk duvarlar ve portal çiftleri bu turda devre dışı.'
    }
    text('mapMessage',value || hint)
    by('mapMessage').classList.toggle('notice',!!value)
  }
  function sharing(open) {
    by('mapSettings').hidden = open
    by('mapSharing').hidden = !open
    by('workbench').inert = open
    if (!open) return
    by('exportPanel').hidden = !design
    by('mapCode').value = design ? mapStore.encode(count,design) : ''
    by('importCode').value = ''
    by('backMap').focus()
    message('Yalnızca harita adı, oyuncu sayısı, duvarlar ve portallar paylaşılır.')
  }
  function choose(index) {
    selected = index
    design = library.maps[index-5]
    if (design) library.active = index-5
    // Start with a classic layout so newly drawn walls never accumulate on
    // the preview. The same starts and random blocks seed the first round.
    const base = design ? 0 : index
    preview = previews[base] ||= mapPreview(base)
    select.replaceChildren()
    function group(label,items,offset) {
      const group = document.createElement('optgroup')
      group.label = label
      items.forEach((v,i)=>group.append(new Option(v,i+offset)))
      select.append(group)
    }
    group('Hazır arenalar',maps.slice(0,5),0)
    group('Haritalarım · '+library.maps.length+'/24',library.maps.map(m=>m.name),5)
    select.value = index
    text('mapSize',count+' KİŞİ · '+cols+' × '+rows)
    for (const id of ['customSettings','mapTools','duplicateMap','deleteMap']) by(id).hidden = !design
    by('deleteMap').disabled = library.maps.length===1
    by('presetSettings').hidden = by('mapPreview').hidden = !!design
    if (design) name.value = design.name
    else {
      $('#mapPreview strong').textContent = maps[index]
      $('#mapPreview span').textContent = descriptions[index]
      text('openCustom','Haritalarım ('+library.maps.length+')')
    }
    sharing(false)
    board.select(design,preview)
    message('')
  }
  function add(map) {
    if (library.maps.length>=24) return message('24 haritan var. Yeni bir tane eklemek için önce yer aç.')
    const taken = title => library.maps.some(m=>m.name===title)
    const base = map.name
    for (let i=2;taken(map.name);i++) {
      const suffix = ' '+i
      map.name = base.slice(0,28-suffix.length).replace(/[\ud800-\udbff]$/,'')+suffix
    }
    library.maps.push(map)
    choose(4+library.maps.length)
    name.select()
  }
  select.onchange = ()=>choose(+select.value)
  name.oninput = ()=>{
    design.name = name.value.trim()
    select.selectedOptions[0].textContent = design.name || 'Adsız'
    message(design.name ? '' : 'Haritana bir ad ver.')
  }
  name.onchange = ()=>{
    if (!design.name) name.value = design.name = 'Adsız'
    select.selectedOptions[0].textContent = design.name
  }
  click('newMap',()=>add({name:'Yeni harita',walls:[],gates:[]}))
  click('sampleMap',()=>add(orbitMap()))
  click('openCustom',()=>choose(5+library.active))
  click('duplicateMap',()=>add({...design}))
  click('deleteMap',()=>{
    if (!confirm('“'+design.name+'” silinsin mi? Değişiklik kaydedince uygulanır.')) return
    library.maps.splice(library.active,1)
    choose(Math.min(selected,4+library.maps.length))
  })
  click('backMap',()=>{sharing(false);by('shareMap').focus();message('')})
  click('shareMap',()=>{
    if (board.unfinished) return message('Önce çizimi bitir veya Esc ile iptal et.')
    try {sharing(true)} catch (err) {sharing(false);message(err.message)}
  })
  click('copyMap',async()=>{
    const field = by('mapCode')
    field.select()
    let ok = false
    try {
      if (navigator.clipboard) {await navigator.clipboard.writeText(field.value);ok=true}
      else ok = document.execCommand('copy')
    } catch { /* Keep the selected text ready for manual copying. */ }
    if (field.isConnected) message(ok ? 'Kod kopyalandı.' : 'Kodu kopyalamak için Ctrl+C veya ⌘C kullan.')
  })
  click('importMap',()=>{
    try {add(mapStore.decode(count,by('importCode').value))}
    catch (err) {message(err.message)}
  })
  click('ok',()=>{
    if (board.unfinished) return message('Önce çizimi bitir veya Esc ile iptal et.')
    if (dirty() || design) {
      try {mapStore.save(count,library)}
      catch (err) {message(err.message);return}
    }
    O.map = design ? 5 : selected
    apply(preview)
  })
  const events = new AbortController()
  const options = {signal:events.signal}
  function beforeClose(e) {
    if (dirty() && !confirm('Kaydedilmemiş harita değişikliklerinden vazgeçilsin mi?')) {
      e.preventDefault()
      e.stopImmediatePropagation()
    }
  }
  document.addEventListener('keydown',e=>{
    if (!dialog.open || !select.isConnected) return
    if (by('mapSharing').hidden) board.shortcut(e)
    else if (e.code==='Escape') {e.preventDefault();by('backMap').click()}
  },options)
  dialog.addEventListener('cancel',beforeClose,options)
  by('close').addEventListener('click',beforeClose,{...options,capture:true})
  dialog.addEventListener('close',()=>events.abort(),{once:true})
  choose(selected)
}

;
'use strict'

const portals = (() => {
  const colors = ['#55ffe4', '#ff92d8', '#ffd565', '#a1adff']

  // Keep the original pair indices as the arena shrinks. A replay uses its
  // recorded border, which may differ from the current round's border.
  function active(state, i) {
    const a = state.gates[i], b = state.gates[i + 1]
    return a && b && inside(a[0], a[1], state.r) && inside(b[0], b[1], state.r)
  }

  // An occupied entrance is a regular collision cell, never a shortcut.
  function occupied(state,x,y) {
    return !!state.trail[key(x,y)] || state.p.some(p=>p.live && p.x===x && p.y===y)
  }

  function exit(x, y) {
    const i = G.gates.findIndex(([u, v]) => x === u && y === v)
    if (i < 0 || !active(G, i - i % 2) || occupied(G,x,y)) return [x, y]
    return G.gates[i ^ 1]
  }

  // Pathfinding queries many cells per move. Build the two-way lookup once.
  function routes(state, checkOccupancy=false) {
    if (!state.gates.length) return null
    const links = new Map()
    for (let i = 0; i < state.gates.length; i += 2) {
      if (!active(state, i)) continue
      const a = key(...state.gates[i]), b = key(...state.gates[i + 1])
      if (!checkOccupancy || !occupied(state,...state.gates[i])) links.set(a, b)
      if (!checkOccupancy || !occupied(state,...state.gates[i+1])) links.set(b, a)
    }
    return links
  }

  function paint(state, ctx) {
    if (!state.gates.length) return
    ctx.save()
    ctx.font = 'bold 13px system-ui'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = 3
    for (let i = 0; i < state.gates.length; i += 2) {
      if (!active(state, i)) continue
      const number = state.gateIds?.[i / 2] ?? i / 2
      const color = colors[number]
      for (const [x, y] of [state.gates[i], state.gates[i + 1]]) {
        const cx = x * 10 + 5, cy = y * 10 + 5
        ctx.strokeStyle = color
        ctx.beginPath()
        ctx.arc(cx, cy, 14, 0, Math.PI * 2)
        ctx.stroke()
        ctx.strokeStyle = '#101128'
        ctx.fillStyle = color
        const label = String(number + 1)
        ctx.strokeText(label, cx, cy)
        ctx.fillText(label, cx, cy)
      }
    }
    ctx.restore()
  }

  return { colors, exit, routes, paint }
})()

;
'use strict'

const deployables = (() => {
  const mineLife = 8000, wallLife = 5000, cloneLife = 5000, step = 95
  const distance = (a,x,y) => Math.hypot(a.x-x, a.y-y)
  const behind = (p,back,offset) => ({
    x:p.x-back*dx[p.d]-offset*dy[p.d],
    y:p.y-back*dy[p.d]+offset*dx[p.d]
  })

  function available(p,{x,y},wall) {
    if (solid(x,y)) return false
    const trace = G.trail[key(x,y)]
    if (trace && (!wall || trace[0] !== p.i)) return false
    if (G.p.some(a => a.live && a !== p && distance(a,x,y) < 4)) return false
    if (G.mines.some(m => distance(m,x,y) < 2) ||
        G.items.some(a => distance(a,x,y) < 2) ||
        G.gates.some(([u,v]) => Math.hypot(u-x,v-y) < 3)) return false
    const obj = G.obj
    if (challenges.protectedPoint(x,y)) return false
    if (obj?.kind === 'king' && obj.holder < 0 && distance(obj.crown,x,y) < 3) return false
    if (obj?.kind === 'race' && obj.points.some(point => distance(point,x,y) < 3)) return false
    return true
  }

  function mine(p) {
    // Plant beside the trail, never on a cell that already kills the pursuer.
    for (const back of [2,1,3]) {
      for (const side of [1,-1,0]) {
        const cell = behind(p,back,side)
        if (!available(p,cell,false)) continue
        G.mines.push({...cell,owner:p.i,until:G.t+mineLife})
        return true
      }
    }
    return false
  }

  function wall(p) {
    for (const radius of [2,1]) {
      const a = behind(p,3,-radius), b = behind(p,3,radius)
      // Leave at least one end open in tight corridors.
      if ([-radius-1,radius+1].every(side => {
        const {x,y} = behind(p,3,side)
        return solid(x,y)
      })) continue
      const cells = Array.from({length:2*radius+1},(_,i) => behind(p,3,i-radius))
      if (!cells.every(cell => available(p,cell,true))) continue
      const barrier = {
        x:Math.min(a.x,b.x), y:Math.min(a.y,b.y),
        w:Math.abs(a.x-b.x)+1, h:Math.abs(a.y-b.y)+1,
        v:0, owner:p.i, until:G.t+wallLife
      }
      // Static maps share their block array with replay frames.
      G.blocks = [...G.blocks,barrier]
      return true
    }
    return false
  }

  // Decoys have no occupancy or real trail. Route deterministically so they
  // cannot change random pickups, objectives, or any other simulation state.
  function direction(x,y,choices,tail) {
    return choices.find(d => {
      const a = x+dx[d], b = y+dy[d]
      return !solid(a,b) && !G.trail[key(a,b)] && !tail.includes(key(a,b)) &&
        !G.gates.some(([u,v]) => u === a && v === b)
    })
  }

  function clone(p) {
    const choices = [(p.d+1)%4,(p.d+3)%4,p.d].filter(d =>
      !G.clones.some(c => c.owner === p.i && c.x === p.x && c.y === p.y && c.d === d))
    const d = direction(p.x,p.y,choices,[])
    if (d == null) return false
    G.clones.push({owner:p.i,x:p.x,y:p.y,d,next:G.t+step,until:G.t+cloneLife,tail:[]})
    return true
  }

  function advance(c) {
    const x = c.x+dx[c.d], y = c.y+dy[c.d]
    if (solid(x,y) || G.trail[key(x,y)]) return null
    const tail = [...c.tail.slice(-9),key(c.x,c.y)]
    const n = Math.round((G.t-c.until+cloneLife)/step)
    const left = (c.d+3)%4, right = (c.d+1)%4
    let choices = [c.d,left,right]
    if (n%11 === 0) choices = n%22 ? [left,c.d,right] : [right,c.d,left]
    const d = direction(x,y,choices,tail)
    return d == null ? null : {...c,x,y,d,next:G.t+step,tail}
  }

  function activate(p,n) {
    if (!p.live) return false
    if (n === 10) return mine(p)
    if (n === 11) return wall(p)
    if (n === 12) return clone(p)
    return false
  }

  function tick() {
    // Permanent map blocks precede any temporary barriers.
    if (G.blocks.at(-1)?.until && G.blocks.some(b => b.until <= G.t))
      G.blocks = G.blocks.filter(b => !b.until || b.until > G.t)
    for (let i = G.mines.length-1; i >= 0; i--) {
      const m = G.mines[i]
      if (G.t >= m.until || !inside(m.x,m.y) || (G.t%320 === 0 && solid(m.x,m.y)))
        G.mines.splice(i,1)
    }
    for (let i = G.clones.length-1; i >= 0; i--) {
      const c = G.clones[i]
      const gone = G.t >= c.until || !G.p[c.owner].live || !inside(c.x,c.y)
      const next = gone ? null : G.t >= c.next ? advance(c) : c
      if (!next) G.clones.splice(i,1)
      else G.clones[i] = next
    }
  }

  function paint(state,ctx) {
    if (!state.blocks.at(-1)?.until && !state.mines?.length && !state.clones?.length) return
    const inset = state.r*10
    if (inset) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(inset,inset,ctx.canvas.width-2*inset,ctx.canvas.height-2*inset)
      ctx.clip()
    }
    // The last blocks are temporary. Draw a striped barrier and lifetime bar.
    for (let i = state.blocks.length-1; i >= 0; i--) {
      const b = state.blocks[i]
      if (!b.until) break
      const w = b.w*10, h = b.h*10
      ctx.save()
      ctx.translate(b.x*10+w/2,b.y*10+h/2)
      if (h > w) ctx.rotate(Math.PI/2)
      const length = Math.max(w,h)
      ctx.translate(-length/2,-5)
      ctx.fillStyle = '#301937'
      ctx.fillRect(0,0,length,10)
      ctx.strokeStyle = state.p[b.owner].color
      ctx.lineWidth = 3
      ctx.beginPath()
      for (let x = 2; x < length; x += 10) {
        ctx.moveTo(x,8)
        ctx.lineTo(x+6,2)
      }
      ctx.stroke()
      ctx.fillStyle = '#fff4bb'
      ctx.fillRect(0,0,length*(b.until-state.t)/wallLife,2)
      ctx.restore()
    }
    for (const m of state.mines || []) {
      ctx.save()
      ctx.translate(m.x*10+5,m.y*10+5)
      ctx.fillStyle = '#290f27'
      ctx.strokeStyle = '#ff5579'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(0,0,6,0,Math.PI*2)
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = state.p[m.owner].color
      ctx.beginPath()
      ctx.arc(0,0,9,-Math.PI/2,-Math.PI/2+Math.PI*2*(m.until-state.t)/mineLife)
      ctx.stroke()
      ctx.rotate(Math.PI/4)
      ctx.fillStyle = '#fff7e8'
      ctx.fillRect(-4,-1,8,2)
      ctx.fillRect(-1,-4,2,8)
      ctx.restore()
    }
    for (const c of state.clones || []) {
      const owner = state.p[c.owner]
      if (!owner?.live) continue
      const fade = Math.min(1,(c.until-state.t)/500)
      const f = Math.max(0,Math.min(1,1-(c.next-state.t)/step))
      const x = (c.x+f*dx[c.d])*10+5, y = (c.y+f*dy[c.d])*10+5
      const width = ctx.canvas.width/10
      ctx.save()
      ctx.strokeStyle = ctx.fillStyle = owner.color
      ctx.lineCap = 'round'
      ctx.lineWidth = 5
      let u = x, v = y
      for (let i = c.tail.length; i >= 0; i--) {
        const k = c.tail[i]
        ctx.globalAlpha = fade*(i+1)*0.072
        ctx.beginPath()
        ctx.moveTo(u,v)
        u = i === c.tail.length ? c.x*10+5 : k%width*10+5
        v = i === c.tail.length ? c.y*10+5 : Math.floor(k/width)*10+5
        ctx.lineTo(u,v)
        ctx.stroke()
      }
      ctx.translate(x,y)
      ctx.globalAlpha = fade*0.8
      ctx.textAlign = 'center'
      ctx.font = '600 13px Arial'
      const labelX = Math.min(ctx.canvas.width-55,Math.max(55,x))
      ctx.fillText(owner.name,labelX-x,y<26 ? 23 : -15,102)
      ctx.rotate(c.d*Math.PI/2)
      ctx.beginPath()
      ctx.moveTo(10,0); ctx.lineTo(-8,-8); ctx.lineTo(-5,0); ctx.lineTo(-8,8)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(-2,-2,4,4)
      ctx.restore()
    }
    if (inset) ctx.restore()
  }

  return {activate,tick,paint}
})()

;
'use strict'

// Stable IDs are used by the host, bots, saved power pools and replay frames.
const catalog = [
  ['Turbo',       '⚡', '#ffce62', '3 sn hızlan.'],
  ['Hayalet',     '◌', '#b8afff', '2 sn boyunca izlerden geç.'],
  ['Kalkan',      '⬡', '#52edff', 'Bir çarpışmayı veya mayını savuştur.'],
  ['Buz',         '❄', '#9addff', 'Rakipleri 3 sn yavaşlat.'],
  ['Patlama',     '✹', '#ff9999', '10 kare içindeki izleri sil.'],
  ['Portal',      '◎', '#8af5cb', 'Boş bir kareye ışınlan.'],
  ['Makas',       '✂', '#f5baff', 'Kendi izlerini sil.'],
  ['Mıknatıs',    '∩', '#63dbff', '5 sn boyunca 6 kareden güç topla.'],
  ['Ters kontrol','⇄', '#ffac8b', 'Rakiplerin yönlerini 3 sn tersine çevir.'],
  ['Zaman bükme', '↶', '#bc97ff', '2 sn geri dön ve son izini sil.'],
  ['Mayın',       '✸', '#ff8d98', 'Arkanda 8 sn kalan bir tuzak bırak.'],
  ['Duvar',       '▦', '#fabb65', 'Arkanda 5 sn süren bir engel kur.'],
  ['Klon',        '◈', '#7aeacc', '5 sn boyunca bir kopyan rakipleri şaşırtsın.'],
  ['EMP',         'ϟ', '#fd90e7', '3 sn boyunca rakiplerin atlamasını ve güç kullanımını engelle.']
]
const powers = catalog.map(a=>a[0]), icons = catalog.map(a=>a[1])
const powerColors = catalog.map(a=>a[2]), powerInfo = catalog.map(a=>a[3])
const intervals = [5,10,15,20,30]
const allPowers = powers.map((_,i)=>i)
function selectedPowers() {
  if (!Array.isArray(O.pool)) return allPowers
  const active = allPowers.filter(id=>O.pool.includes(id))
  return active.length ? active : allPowers
}

// Position history is local to the host. A rewind never restores score,
// checkpoints, cooldowns, lives or inventory from an earlier state.
const tracks = new WeakMap()
function recordPosition(p) {
  let path = tracks.get(p)
  if (!path) {
    path = []
    tracks.set(p,path)
  }
  const last = path.at(-1)
  if (last?.x!==p.x || last.y!==p.y || last.d!==p.d)
    path.push({t:G.t,x:p.x,y:p.y,d:p.d})
  while (path.length>1 && path[1].t<=G.t-2000) path.shift()
}
function rewindPoint(p) {
  const pos = tracks.get(p)?.findLast(a=>a.t<=G.t-2000)
  if (!pos || solid(pos.x,pos.y)) return null
  const trail = G.trail[key(pos.x,pos.y)]
  if (trail && trail[0]!==p.i) return null
  if (G.p.some(a=>a!==p && a.live && a.x===pos.x && a.y===pos.y)) return null
  if (G.mines.some(m=>m.x===pos.x && m.y===pos.y)) return null
  return pos
}
function canRewind(p) { return !!rewindPoint(p) }
function clearLoadout(p) {
  p.inventory = O.singleSlot ? [null] : [null,null]
  p.magnet = p.reverse = p.emp = 0
  tracks.delete(p)
}
function power(p,id) {
  const t = G.t
  switch (id) {
    case 0: p.turbo=t+3000; break
    case 1: p.ghost=t+2000; break
    case 2: p.shield=true; break
    case 3: case 8: case 13:
      for (const a of G.p) {
        if (!a.live || a===p || (O.game==='teams' && a.i%2===p.i%2)) continue
        if (id===3) a.ice=t+3000
        if (id===8) a.reverse=t+3000
        if (id===13) { a.emp=t+3000; a.jump=false }
      }
      break
    case 4: remove((i,x,y)=>(x-p.x)**2+(y-p.y)**2<=100); break
    case 5: {
      const target = place()
      if (!target) return false
      Object.assign(p,target)
      mark(p)
      break
    }
    case 6: remove(i=>i===p.i); break
    case 7: p.magnet=t+5000; break
    case 9: {
      const pos=rewindPoint(p)
      if (!pos) return false
      for (const [k,entry] of Object.entries(G.trail))
        if (entry[0]===p.i && entry[1]>t-2000) writeTrail(G.trail,k)
      Object.assign(p,{x:pos.x,y:pos.y,d:pos.d,q:[],jump:false})
      mark(p)
      break
    }
    case 10: case 11: case 12:
      if (!deployables.activate(p,id)) return false
      break
    default: return false
  }
  cache=''
  note(p.name+' · '+powers[id])
  tone(820)
  return true
}
function useSlot(p,slot) {
  if (!O.power || !O.inventory || p.emp>G.t) return false
  const id=p.inventory[slot]
  if (id==null) return false
  if (!power(p,id)) {
    if (!p.bot) note(id===9 ? 'Geri dönebileceğin güvenli bir konum yok.' : 'Yeterli boş alan yok.')
    return false
  }
  p.inventory[slot]=null
  return true
}
function collectPowers() {
  if (!G.items.length) return
  // Decide simultaneous pickups before applying EMP, magnet or teleport.
  const instant=[]
  for (let j=G.items.length-1;j>=0;j--) {
    const item=G.items[j]
    let best=Infinity, tied=[]
    for (const p of G.p) {
      if (!p.live || (O.inventory ? !p.inventory.includes(null) : p.emp>G.t)) continue
      const dist=(p.x-item.x)**2+(p.y-item.y)**2
      if (dist>(p.magnet>G.t?36:2) || dist>best) continue
      if (dist<best) {best=dist; tied=[]}
      tied.push(p)
    }
    if (!tied.length) continue
    const p=tied[rand(tied.length)]
    if (O.inventory) {
      const slot=p.inventory.indexOf(null)
      p.inventory[slot]=item.type
      note(p.name+' · '+powers[item.type]+' · '+(slot+1)+'. yuva')
      tone(640)
      p.pickups++
    } else {
      instant.push({p,item})
    }
    G.items.splice(j,1)
    cache=''
  }
  for (const {p,item} of instant) {
    if (power(p,item.type)) p.pickups++
    else G.items.push(item)
  }
}
function effectTimers(p,t) {
  const left = until=>Math.ceil((until-t)/1000)+' sn'
  return (p.magnet>t?' · ∩ '+left(p.magnet):'')+
    (p.reverse>t?' · Ters '+left(p.reverse):'')+
    (p.emp>t?' · EMP '+left(p.emp):'')
}
function paintEffects(p,ctx,t) {
  if (p.magnet>t) {
    ctx.save()
    ctx.strokeStyle='#63dbff88'
    ctx.lineWidth=1.5
    ctx.setLineDash([5,6])
    ctx.lineDashOffset=-t/60
    ctx.beginPath()
    ctx.arc(0,0,60,0,Math.PI*2)
    ctx.stroke()
    ctx.restore()
  }
  if (p.emp>t || p.reverse>t) {
    ctx.save()
    ctx.font='bold 16px system-ui'
    ctx.textAlign='center'
    ctx.fillStyle=p.emp>t?'#fd90e7':'#ffac8b'
    ctx.fillText(p.emp>t?'ϟ':'⇄',0,25)
    ctx.restore()
  }
}
function renderSlots(card,p) {
  const row=document.createElement('div')
  row.className='slots'
  const local = guest ? guest===p.i : !peers[p.i] && !p.bot
  const hotkeys = p.inventory.length===1 ? [bindingName(keys[guest?0:p.i][4])] : inventoryKeys(guest?0:p.i)
  p.inventory.forEach((id,slot)=>{
    const el=document.createElement('div')
    const label=local ? hotkeys[slot] : String(slot+1)
    el.className='powerSlot'
    const keyLabel=document.createElement('kbd')
    keyLabel.textContent=label
    const name=document.createElement('span')
    name.textContent=id==null?'Boş':icons[id]+' '+powers[id]
    if (id!=null) {
      el.style.color=powerColors[id]
      el.title=powers[id]+' · '+powerInfo[id]
    }
    el.append(keyLabel,name)
    row.append(el)
  })
  if (p.emp>G.t || !p.live) row.classList.add('locked')
  card.append(row)
}

function showPowers() {
  if (guest) return
  show('Güçler ve envanter',
    '<nav id="usage"><button data-use="off">Kapalı</button><button data-use="instant">Anında kullan</button><button data-use="single">Tek yuva</button><button data-use="inventory">Envanter · 2 yuva</button></nav>'+
    '<p id="usageHint"></p><nav id="poolBar"><strong id="powerCount"></strong><button id="allPowers">Tümü</button><button id="newPowers">Sadece yeniler</button></nav>'+
    '<div id="pool"></div><nav class="pick"><label>Güç aralığı <select id="powerInterval"></select></label>'+
    '<button class="hot" id="savePowers">Kaydet ve yeni maç</button></nav>')
  let usage=!O.power?'off':O.inventory?(O.singleSlot?'single':'inventory'):'instant'
  let selected=new Set(selectedPowers())
  for (const n of intervals) by('powerInterval').add(new Option(n+' sn',n))
  by('powerInterval').value=O.interval
  function draw() {
    for (const button of by('usage').children)
      button.setAttribute('aria-pressed',String(button.dataset.use===usage))
    const [a,b]=inventoryKeys(0)
    text('usageHint',usage==='off'?'Haritada güç çıkmaz. Kaos etkileri Ayarlar’dan yönetilir.':
      usage==='instant'?'Üzerinden veya yanından geçtiğin gücü hemen kullanırsın.':
      usage==='single'?'Yuva doluyken atlama tuşu gücü kullanır. Yeni güç haritada kalır. Yuva boşsa atlayabilirsin.':
      'İlk oyuncu için '+a+' ve '+b+' tuşları. İki yuva da doluysa yeni güç haritada kalır.')
    for (const card of by('pool').children)
      card.setAttribute('aria-pressed',String(selected.has(Number(card.dataset.power))))
    text('powerCount',selected.size+' / '+powers.length+' güç seçili')
    by('savePowers').disabled=usage!=='off'&&!selected.size
  }
  for (const button of by('usage').children) button.onclick=()=>{usage=button.dataset.use; draw()}
  catalog.forEach(([name,icon,color,info],id)=>{
    const card=document.createElement('button')
    card.dataset.power=id
    card.style.setProperty('--tone',color)
    card.innerHTML='<i>'+icon+'</i><span>'+name+'<small>'+info+'</small></span>'
    card.onclick=()=>{
      if (selected.has(id)) selected.delete(id)
      else selected.add(id)
      draw()
    }
    by('pool').append(card)
  })
  click('allPowers',()=>{selected=new Set(allPowers);draw()})
  click('newPowers',()=>{selected=new Set(allPowers.slice(7));draw()})
  click('savePowers',()=>{
    O.power=usage!=='off'
    O.singleSlot=usage==='single'
    O.inventory=O.singleSlot || usage==='inventory'
    O.pool=selected.size?[...selected]:allPowers
    O.interval=+by('powerInterval').value
    apply()
  })
  draw()
}

;
'use strict'

const games = {
  classic:['Klasik','Son kalan kazanır','İzlerden ve duvarlardan kaç. Rakiplerini sıkıştır ve hayatta kal.','#47e8ff','M3 17h7V7h9m-4-4 4 4-4 4'],
  king:['Kral','Tacı elinde tut','Taca veya taşıyana 2 kare yaklaş. Tacı toplam 60 saniye taşıyan ilk oyuncu kazanır. Taç el değiştirince biriken süre korunur.','#ffd762','M3 6l5 5 4-8 4 8 5-5-2 11H5L3 6Zm3 15h12'],
  race:['Yarış','5 kontrol noktası','1’den 5’e sırayla ilerle. Her tur yeni parkur. Yalnızca sıradaki hedefin kendi renginde görünür. İlk bitiren kazanır. 90 saniye dolarsa en fazla hedefe ulaşan kazanır.','#8effbb','M5 21V3l7 2 7-2v11l-7 2-7-2m7-9v11M5 9l7 2 7-2'],
  territory:['Alan Kapmaca','En geniş alanı kapla','Kendi izine dönüp kapalı bir şekil çiz. İçeride kalan kareleri kazan. Rakibin kuyruğunu kes, tüm alanını al. 60 saniye sonunda en çok kareyi kaplayan kazanır.','#b69aff','M4 4h16v16H4zM4 11l7-7m-7 14L18 4m-5 16 7-7'],
  teams:['Takım Savaşı','2’ye 2 mücadele','Takım A (1 ve 3), Takım B’ye (2 ve 4) karşı. Tüm izler tehlikeli. Rakiplerin elenince ikiniz de puan alırsınız.','#75baff','M3 5l8-2v10l-4 5-4-5V5Zm10 4 8-2v10l-4 5-4-5V9Z'],
  lives:['Üç Can','Üç şansın var','Çarpınca bir can kaybedersin. Canın varsa tekrar arenaya dönersin. Son canını koruyan kazanır.','#ff7da3','M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z'],
  crystals:['Kristal Avı','7 kristal topla','Kristallere 2 kare yaklaş. İlk 7 kristali toplayan veya 60 saniye sonunda en çok kristali olan kazanır. Çarpınca 1,2 saniye sonra dönersin.','#6ff6ff','M12 2 3 9l9 13 9-13-9-7ZM3 9h18M12 2 8 9l4 13 4-13-4-7'],
  zone:['Sıcak Bölge','Çemberi tek başına tut','Çemberin içinde yalnızken süre kazanırsın. Bölge 9 saniyede bir taşınır. 45 saniyede en uzun süreyi toplayan kazanır. Çarpınca geri dönersin.','#ffad67','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 1v5m0 12v5M1 12h5m12 0h5M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'],
  knockout:['Eleme Ligi','5 rakip ele','Rakibini izine, mayınına veya duvarına çarptır. 5 elemeye ulaşan veya 60 saniyede en çok eleme yapan kazanır. Çarpınca geri dönersin.','#fc88bb','M3 3l5 1 12 12-4 4L4 8 3 3Zm11 17 6-6m-2 4 3 3M14 7l3-3 4-1-1 5-3 3M3 21l6-6m-5-1 6 6'],
  tournament:['Turnuva','Yarı finaller ve final','Dört oyuncu sırayla düello yapar. Kazananlar finale çıkar. Beraberlikte aynı eşleşme tekrarlanır. Finali kazanan şampiyon olur.','#ffc16a','M4 3v7m0 4v7M4 6h7v12H4m7-6h9m-3-3 3 3-3 3']
}

function gameIcon(id) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+games[id][4]+'"/></svg>'
}
function minPlayers(id) {
  return id==='teams'||id==='tournament' ? 4 : 2
}
function setRoster() {
  const select = by('count'), min = minPlayers(O.game)
  for (const option of select.options) option.disabled = +option.value < min
  if (+select.value < min) select.value = min
  select.disabled = lobbyRoom.active || !!guest || min===4 || Object.keys(peers).length>0
}
function chooseGame() {
  if (guest) return
  let selection = O.game
  show('Oyun modu','<div id="gameGrid"></div><div id="gameInfo" role="status"></div>'+
    '<nav class="pick"><span id="requirements"></span><button class="hot" id="chooseGame">Seç ve yeni maç</button></nav>')
  function preview(id) {
    selection = id
    for (const tile of by('gameGrid').children)
      tile.setAttribute('aria-pressed',String(tile.dataset.game===id))
    const min = minPlayers(id)
    text('gameInfo',games[id][2])
    text('requirements',min===4?'4 oyuncu · '+(id==='teams'?'2 takım':'3 eşleşme'):min+'–4 oyuncu')
    if (min>count) by('requirements').append(' · '+min+' kişiye geçilir')
  }
  for (const [id,[name,tag,,color]] of Object.entries(games)) {
    const tile = document.createElement('button')
    tile.dataset.game = id
    if (challenges.has(id)) tile.className = 'newMode'
    tile.style.setProperty('--accent',color)
    tile.innerHTML = gameIcon(id)+'<span>'+name+'</span><small>'+tag+'</small>'
    tile.onclick = ()=>preview(id)
    by('gameGrid').append(tile)
  }
  preview(selection)
  click('chooseGame',()=>{
    O.game = selection
    apply()
  })
}

function setupMode(previousResults) {
  if (O.game==='tournament') tournament.start(previousResults)
  if (O.game==='lives') for (const p of G.p) p.lives = 3
  if (O.game==='territory') territory.start()
  if (['king','race'].includes(O.game)) objectives.start()
  if (challenges.has(O.game)) challenges.start()
}

function modeTarget(p) {
  if (O.game!=='teams') return null
  const distance = a => Math.abs(p.x-a.x)+Math.abs(p.y-a.y)
  const rivals = G.p.filter(a=>a.live && a.i%2!==p.i%2)
  const rival = rivals.sort((a,b)=>distance(a)-distance(b))[0]
  if (!rival) return null
  return {x:rival.x,y:rival.y}
}

function crash(p,reason,killer) {
  if (!p.live) return
  if (killer!=null) G.p[killer].kills++
  const event = {t:G.t,victim:p.i,killer,reason,x:p.x,y:p.y}
  G.deaths.push(event)
  replay.capture(G,[event])
  die(p)
}

function afterCrash(p) {
  if (O.game==='lives') p.lives--
  if (p.lives>0 || challenges.has(O.game) || ['king','race','territory'].includes(O.game)) p.returnAt = G.t+1200
}

// Prefer a clear runway away from other players. Never spawn on a trail or a wall.
function revive(p) {
  for (let i=0;i<96;i++) {
    const x=G.r+rand(cols-2*G.r), y=G.r+rand(rows-2*G.r), d=rand(4)
    if (!free(x,y) || G.p.some(a=>a.live&&Math.hypot(a.x-x,a.y-y)<7)) continue
    let length=0
    for (;length<8;length++) {
      const u=x+dx[d]*length, v=y+dy[d]*length
      if (!free(u,v)||G.gates.some(([gx,gy])=>gx===u&&gy===v)) break
    }
    if (length < (i<75?8:3)) continue
    p.absent=(p.absent||0)+G.t-p.out
    Object.assign(p,{x,y,d,live:true,q:[],jump:false,shield:false,ice:0,turbo:0,ghost:0,
      returnAt:0,out:0,period:95,next:G.t+95})
    mark(p)
    return
  }
  p.returnAt = G.t+200
}

function modeTick() {
  for (const p of G.p) if (p.returnAt && p.returnAt<=G.t) revive(p)
  let winners = null
  switch (O.game) {
    case 'crystals': case 'zone': case 'knockout':
      winners = challenges.tick()
      break
    case 'king': case 'race':
      winners = objectives.tick()
      if(O.game==='king' && winners===null && G.p.every(p=>!p.live && G.t-p.out>=5000)){
        note('Dönüş için boş yol kalmadı.')
        winners=[]
      }
      break
    case 'territory':
      winners = territory.tick()
      break
    case 'teams': {
      const teams = new Set(G.p.filter(p=>p.live).map(p=>p.i%2))
      if (teams.size<=1) winners = G.p.filter(p=>teams.has(p.i%2)).map(p=>p.i)
      break
    }
    default: {
      const remaining = G.p.filter(p=>p.live || p.lives>0)
      if (remaining.length<=1) winners=remaining.map(p=>p.i)
      // A dense custom map can lose all remaining runways after shrinking.
      else if (O.game==='lives' && remaining.every(p=>!p.live && G.t-p.out>=5000)) {
        note('Dönüş için boş yol kalmadı.')
        winners=[]
      }
    }
  }
  if (winners!==null) finish(winners)
}

function modeStatus(p) {
  if (p.waiting) {
    if (G.bracket.results.includes(p.i)) return 'Finalist'
    return G.bracket.round===0?'Sırada':'Seyirci'
  }
  if (G.obj?.kind==='territory') return territory.status(p)
  if (challenges.has(G.obj?.kind)) return challenges.status(p)
  if (G.obj) return objectives.status(p)
  if (O.game==='lives') return '♥ '+p.lives
  if (O.game==='teams') return p.i%2?'Takım B':'Takım A'
  return ''
}
function modeHint() {
  if (G.obj?.kind==='territory') return territory.hint()
  if (challenges.has(G.obj?.kind)) return challenges.hint()
  if (G.obj) return objectives.hint()
  if (G.bracket) return tournament.hint()
  if (O.game==='teams') return 'Takım A  '+score[0]+' – '+score[1]+'  Takım B'
  if (O.game==='lives') return 'Son canını koru'
  return ''
}
function winnerLabel() {
  const ids = mode==='end' ? G.champions : G.winners
  if (!ids?.length) return G.winner>=0?G.p[G.winner].name+' kazandı!':'Berabere!'
  const names = O.game==='teams' ? (ids[0]%2?'Takım B':'Takım A') : ids.map(i=>G.p[i].name).join(' + ')
  return names+(mode==='end'?' şampiyon!':' kazandı!')
}

;
'use strict'

// Keep the bracket on the host's game state, so guests see the same fixtures.
const tournament = {
  stage: ['1. yarı final','2. yarı final','Final'],
  start(results) {
    const round = results.length
    const pair = round < 2 ? [2*round, 2*round+1] : results.slice()
    G.bracket = {round, pair, results}
    const slots = G.p.slice(0,2).map(({x,y,d}) => ({x,y,d}))
    G.trail = createTrail()
    for (const p of G.p) {
      const index = pair.indexOf(p.i)
      p.waiting = index < 0
      p.live = !p.waiting
      if (p.live) {
        Object.assign(p,slots[index])
        mark(p)
      }
    }
  },
  hint() {
    const {round,pair} = G.bracket
    return this.stage[round]+' · '+pair.map(i=>G.p[i].name).join(' – ')
  },
  next() {
    if (G.winner < 0) return 'Eşleşmeyi tekrarla'
    return this.stage[G.bracket.results.length]+' ▸'
  },
  draw() {
    const board = by('bracket')
    board.replaceChildren()
    board.hidden = !G.bracket || mode === 'run'
    if (board.hidden) return
    const {round,results} = G.bracket
    const fixtures = [[0,1],[2,3],[results[0],results[1]]]
    fixtures.forEach((pair,i)=>{
      const match = document.createElement('div')
      match.className = i===round ? 'now' : ''
      const heading = document.createElement('small')
      heading.textContent = this.stage[i]
      match.append(heading)
      for (const id of pair) {
        const name = document.createElement('span')
        const player = G.p[id]
        name.textContent = player ? (results[i]===id?'✓ ':'')+player.name : '—'
        if (player) name.style.color = player.color
        if (results[i]!=null && results[i]!==id) name.style.opacity = 0.55
        match.append(name)
      }
      board.append(match)
    })
  }
}

;
'use strict'

// Only the host advances objectives. Rendering and replays use the snapshot.
const challenges = (() => {
  const duration = {crystals:60000, zone:45000, knockout:60000}
  const has = kind => Object.hasOwn(duration,kind)
  const cycle = 9000, radius = 7, gems = 7, kills = 5
  const stops = [[.5,.5],[.25,.25],[.75,.75],[.75,.25],[.25,.75]]
  const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)
  const inZone = (center,p) => dist(p,center)<=radius
  const seconds = t => Math.max(0,Math.ceil(t/1000))
  const clock = t => (t/1000).toFixed(1).replace('.',',')

  function protectedPoint(x,y) {
    return has(G.obj?.kind) && G.obj.points.some(point=>dist(point,{x,y})<3)
  }

  // Use the same wall, gate and reachability checks as the race. On dense
  // custom maps retry later instead of putting a collectible inside a wall.
  function replenish(obj) {
    const grid = objectives.reachable(G,G.p.filter(p=>p.live))
    const excluded = [...obj.points,...G.p.filter(p=>p.live),...G.items]
    while (obj.points.length<3) {
      const x = G.r+3+rand(cols-2*G.r-6), y = G.r+3+rand(rows-2*G.r-6)
      const point = objectives.marker(x,y,excluded,grid,true)
      if (!point) break
      obj.points.push(point)
      excluded.push(point)
    }
    obj.refill = G.t+800
  }

  function relocate(obj,stage) {
    const [u,v] = stops[stage]
    const x = Math.round(cols*u), y = Math.round(rows*v)
    const grid = objectives.reachable(G,G.p.filter(p=>p.live))
    const center = objectives.marker(x,y,[],grid,true)
    obj.points = center ? [center] : []
    obj.stage = stage
    obj.retry = G.t+500
    obj.owner = -1
  }

  function start() {
    const kind = O.game
    const obj = G.obj = {kind,end:duration[kind],points:[],scores:G.p.map(()=>0)}
    if (kind==='crystals') replenish(obj)
    if (kind==='zone') {
      obj.last = 0
      relocate(obj,0)
    }
  }

  function collect(obj) {
    for (let i=obj.points.length-1;i>=0;i--) {
      const point=obj.points[i]
      const player = inside(point.x,point.y) && objectives.contact(point,G.p)
      if (!player && inside(point.x,point.y,G.r+2)) continue
      if (obj.points.length===3) obj.refill=G.t+800
      obj.points.splice(i,1)
      if (player) {
        const total = ++obj.scores[player.i]
        note(player.name+' · '+total+'/'+gems+' kristal')
        tone(560+total*55)
      }
    }
    if (G.t>=obj.end || obj.scores.some(n=>n>=gems)) return objectives.winner(obj.scores)
    if (obj.points.length<3 && G.t>=obj.refill) replenish(obj)
    return null
  }

  function hold(obj) {
    // Credit the elapsed interval to its previous sole occupant. Entering on
    // the last frame (or during relocation) never grants retroactive time.
    if (obj.owner>=0) obj.scores[obj.owner]+=Math.min(G.t,obj.end)-obj.last
    obj.last=G.t
    if (G.t>=obj.end) return objectives.winner(obj.scores)
    const stage = Math.floor(G.t/cycle)
    if (stage!==obj.stage || (!obj.points.length && G.t>=obj.retry)) {
      relocate(obj,stage)
      if (obj.points.length) note('Bölge taşındı')
    }
    const center=obj.points[0]
    const insideZone=center ? G.p.filter(p=>p.live && inZone(center,p)) : []
    obj.owner=insideZone.length>1 ? -2 : insideZone[0]?.i ?? -1
    return null
  }

  function tick() {
    const obj=G.obj
    if (obj.kind==='crystals') return collect(obj)
    if (obj.kind==='zone') return hold(obj)
    // Use the collision resolver's credited kills. Count all simultaneous
    // hits before choosing the winner, including kills by a fallen player.
    if (G.t>=obj.end || G.p.some(p=>p.kills>=kills))
      return objectives.winner(G.p.map(p=>p.kills))
    return null
  }

  function status(p) {
    const obj=G.obj
    if (obj.kind==='crystals') return obj.scores[p.i]+'/'+gems+' kristal'
    if (obj.kind==='zone') return (obj.owner===p.i?'Bölge · ':'')+clock(obj.scores[p.i])+' sn'
    return p.kills+'/'+kills+' eleme'
  }

  function hint() {
    const obj=G.obj
    const left=seconds(obj.end-G.t)+' sn · '
    if (obj.kind==='crystals') return left+gems+' kristale ulaş'
    if (obj.kind==='knockout') return left+kills+' elemeye ulaş'
    const owner=obj.owner===-2 ? 'Çekişmeli' : G.p[obj.owner]?.name || 'Bölge boş'
    const next=(obj.stage+1)*cycle
    return left+owner+(next<obj.end ? ' · Taşınma '+seconds(next-G.t)+' sn' : ' · Son bölge')
  }

  function target(p,lookahead) {
    const obj=G.obj
    if (obj.kind==='crystals') {
      if (!obj.points.length) return null
      const nearest=obj.points.reduce((a,b)=>dist(p,a)<=dist(p,b)?a:b)
      return lookahead ? {...nearest,goals:obj.points} : nearest
    }
    if (obj.kind==='zone') {
      const center=obj.points[0]
      if (!center || !lookahead || !inZone(center,p)) return center
      // Orbit the center rather than circling a single tile until trapped.
      const angle=Math.atan2(p.y-center.y,p.x-center.x)+Math.PI/2
      return {x:center.x+Math.round(5*Math.cos(angle)),y:center.y+Math.round(5*Math.sin(angle))}
    }
    const rivals=G.p.filter(a=>a.live && a!==p)
    if (!rivals.length) return null
    const cost=a=>dist(p,a)-a.kills*lookahead
    const enemy=rivals.reduce((a,b)=>cost(a)<=cost(b)?a:b)
    let {x,y}=enemy
    for (let i=0;i<Math.min(lookahead,Math.ceil(dist(p,enemy)/2));i++) {
      const u=x+dx[enemy.d], v=y+dy[enemy.d]
      if (!freePath(u,v) || G.gates.some(([a,b])=>a===u && b===v)) break
      x=u
      y=v
    }
    return {x,y}
  }

  function paint(state,ctx) {
    const obj=state.obj
    ctx.save()
    ctx.lineWidth=2
    const ring=(p,r,end=2*Math.PI)=>{
      ctx.beginPath()
      ctx.arc(p.x*10+5,p.y*10+5,r,-Math.PI/2,end-Math.PI/2)
      ctx.stroke()
    }
    if (obj.kind==='crystals') {
      for (const p of obj.points) {
        ctx.strokeStyle='#6ff6ff80'
        ring(p,20)
        ctx.save()
        ctx.translate(p.x*10+5,p.y*10+5)
        ctx.fillStyle='#2abedb'
        ctx.strokeStyle='#caffff'
        ctx.beginPath()
        ctx.moveTo(0,-13)
        ctx.lineTo(10,-2)
        ctx.lineTo(0,13)
        ctx.lineTo(-10,-2)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(-9,-2)
        ctx.lineTo(9,-2)
        ctx.moveTo(0,-12)
        ctx.lineTo(0,12)
        ctx.stroke()
        ctx.restore()
      }
    } else if (obj.kind==='zone' && obj.points.length) {
      const center=obj.points[0]
      const color=state.p[obj.owner]?.color || (obj.owner===-2?'#ff657e':'#ffad67')
      ctx.strokeStyle=color
      if (obj.owner===-2) ctx.setLineDash([6,5])
      ring(center,radius*10)
      ctx.fillStyle=color+'24'
      ctx.fill()
      ctx.setLineDash([])
      ctx.lineWidth=4
      ring(center,radius*10+6,2*Math.PI*((obj.stage+1)*cycle-state.t)/cycle)
      ctx.lineWidth=2
      ring(center,5)
    } else if (obj.kind==='knockout') {
      const best=Math.max(...state.p.map(p=>p.kills))
      if (best) for (const p of state.p) if (p.live && p.kills===best) {
        ctx.strokeStyle='#ff88bb'
        ctx.setLineDash([6,4])
        ring(p,21)
      }
    }
    ctx.restore()
  }
  return {has,inZone,start,tick,target,status,hint,paint,protectedPoint}
})()

;
'use strict'

const objectives = (() => {
  const duration = { king: 60000, race: 90000 }
  const distance = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2
  const near = (a, b) => distance(a, b) <= 4

  // Custom walls can leave empty cells inside a sealed room. Place initial
  // objectives only in regions reachable from an actual starting position.
  function reachable(state=G, starts=state.p) {
    if (!state.blocks.length) return null
    const grid = new Uint8Array(cols * rows)
    for (const b of state.blocks) {
      if (b.v) continue
      for (let y = b.y; y < b.y + b.h; ++y) grid.fill(1, key(b.x, y), key(b.x + b.w, y))
    }
    const links = portals.routes(state)
    const queue = starts.map(p => key(p.x, p.y))
    for (const k of queue) grid[k] = 2
    for (let head = 0; head < queue.length; ++head) {
      const k = queue[head], x = k % cols, y = Math.floor(k / cols)
      for (let d = 0; d < 4; ++d) {
        const a = x + dx[d], b = y + dy[d], cell = key(a, b)
        if (!inside(a, b, state.r) || grid[cell]===1) continue
        const exit = links?.get(cell) ?? cell
        if (grid[exit]) continue
        grid[exit] = 2
        queue.push(exit)
      }
    }
    return grid
  }

  // Search from the intended position outwards, preserving a gap between markers.
  function marker(x, y, others = [], grid = null, strict = false) {
    const r = G.r + 2
    x = Math.max(r, Math.min(cols - 1 - r, x))
    y = Math.max(r, Math.min(rows - 1 - r, y))
    for (let radius = 0; radius < Math.max(cols, rows); ++radius) {
      for (let i = -radius; i <= radius; ++i) {
        const j = radius - Math.abs(i)
        for (const v of j ? [j, -j] : [0]) {
          const a = x + i, b = y + v
          if (!inside(a, b, r) || (grid && grid[key(a, b)] !== 2)) continue
          if (others.some(m => distance(m, { x:a, y:b }) < 64)) continue
          if (G.blocks.some(block => block.v && a >= block.x && a < block.x + block.w)) continue
          if (free(a, b) && !G.gates.some(([u, w]) => a === u && b === w)) return { x:a, y:b }
        }
      }
    }
    return strict ? null : { x, y }
  }

  function start() {
    const kind = O.game
    const blank = () => G.p.map(() => 0)
    if (kind === 'king') {
      G.obj = { kind, holder:-1, crown:marker(cols / 2, rows / 2, [], reachable()), held:blank(), lock:0, last:0 }
    } else if (kind === 'race') {
      const points = [], grid = reachable()
      for (let i=0;i<5;i++){
        const x=rand(cols),y=rand(rows)
        points.push(marker(x,y,[...points,...G.p],grid,true) || marker(x,y,points,grid))
      }
      G.obj = { kind, points, progress:blank() }
    }
  }

  // Equal distances give each eligible player a chance, independent of player order.
  function contact(point, players) {
    let best = 4, tied = []
    for (const p of players) {
      if (!p.live || p === point) continue
      const d = distance(point, p)
      if (d > best) continue
      if (d < best) { best = d; tied = [] }
      tied.push(p)
    }
    return tied.length > 1 ? tied[rand(tied.length)] : tied[0]
  }

  function winner(values) {
    const best = Math.max(...values)
    return values.indexOf(best) === values.lastIndexOf(best) ? [values.indexOf(best)] : []
  }

  function tick() {
    const obj = G.obj
    if (!obj) return null
    const holder = G.p[obj.holder]
    if (obj.kind === 'king') {
      if (holder) obj.held[holder.i] = Math.min(duration.king,obj.held[holder.i]+G.t-obj.last)
      obj.last = G.t
      if (holder && obj.held[holder.i] >= duration.king) return [holder.i]
      if (holder && !holder.live) {
        obj.crown = marker(holder.x, holder.y)
        obj.holder = -1
        obj.lock = 0
      }
      if (obj.holder < 0 && !inside(obj.crown.x, obj.crown.y, G.r + 2))
        obj.crown = marker(obj.crown.x, obj.crown.y)
      if (G.t >= obj.lock) {
        const next = contact(G.p[obj.holder] || obj.crown, G.p)
        if (next) {
          obj.holder = next.i
          obj.lock = G.t + 1500
          note(next.name + ' tacı aldı')
          tone(880)
        }
      }
    } else if (obj.kind === 'race') {
      if (G.t % 15000 === 0) {
        obj.points.forEach((point, i) => {
          if (!inside(point.x, point.y, G.r + 2))
            obj.points[i] = marker(point.x, point.y, obj.points.filter(p => p !== point))
        })
      }
      for (const p of G.p) {
        if (!p.live || !near(p, obj.points[obj.progress[p.i]])) continue
        const n = ++obj.progress[p.i]
        note(p.name + ' · ' + n + '/' + obj.points.length)
        tone(440 + n * 80)
      }
      if (G.t >= duration.race || obj.progress.includes(obj.points.length)) return winner(obj.progress)
    }
    return null
  }

  function target(p) {
    const obj = G.obj
    if (obj.kind === 'race') return obj.points[obj.progress[p.i]]
    const holder = G.p[obj.holder]
    if (!holder) return obj.crown
    if (p !== holder) return { x:holder.x, y:holder.y }
    const nearest = G.p.filter(a => a.live && a !== p).sort((a, b) => distance(p, a) - distance(p, b))[0]
    return nearest && { x:nearest.x, y:nearest.y, avoid:true }
  }

  function status(p) {
    const obj = G.obj
    if (obj?.kind === 'king')
      return (p.i === obj.holder ? 'Taç · ' : '') + (obj.held[p.i] / 1000).toFixed(1).replace('.', ',') + ' / 60 sn'
    if (obj?.kind === 'race') return obj.progress[p.i] + '/' + obj.points.length + ' kapı' +
      (obj.progress[p.i]<obj.points.length?' · Sıradaki '+(obj.progress[p.i]+1):'')
    return ''
  }

  function hint() {
    const obj = G.obj
    if (!obj) return ''
    const left = Math.max(0, Math.ceil((duration[obj.kind] - G.t) / 1000))
    const name = G.p[obj.holder]?.name
    if (obj.kind === 'king') return name ? 'Taç · '+name+' · '+Math.ceil((duration.king-obj.held[obj.holder])/1000)+' sn kaldı' : 'Tacı kap · Hedef 60 sn'
    if (obj.kind === 'race') return left + ' sn · Kapıları sırayla geç'
    return ''
  }

  function paint(state, ctx) {
    const obj = state.obj
    if (!obj) return
    ctx.save()
    ctx.lineWidth = 2
    ctx.font = 'bold 16px system-ui'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const arc = (point, r, color, start = 0, end = Math.PI * 2) => {
      ctx.strokeStyle = color
      ctx.beginPath()
      ctx.arc(point.x * 10 + 5, point.y * 10 + 5, r, start, end)
      ctx.stroke()
    }
    if (obj.kind === 'race') {
      ctx.font='900 22px system-ui'
      obj.points.forEach((point, i) => {
        const active = state.p.filter(p => obj.progress[p.i] === i &&
          (guest ? p.i===guest : !p.bot && !peers[p.i]))
        if (!active.length) return
        arc(point, 18, '#fff6bb')
        ctx.fillStyle = '#faffd5'
        ctx.fill()
        ctx.fillStyle = '#121525'
        ctx.fillText(i + 1, point.x * 10 + 5, point.y * 10 + 5)
        ctx.lineWidth = 4
        const angle = Math.PI * 2 / Math.max(1, active.length)
        active.forEach((p, j) => arc(point, 22, p.color, j * angle, (j + 1) * angle - 0.06))
        ctx.lineWidth = 2
      })
    } else if (obj.kind === 'king') {
      const holder = state.p[obj.holder], point = holder || obj.crown
      const color = '#ffdc56'
      arc(point, 20, color)
      const x = Math.max(14, Math.min(ctx.canvas.width - 14, point.x * 10 + 5))
      const y = point.y * 10 + 5
      ctx.translate(x, y + (holder ? (y > ctx.canvas.height - 44 ? -32 : 29) : 0))
      ctx.strokeStyle = '#191629'
      ctx.fillStyle = color
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(-10, 8); ctx.lineTo(-13, -7); ctx.lineTo(-5, 0)
      ctx.lineTo(0, -10); ctx.lineTo(5, 0); ctx.lineTo(13, -7); ctx.lineTo(10, 8)
      ctx.closePath()
      ctx.stroke()
      ctx.fill()
    }
    ctx.restore()
  }

  return { start, tick, target, status, hint, paint, reachable, marker, contact, winner }
})()

;
'use strict'

const territory = (() => {
  // The host keeps path history and the dense board out of network packets.
  // Unchanged spans are shared across replay frames.
  let board, paths, routes, border

  function start() {
    board = new Uint8Array(cols * rows)
    border = G.r
    paths = G.p.map(p => {
      const k = key(p.x,p.y)
      return [{ k, entry:G.trail[k] }]
    })
    routes = []
    G.obj = { kind:'territory', end:60000, counts:G.p.map(() => 0), spans:[] }
  }

  function publish() {
    const counts = G.p.map(() => 0), spans = []
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols;) {
        const k = key(x,y), owner = board[k]
        if (!inside(x,y)) board[k] = 0
        if (!board[k]) { x++; continue }
        const from = x++
        while (x < cols-border && board[key(x,y)] === owner) x++
        counts[owner-1] += x-from
        spans.push([from,y,x-from,owner-1])
      }
    }
    G.obj = { ...G.obj, counts, spans }
  }

  // The path is a simple orthogonal polygon. Pair vertical edges on each
  // scanline, excluding the perimeter itself and any walls inside the loop.
  function interior(path) {
    const edges = new Map(), boundary = new Set(path.map(v => v.k))
    let previous = path.at(-1).k
    for (const {k} of path) {
      if (Math.abs(k-previous) === cols) {
        const y = Math.floor(Math.min(k,previous)/cols)
        if (!edges.has(y)) edges.set(y,[])
        edges.get(y).push(k % cols)
      }
      previous = k
    }
    const cells = []
    for (const [y,xs] of edges) {
      xs.sort((a,b) => a-b)
      for (let i = 0; i < xs.length; i += 2) {
        for (let x = xs[i]+1; x < xs[i+1]; x++) {
          if (!boundary.has(key(x,y)) && !solid(x,y)) cells.push(key(x,y))
        }
      }
    }
    return cells
  }

  function trace(p) {
    const path = paths[p.i], k = key(p.x,p.y), entry = G.trail[k]
    const last = path.at(-1)
    if (!p.live || entry?.[0] !== p.i) {
      path.length = 0
      routes[p.i] = null
      return
    }
    if (last?.k === k && last.entry === entry) return
    // A jump, portal or missing trail cannot serve as an invisible edge.
    if (last && Math.abs(last.k % cols-p.x)+Math.abs(Math.floor(last.k/cols)-p.y) !== 1) {
      path.length = 0
      routes[p.i] = null
    }
    const gap = path.findLastIndex(v => G.trail[v.k] !== v.entry)
    if (gap >= 0) path.splice(0,gap+1)
    const index = path.findIndex(v => v.k === k)
    if (index < 0) {
      path.push({k,entry})
      return
    }
    const cells = interior(path.slice(index))
    path.length = index+1
    routes[p.i] = null
    if (cells.length) {
      // A completed border becomes traversable so opponents can take it back.
      remove(owner => owner === p.i)
      mark(p)
      paths[p.i] = [{k,entry:G.trail[k]}]
      return { p, cells }
    }
  }

  // Remap the original owners in one pass so simultaneous cuts never cascade.
  function transfer(cuts) {
    if (!cuts.size) return
    const owners = G.p.map(p => (cuts.get(p.i) ?? p.i) + 1)
    for (let k=0;k<board.length;k++) if(board[k]) board[k]=owners[board[k]-1]
    publish()
  }

  function tick() {
    const claims = []
    for (const p of G.p) {
      const claim = trace(p)
      if (claim) claims.push(claim)
    }
    // If both loops close on the same tick, the inner one keeps its cells.
    for (const {p,cells} of claims.sort((a,b) => b.cells.length-a.cells.length)) {
      let gained = 0
      for (const k of cells) {
        if (board[k] !== p.i+1) gained++
        board[k] = p.i+1
      }
      if (gained) note(p.name+' · +'+gained+' kare')
    }
    if (claims.length || border !== G.r) {
      border = G.r
      publish()
    }
    if (G.t < G.obj.end) return null
    const best = Math.max(...G.obj.counts)
    const winners = G.p.filter(p => G.obj.counts[p.i] === best)
    return winners.length === 1 ? [winners[0].i] : []
  }

  function paint(state,ctx) {
    ctx.save()
    ctx.globalAlpha = 0.29
    for (const [x,y,n,i] of state.obj.spans) {
      ctx.fillStyle = state.p[i].color
      ctx.fillRect(x*10,y*10,n*10,10)
    }
    ctx.restore()
  }

  // Plan a circuit through clear corners. Prefer unclaimed land over retracing
  // a captured box, and replan if the bot steers around a hazard.
  function plan(p) {
    const length = 7+3*(p.level ?? 1)
    let best = 0, result = []
    for (const n of [length,Math.floor(length/2),3]) {
      for (const d of [p.d,(p.d+1)%4,(p.d+3)%4]) {
        for (const turn of [1,3]) {
          const points = []
          let x = p.x, y = p.y
          for (let side = 0; side < 4; side++) {
            const dir = (d+turn*side)%4
            for (let step = 0; step < n; step++) {
              x += dx[dir]
              y += dy[dir]
              if (solid(x,y) || G.gates.some(([u,v]) => x === u && y === v) ||
                  (G.trail[key(x,y)] && (x !== p.x || y !== p.y))) break
              if (step === n-1) points.push({x,y})
            }
            if (points.length !== side+1) break
          }
          if (points.length !== 4) continue
          const left = Math.min(p.x,points[1].x), top = Math.min(p.y,points[1].y)
          let value = 0
          for (let u = left+1; u < left+n; u++)
            for (let v = top+1; v < top+n; v++)
              if (board[key(u,v)] !== p.i+1) value++
          if (value > best) { best = value; result = points }
        }
      }
      if (best) break
    }
    return result
  }

  function target(p) {
    const route = routes[p.i]
    if (route?.[0]?.x === p.x && route[0].y === p.y) route.shift()
    if (!route?.length || (route[0].x !== p.x && route[0].y !== p.y)) routes[p.i] = plan(p)
    return routes[p.i][0] || null
  }

  return {
    start, tick, paint, target, transfer,
    canCross(p,x,y) {
      const owner=G.trail[key(x,y)]?.[0]
      if(owner==null)return false
      return owner===p.i || G.p[owner].x!==x || G.p[owner].y!==y
    },
    snapshot: state => state.obj,
    status: p => G.obj.counts[p.i]+' kare',
    hint: () => Math.max(0,Math.ceil((G.obj.end-G.t)/1000))+' sn · Kendi izine dön, alanı kap'
  }
})()

;
'use strict'

function botOpponent(p, owner) {
  return owner !== p.i && (O.game !== 'teams' || owner % 2 !== p.i % 2)
}

// Both slots compete for one action per move. Reserve escapes for real danger,
// and use the same input handler as a player so cooldowns and failures apply.
function useBotInventory(p) {
  if (!O.power || !O.inventory || !p.live || !p.bot || p.emp > G.t || !p.inventory?.some(id => id != null)) return
  const rivals = G.p.filter(a => a.live && botOpponent(p, a.i))
  const distance = a => Math.hypot(a.x - p.x, a.y - p.y)
  const close = rivals.some(a => distance(a) <= 15)
  const chasing = rivals.some(a => distance(a) <= 12 &&
    (a.x - p.x) * dx[p.d] + (a.y - p.y) * dy[p.d] < 0)
  const mined = (x, y) => G.mines?.some(m => m.until > G.t && m.x === x && m.y === y && botOpponent(p, m.owner))
  let clear = 0, trails = 0, own = 0
  for (const d of [p.d, (p.d + 1) % 4, (p.d + 3) % 4]) {
    const entryX = p.x + dx[d], entryY = p.y + dy[d]
    const [x, y] = portals.exit(entryX, entryY)
    if (solid(x, y) || mined(x, y) || G.p.some(a => a.live && a.x === x && a.y === y)) continue
    const trail = G.trail[key(x, y)]
    if (!trail || p.ghost > G.t || O.game === 'territory') clear++
    else {
      trails++
      if (trail[0] === p.i) own++
      const u = entryX + dx[d], v = entryY + dy[d]
      if (jumpReady(p) && jumpableTrail(p,key(entryX,entryY)) && freePath(u, v)) {
        const [a, b] = portals.exit(u, v)
        if (freePath(a, b) && !mined(a, b)) clear++
      }
    }
  }
  const trapped = !clear && !p.shield
  const threatened = clear <= 1 && trails > 0 && !p.shield
  function priority(id) {
    switch (id) {
      case 0: return clear >= 2 && !(p.turbo > G.t) ? 2 : 0
      case 1: return threatened ? 9 : 0 // Ghost
      case 2: return !p.shield ? 7 : 0
      case 3: return close && rivals.some(a => !(a.ice > G.t)) ? 4 : 0
      case 4: return threatened ? 10 : 0 // Blast
      case 5: return trapped ? 8 : 0 // Portal
      case 6: return threatened && own ? 11 : 0 // Scissors
      case 7: return !(p.magnet > G.t) && G.items.some(a => distance(a) <= 6) ? 6 : 0
      case 8: return close && rivals.some(a => !(a.reverse > G.t)) ? 4 : 0
      case 9: return trapped && canRewind(p) ? 9 : 0
      case 10: case 11: return chasing ? 5 : 0
      case 12: return close && !G.clones.some(a => a.owner === p.i) ? 3 : 0
      case 13: return close && rivals.some(a => !(a.emp > G.t)) ? 5 : 0
      default: return 0
    }
  }
  const first = priority(p.inventory[0]), second = priority(p.inventory[1])
  if (first || second) steer(p, second > first ? 6 : 5)
}

// Keep pathfinding scratch space out of G: it belongs to the host, not the replay or network.
const brain = (() => {
  const levels = [
    { area: 8,   noise: 7,   pursuit: 0, reach: 3  }, // Kolay
    { area: 40,  noise: 3,   pursuit: 0, reach: 10 }, // Normal
    { area: 96,  noise: 1.6, pursuit: 4, reach: 16 }, // Zor
    { area: 180, noise: 1.2, pursuit: 8, reach: 24 }  // Usta
  ]
  let walls, seen, queue, distance, route

  function prepare(bot) {
    const n = cols * rows
    if (!walls || walls.length !== n) {
      walls = new Uint8Array(n)
      seen = new Uint8Array(n)
      queue = new Uint16Array(n)
      distance = new Uint16Array(n)
      route = new Int16Array(n)
    }
    // 1 is impassable. 2 is a mine that can be crossed once with a shield.
    walls.fill(0)
    for (const b of G.blocks) {
      if (b.until != null && b.until <= G.t) continue
      for (let y = b.y; y < b.y + b.h; ++y)
        walls.fill(1, key(b.x, y), key(b.x + b.w, y))
    }
    for (const p of G.p) if (p.live) walls[key(p.x, p.y)] = 1
    for (const m of G.mines || []) {
      const k = key(m.x, m.y)
      if (m.until > G.t && botOpponent(bot, m.owner) && !walls[k]) walls[k] = 2
    }
  }

  return function brain(p) {
    // Reversed controls reduce foresight and delay turning even for an expert.
    const confused = p.reverse > G.t
    const skill = confused ? levels[0] : levels[p.level] || levels[1]
    prepare(p)
    const gates = portals.routes(G,true)
    const exit = k => gates?.get(k) ?? k
    const land = G.obj?.kind === 'territory'
    const target = confused ? null : land ? territory.target(p)
      : challenges.has(G.obj?.kind) ? challenges.target(p,skill.pursuit)
      : ['king', 'race'].includes(G.obj?.kind) ? objectives.target(p)
      : typeof modeTarget === 'function' ? modeTarget(p) : null
    const crossed = k => G.trail[k] && !(land && territory.canCross(p, k % cols, Math.floor(k / cols)))
    const free = k => !walls[k] && !crossed(k)
    const rivals = G.p.filter(a => a !== p && a.live)
    // Decoys look like rivals for interception, but never obstruct a free cell.
    for (const clone of G.clones || []) {
      if (clone.until > G.t && botOpponent(p, clone.owner)) rivals.push(clone)
    }
    const canJump = jumpReady(p)
    const ghost = p.ghost > G.t
    const period = p.period || 95
    // Avoid a cell that will be swept before this bot can move again.
    const nextWall = Math.max(2240,(Math.floor(G.t/320)+1)*320)
    const swept = []
    if (skill.pursuit && O.map===2 && nextWall-G.t<=period) {
      for (const b of G.blocks) if (b.v) {
        const {y} = wallStep(b)
        if (y!==b.y) swept.push({x:b.x,y:y>b.y?y+b.h-1:y,w:b.w})
      }
    }
    const shrink = O.shrink && G.r < rows / 2 - 10 && 15000 - G.t % 15000 <= period * 4
    const full = O.inventory && p.inventory?.every(id => id != null)
    const items = target || full || confused || (!O.inventory && p.emp > G.t) ? [] : O.dark ? G.items.filter(a =>
      G.p.some(b => b.live && Math.hypot(a.x - b.x, a.y - b.y) <= 12)) : G.items

    // Work backwards from the scoring zone. Each legal first move can now
    // compare the same route around a bend, including a portal's remote exit.
    const localOnly = skill === levels[0] && challenges.has(G.obj?.kind)
    if (target && !target.avoid && !land && !localOnly) {
      route.fill(-1)
      let count = 0
      // Seed every scoring tile so a nearby but sealed gem cannot win
      // over a reachable one on the other side of the arena.
      for (const goal of target.goals || [target]) {
        for (let x = goal.x - 2; x <= goal.x + 2; ++x) {
          for (let y = goal.y - 2; y <= goal.y + 2; ++y) {
            if (!inside(x, y) || (x - goal.x) ** 2 + (y - goal.y) ** 2 > 4) continue
            const k = key(x, y)
            if (!free(k) || route[k]===0) continue
            queue[count++] = k
            route[k] = 0
          }
        }
      }
      const start = key(p.x, p.y)
      for (let head = 0; head < count; ++head) {
        const k = queue[head], entry = exit(k)
        const x = entry % cols, y = Math.floor(entry / cols)
        if (route[start] >= 0 && route[k] > route[start] + 4) break
        for (let d = 0; d < 4; ++d) {
          const a = x + dx[d], b = y + dy[d], next = key(a, b)
          if (!inside(a, b) || route[next] >= 0 || (next !== start && !free(next))) continue
          route[next] = route[k] + 1
          if (next !== start) queue[count++] = next
        }
      }
    }
    function guidance(x, y) {
      const old = Math.hypot(p.x - target.x, p.y - target.y)
      const next = Math.hypot(x - target.x, y - target.y)
      if (target.avoid) return 6 * (Math.min(15, next) - Math.min(15, old))
      if (localOnly) return 5 * Math.sign(old-next)
      if (land) return 22 * Math.sign(old - next)
      const from = route[key(p.x, p.y)], to = route[key(x, y)]
      if (to < 0 && from >= 0) return -22
      if (to >= 0 && from < 0) return 18
      const delta = to < 0 ? old - next : from - to
      return 7 * Math.max(-3, Math.min(3, delta)) + (to === 0 ? 12 : 0)
    }

    // A long clear lane can still be a trap. Count distinct reachable cells,
    // stopping once there is enough room for this difficulty.
    function space(start) {
      seen.fill(0)
      seen[start] = 1
      queue[0] = start
      distance[start] = 0
      let length = 1, reward = 0
      for (let head = 0; head < length && length < skill.area; ++head) {
        const k = queue[head], x = k % cols, y = Math.floor(k / cols)
        for (const item of items) {
          if (Math.abs(item.x - x) <= 1 && Math.abs(item.y - y) <= 1)
            reward = Math.max(reward, 14 - 2 * distance[k])
        }
        for (let d = 0; d < 4; ++d) {
          const a = x + dx[d], b = y + dy[d]
          if (!inside(a, b)) continue
          const next = exit(key(a, b))
          if (seen[next] || !free(next)) continue
          seen[next] = 1
          queue[length++] = next
          distance[next] = distance[k] + 1
        }
      }
      return Math.min(1, length / skill.area) * 32 + reward - (length < 3 ? 60 : 0)
    }

    // Estimate interception points from the visible heading. Never read queued inputs.
    const threats = new Set(), cuts = []
    for (const a of rivals) {
      for (const d of [a.d, (a.d + 1) % 4, (a.d + 3) % 4]) {
        const x = a.x + dx[d], y = a.y + dy[d]
        if (inside(x, y)) threats.add(exit(key(x, y)))
      }
      // Teammates are collision hazards but never interception targets.
      if (!botOpponent(p,a.i ?? a.owner)) continue
      for (let i = 1; i <= skill.pursuit; ++i) {
        const x = a.x + dx[a.d] * i, y = a.y + dy[a.d] * i
        if (!inside(x, y) || !free(key(x, y)) || exit(key(x, y)) !== key(x, y)) break
        if (i >= 2) cuts.push({ x, y, arrival: (i - 1) * (a.period || 95) })
      }
    }

    function tactics(x, y) {
      const dist = a => Math.abs(x - a.x) + Math.abs(y - a.y)
      let target = 0, cut = 0
      for (const item of items) target = Math.max(target, skill.reach - dist(item))
      for (const a of cuts) {
        const n = dist(a)
        if (n * period < a.arrival) cut = Math.max(cut, 11 - n)
      }
      return target + cut
    }

    let best = -Infinity, direction = p.d, jump = false
    function consider(d, k, leap) {
      const end = exit(k)
      const mine = walls[end] === 2
      if (walls[end] === 1 || (mine && !p.shield)) return
      if (crossed(end) && !ghost && (!p.shield || mine)) return
      const x = end % cols, y = Math.floor(end / cols)
      let score = space(end) + (target ? guidance(x, y) : tactics(x, y)) + Math.random() * skill.noise
      if (threats.has(end)) score -= 160
      if (swept.some(b=>y===b.y && x>=b.x && x<b.x+b.w)) score -= 200
      if (G.obj?.kind==='zone' && G.obj.points.length && !confused) {
        const center=G.obj.points[0]
        if (challenges.inZone(center,{x,y})) score+=12
      }
      if (shrink && !inside(x, y, G.r + 2)) score -= 80
      if (mine) score -= 45
      if (leap) score -= 5
      if (crossed(end) && !ghost) score -= 8
      if (skill === levels[3]) {
        // Keep room to turn when approaching the edge of the arena.
        const margin = Math.min(x, y, cols - 1 - x, rows - 1 - y) - G.r
        score += Math.min(margin, 5) * 0.7
      }
      if (d === p.d) score += confused ? 7 : 0.65
      if (score > best) {
        best = score
        direction = d
        jump = leap
      }
    }

    for (const d of [p.d, (p.d + 1) % 4, (p.d + 3) % 4]) {
      const x = p.x + dx[d], y = p.y + dy[d], k = key(x, y)
      if (!inside(x, y)) continue
      consider(d, k, false)
      // A turn and a jump can be made on the same tick, including at a portal.
      if (canJump && crossed(k) && jumpableTrail(p,k) && walls[k] !== 1 && inside(x + dx[d], y + dy[d])) {
        const landing = key(x + dx[d], y + dy[d])
        if (free(landing)) consider(d, landing, true)
      }
    }
    p.d = direction
    p.jump = jump
  }
})()

;
﻿'use strict'

// Local host boards keep changed cell IDs outside serialized game state.
// Only an active incremental encoder needs to collect writes.
const trailChanges=new WeakMap()
function createTrail(){
  const board={}
  trailChanges.set(board,null)
  return board
}
function writeTrail(board,key,value){
  if(value)board[key]=value
  else delete board[key]
  trailChanges.get(board)?.add(+key)
}

// Each ordered PeerJS stream starts with a complete state. Keep signatures,
// not references: the host mutates players, queues and objectives in place.
function createSnapshotEncoder(){
  const dirty=new Set()
  let sequence=0, serial, trail, board, actors, settings, seats
  function diff(obj,last,skip){
    const keys=Object.create(null), put={}, drop=[]
    for(const k of Object.keys(obj)){
      if(skip?.has(k)||obj[k]===undefined)continue
      const v=obj[k]
      keys[k]=typeof v==='object'?JSON.stringify(v):v
      if(last&&last[k]!==keys[k])put[k]=v
    }
    if(last)for(const k in last)if(!(k in keys))drop.push(k)
    return {keys,put,drop}
  }
  const excluded=new Set(['p','trail','serial'])
  return state=>{
    const {G,count}=state
    const base=sequence++
    const same=serial===G.serial&&seats===count&&!!trail&&actors.length===G.p.length
    const tracked=trailChanges.has(G.trail)
    const incremental=tracked&&trail===G.trail&&trailChanges.get(G.trail)===dirty
    const fields=diff(G,board,excluded)
    const players=G.p.map((p,i)=>diff(p,actors?.[i]))
    const meta=diff({score:state.score,mode:state.mode,O:state.O},settings)
    let full,patch
    if(same&&(incremental||!tracked&&!trailChanges.has(trail))){
      const put={},drop=[],changes=[]
      if(incremental){
        for(const k of dirty){
          if(G.trail[k])put[k]=G.trail[k]
          else drop.push(k)
        }
      }else{
        // Plain snapshots and replacement boards have no write history.
        for(const k in G.trail)if(G.trail[k]!==trail[k])put[k]=G.trail[k]
        for(const k in trail)if(!G.trail[k])drop.push(+k)
      }
      players.forEach(({put,drop},i)=>{
        if(drop.length||Object.keys(put).length)changes.push(drop.length?[i,put,drop]:[i,put])
      })
      patch=JSON.stringify({sequence,base,G:{serial,...fields.put},...meta.put,
        unset:fields.drop.length?fields.drop:undefined,actors:changes,
        put:Object.keys(put).length?put:undefined,drop:drop.length?drop:undefined})
    }
    actors=players.map(a=>a.keys)
    board=fields.keys
    settings=meta.keys
    seats=count
    if(trail&&trail!==G.trail&&trailChanges.get(trail)===dirty)trailChanges.set(trail,null)
    dirty.clear()
    if(tracked)trailChanges.set(G.trail,dirty)
    trail=tracked?G.trail:{...G.trail}
    serial=G.serial
    return {sequence,forLink:previous=>previous===base&&patch?patch:(full??=JSON.stringify({...state,sequence}))}
  }
}

function unpackSnapshot(data,previous){
  if(data.base==null)return data
  if(!previous||previous.sequence!==data.base||previous.G.serial!==data.G.serial)
    throw Error('Eksik oyun güncellemesi')
  const old=previous.G
  const G={...old,...data.G}
  for(const k of data.unset||[])delete G[k]
  if(data.actors?.length){
    G.p=old.p.slice()
    for(const [i,values,unset] of data.actors){
      const p=G.p[i]={...old.p[i],...values}
      for(const k of unset||[])delete p[k]
    }
  }
  if(data.drop?.length||data.put&&Object.keys(data.put).length){
    G.trail={...old.trail,...data.put}
    for(const k of data.drop||[])delete G.trail[k]
  }
  return {G,sequence:data.sequence,score:data.score??previous.score,O:data.O??previous.O,
    count:data.count??previous.count,mode:data.mode??previous.mode}
}

// Only the renderer uses this clock. New packets adjust its rate gently instead
// of restarting a timer on every arrival. Never interpolate deaths or jumps.
function createGuestMotion(){
  let history=[],latest,received,interval=0,jitter=0,spacing=0,clock=0,rate=1
  const vx=[1,0,-1,0],vy=[0,1,0,-1]
  let pending=[],cursor=null,oneWay=0,ackMs=0,cuts=[]
  function clear(){
    latest=null
    history=[]
    cuts=[]
    pending=[]
    cursor=null
    oneWay=ackMs=interval=jitter=spacing=0
    rate=1
  }
  function time(now){
    return Math.min(latest.t,clock+Math.max(0,now-received)*rate)
  }
  function turn(p,d,now){
    if(!latest||latest.p[p.i]!==p||!p.live||p.bot||d>3)return
    const n=Math.max(p.turnAck||0,pending.at(-1)?.n||0)+1
    // From the latest host tick to input arrival takes approximately one RTT.
    pending.push({i:p.i,n,d,now,at:latest.t+Math.max(0,now-received)+2*oneWay})
    if(pending.length>16)pending.shift()
  }
  function push(state,mode,now,ping){
    if(mode!=='run'||state.ready){clear();return}
    if(latest&&(latest.serial!==state.serial||now-received>250||state.t-latest.t>200||state.t<latest.t))clear()
    if(Number.isFinite(ping)&&ping>=0)oneWay=Math.min(300,ping/2)
    if(cursor){
      const a=latest.p[cursor.i],b=state.p[cursor.i]
      const gap=state.t-latest.t
      if(!b?.live||b.waiting||a.absent!==b.absent||a.jumps!==b.jumps||
         Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>1+Math.floor(gap/(b.period||95))){
        cursor=null
        pending=[]
      }
    }
    if(pending.length){
      pending=pending.filter(a=>{
        const p=state.p[a.i]
        if(!p?.live||p.bot||now-a.now>Math.max(400,2*oneWay+200))return false
        if((p.turnAck||0)<a.n)return true
        ackMs=Math.round(now-a.now)
        return false
      })
    }
    if(latest&&state.t===latest.t){
      history[history.length-1]=latest=state
      return
    }
    if(latest){
      for(const p of state.p){
        const prev=latest.p[p.i]
        const dist=prev?Math.abs(prev.x-p.x)+Math.abs(prev.y-p.y):Infinity
        if(!prev?.live||!p.live||prev.absent!==p.absent||dist>1||
           (dist===1?p.next-p.period!==prev.next:p.next!==prev.next))cuts[p.i]=state.t
      }
      const gap=Math.max(0,now-received),step=state.t-latest.t
      interval=interval?interval*.85+gap*.15:gap
      spacing=spacing?spacing*.85+step*.15:step
      jitter=jitter*.84+Math.abs(gap-step)*.16
      const delay=Math.min(90,Math.max(34,spacing+6+jitter*1.8))
      clock=Math.max(time(now),state.t-125)
      rate=1+Math.max(-.15,Math.min(.2,(state.t-clock-delay)/150))
    }else clock=state.t
    latest=state
    received=now
    history.push(state)
    while(history.length>8||history.length>2&&history[1].t<state.t-150)history.shift()
  }
  // This cursor belongs to the renderer. Never write predicted cells into G.
  function predict(p,state,now){
    if(!p.live||p.bot||p.waiting)return null
    const period=p.period||95
    const age=Math.max(0,now-received)
    const horizon=Math.min(300,3*period)
    const desired=state.t+Math.min(horizon,age+oneWay)
    const prev=cursor?.i===p.i?cursor:null
    const dt=prev?Math.max(0,now-prev.now):0
    // A late packet adjusts clock speed. Do not restart movement at packet cadence.
    const advance=prev?Math.min(50,dt):0
    let t=desired
    if(prev){
      const drift=desired-(prev.t+advance)
      t=Math.min(state.t+horizon,prev.t+advance*(1+Math.max(-.22,Math.min(.22,drift/130))))
    }
    const turns=(p.q||[]).slice(0,2)
    const lifetime=Math.max(220,oneWay*2+150)
    let scheduled=turns.length-1,intent
    for(const a of pending){
      if(a.i!==p.i||now-a.now>lifetime)continue
      const heading=p.reverse>state.t?(a.d+2)%4:a.d
      if(heading%2===(turns[scheduled]??p.d)%2)continue
      // Never backdate a new input across already projected cells.
      const slot=Math.max(scheduled+1,Math.ceil((a.at-p.next)/period),0)
      intent??=heading
      if(slot>3)break
      turns[slot]=heading
      scheduled=slot
      if(scheduled>=3)break
    }
    let x=p.x,y=p.y,d=p.d,remaining=Math.max(0,1+(t-p.next)/period)
    const bends=[]
    for(let k=0;k<=3;k++){
      if(turns[k]!=null){
        if(k)bends.push([x,y])
        d=turns[k]
      }
      const f=Math.min(1,remaining)
      x+=vx[d]*f
      y+=vy[d]*f
      if(remaining<1)break
      remaining--
    }
    if(prev){
      // Keep forward speed through network noise, decay prediction error over
      // several frames, and converge even if the prediction horizon is reached.
      const step=Math.min(advance,Math.max(0,t-prev.t))/period
      const blend=1-Math.exp(-advance/75)
      const mx=vx[d]*step,my=vy[d]*step
      const ax=mx+(x-prev.x-mx)*blend,ay=my+(y-prev.y-my)*blend
      const scale=Math.min(1,1.65*advance/period/(Math.hypot(ax,ay)||1))
      x=prev.x+ax*scale
      y=prev.y+ay*scale
    }
    cursor={i:p.i,x,y,t,now}
    return {p,t,x,y,d:turns.length?d:undefined,bends,intent}
  }
  function sample(p,state,self,now){
    if(latest!==state)return null
    if(self)return predict(p,state,now)
    if(history.length<2)return null
    if(cuts[p.i]===state.t)return null
    const t=Math.max(time(now),cuts[p.i]||0)
    let k=history.length-1
    while(k>1&&history[k-1].t>t)k--
    const a=history[k-1],b=history[k]
    const prev=a.p[p.i],actor=b.p[p.i]
    if(!prev?.live||!actor?.live||!p.live||prev.absent!==p.absent)return null
    if(prev.x===actor.x&&prev.y===actor.y)return prev.next===actor.next?{p:actor,t}:null
    const step=actor.next-actor.period
    if(step!==prev.next)return null
    if(t>=step)return {p:actor,t}
    const d=actor.x>prev.x?0:actor.y>prev.y?1:actor.x<prev.x?2:3
    return {p:prev,t,d}
  }
  return {clear,turn,push,sample,get jitter(){return Math.round(jitter)},get interval(){return Math.round(interval)},get ackMs(){return ackMs},get size(){return history.length}}
}
const guestMotion=createGuestMotion()


// Inspect only the selected ICE pair. A configured TURN server or a high ping
// alone says nothing about the path used by a particular connection.
function selectedLink(report){
  let selected,fallback
  for(const row of report.values()){
    if(row.type==='transport'&&row.selectedCandidatePairId)selected=report.get(row.selectedCandidatePairId)
    if(row.type==='candidate-pair'&&row.state==='succeeded'){
      if(row.selected)selected=row
      if(row.nominated)fallback=fallback===undefined?row:null
    }
  }
  const pair=selected||fallback
  if(!pair)return {}
  const types=[pair.localCandidateId,pair.remoteCandidateId].map(id=>report.get(id)?.candidateType)
  const route=types.includes('relay')?'TURN':
    types.every(t=>['host','srflx','prflx'].includes(t))?'Doğrudan':undefined
  const ping=Number.isFinite(pair.currentRoundTripTime)?Math.round(pair.currentRoundTripTime*1000):undefined
  return {route,ping}
}
function createGuestLink(){
  let pc,tag,measured={},next=0,busy=false
  function reset(connection,label){
    pc=connection
    tag=label
    measured={}
    next=0
    busy=false
  }
  async function poll(now){
    if(!pc?.getStats||busy||now<next)return
    const current=pc
    next=now+3000
    busy=true
    try{
      const info=selectedLink(await current.getStats())
      if(pc===current)measured=info
    }catch{
      if(pc===current)measured={}
    }finally{if(pc===current)busy=false}
  }
  return {reset,poll,get ping(){return measured.ping},get route(){return measured.route||tag||'Bilinmiyor'}}
}
const guestLink=createGuestLink()

;
'use strict'

// Loaded only after a player chooses an internet room, never for offline play.
let peerLoader
function loadPeer(){
  if(window.Peer)return Promise.resolve(window.Peer)
  if(!peerLoader)peerLoader=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.5/peerjs.min.js'
    script.integrity='sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu'
    script.crossOrigin='anonymous'
    script.referrerPolicy='no-referrer'
    script.onload=()=>window.Peer?resolve(window.Peer):reject()
    script.onerror=()=>{script.remove();reject()}
    document.head.append(script)
  }).catch(()=>{peerLoader=null;throw Error('peer-load')})
  return peerLoader
}

// Translate direct data channels into the same room events as the local relay.
function internetRoom(){
  let peer,request,upstream,closed=false,retries=0,joined=false,registered=false
  const members=new Map()
  const owners=new Map()
  const encode=createSnapshotEncoder()
  const address=code=>'iz-neonarena-v26-'+code
  const emit=data=>{if(!closed)socket.onmessage({data})}
  const fail=reason=>emit('error '+reason)
  const socket={
    readyState:0,bufferedAmount:0,
    get peerConnection(){return upstream?.peerConnection},
    close(){
      if(closed)return
      closed=true
      socket.readyState=3
      if(members.size){
        for(const link of members.values())if(link.open)link.send('error closed')
        setTimeout(()=>peer?.destroy(),250)
      }else peer?.destroy()
      members.clear()
    },
    send(data){
      if(closed)return
      if(!request){
        request=JSON.parse(data)
        start()
      }else if(upstream){
        if(upstream.open)upstream.send(data)
      }else if(/^kick [123]$/.test(data)){
        const seat=Number(data.at(-1)),link=members.get(seat)
        if(!link)return
        owners.delete(seat)
        members.delete(seat)
        emit('left '+seat)
        link.send('error kicked')
        setTimeout(()=>link.close(),250)
      }
    },
    sendState(state){
      if(closed||!members.size)return
      const ready=[...members.values()].filter(link=>
        link.open && (link.dataChannel?.bufferedAmount||0)<16384 && !link.bufferSize)
      if(!ready.length)return
      const frame=encode(state)
      for(const link of ready){
        const packet=frame.forLink(link.metadata?.trailDelta?link.lastFrame:null)
        for(let i=0;i<packet.length;i+=12000)
          link.send((i+12000>=packet.length?'!':'+')+packet.slice(i,i+12000))
        link.lastFrame=frame.sequence
      }
    }
  }
  function accept(link){
    let seat
    const leave=()=>{
      if(members.get(seat)!==link)return
      members.delete(seat)
      emit('left '+seat)
    }
    link.on('error',leave)
    link.on('close',leave)
    link.on('data',data=>{
      if(members.get(seat)!==link||typeof data!=='string')return
      if(/^[0-6]$/.test(data))emit('key '+seat+' '+data)
      else if(/^ready [01]$/.test(data))emit('ready '+seat+' '+data.at(-1))
      else if(data.length<=487&&data.startsWith('social '))emit('social '+seat+' '+data.slice(7))
      else if(/^ping [0-9]{1,16}$/.test(data))link.send('pong '+data.slice(5))
    })
    link.on('open',()=>{
      const {name,version,clientId}=link.metadata||{}
      const reject=why=>{
        link.send('error '+why)
        setTimeout(()=>link.close(),1000)
      }
      if(version!==request.version)return reject('version')
      if(typeof name!=='string'||!name.trim()||name.length>14||/[\r\n]/.test(name))return reject('invalid')
      const id=typeof clientId==='string'&&/^[0-9a-f]{32}$/.test(clientId)?clientId:null
      const seats=[1,2,3].filter(i=>i<request.count)
      seat=(id&&seats.find(i=>owners.get(i)===id))||seats.find(i=>!members.has(i))
      if(!seat)return reject('full')
      const old=members.get(seat)
      if(old){
        members.delete(seat)
        emit('left '+seat)
        old.send('error replaced')
        setTimeout(()=>old.close(),250)
      }
      owners.set(seat,id)
      members.set(seat,link)
      link.send('seat '+seat)
      emit('add '+seat+' '+name.trim())
    })
  }
  function join(){
    let partial=''
    const link=upstream=peer.connect(address(request.code),{
      reliable:true,serialization:'raw',metadata:{name:request.name,version:request.version,clientId:request.clientId,trailDelta:true}
    })
    link.on('data',data=>{
      if(typeof data!=='string')return
      if(!joined){
        if(/^seat [123]$/.test(data))joined=true
        else if(!/^error (full|version|invalid)$/.test(data))return
        emit(data)
      }else if(/^(error (kicked|closed|replaced)|pong [0-9]{1,16})$/.test(data))emit(data)
      else if(data[0]==='!'||data[0]==='+'){
        partial+=data.slice(1)
        if(partial.length>2000000)return fail('invalid')
        if(data[0]==='!'){emit('!'+partial);partial=''}
      }
    })
    link.on('error',()=>fail('network'))
    link.on('close',()=>{if(!closed)socket.onclose({code:1006})})
  }
  async function start(){
    let Peer
    try{Peer=await loadPeer()}catch{return fail('library')}
    if(closed)return
    const host=request.action==='create'
    const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0')
    const id=host?address(code):'iz-guest-'+crypto.getRandomValues(new Uint32Array(4)).join('-')
    const instance=peer=new Peer(id,{secure:true,debug:0})
    instance.on('open',()=>{
      if(instance!==peer||closed||registered)return
      registered=true
      if(host)emit('code '+code)
      else join()
    })
    instance.on('connection',link=>{
      if(host&&!closed&&peer===instance)accept(link)
      else link.close()
    })
    instance.on('error',err=>{
      if(closed||instance!==peer)return
      if(host&&!registered&&err.type==='unavailable-id'&&retries++<4){
        peer=null
        instance.destroy()
        start()
      }else if(err.type==='peer-unavailable'&&!host)fail('missing')
      else if(!registered||instance.destroyed||!host&&!joined)fail('network')
    })
    instance.on('disconnected',()=>{
      if(closed||peer!==instance||!registered)return
      if(!instance.destroyed)instance.reconnect()
    })
    instance.on('close',()=>{if(!closed&&peer===instance)fail('network')})
  }
  queueMicrotask(()=>{if(!closed){socket.readyState=1;socket.onopen()}})
  return socket
}

;
'use strict'

// Room-only state. Network identities and transport details stay out of G.
const roomTools=(()=>{
  function clientId(){
    return [...crypto.getRandomValues(new Uint8Array(16))].map(n=>n.toString(16).padStart(2,'0')).join('')
  }
  function initial(){
    return {votes:{},lines:[],ping:{},revision:0}
  }
  function legal(game,map){
    return typeof game==='string'&&Object.hasOwn(games,game)&&minPlayers(game)<=count&&
      Number.isInteger(map)&&map>=0&&map<maps.length
  }
  function setup(room){
    if(!room?.host)return
    for(const p of G.p){
      if(p.remote){
        const style=peers[p.i]?.style
        if(style)[p.ship,p.trail]=style
      }else if(p.i&&Object.hasOwn(room.bots,p.i))p.bot=room.bots[p.i]
    }
    G.social=room.social
  }
  function forget(room,i){
    if(!room?.host)return
    delete room.social.ping[i]
    delete room.social.votes[i]
    for(const type of ['ping','say','vote'])delete room.limits[type+'-'+i]
    room.social.revision++
  }
  function receive(room,i,raw){
    if(!room.host||raw.length>480||i&&peers[i]?.room!==room)return false
    let item
    try{item=JSON.parse(raw)}catch{return false}
    if(!Array.isArray(item))return false
    const [type,a,b]=item
    const s=room.social,now=performance.now()
    const key=type+'-'+i
    if(type==='style'&&i&&[a,b].every(v=>Number.isInteger(v)&&v>=0&&v<=5)){
      if(peers[i].style)return false
      peers[i].style=[a,b]
      peers[i].ship=a
      peers[i].trail=b
      G.p[i].ship=a
      G.p[i].trail=b
      return true
    }
    if(type==='ping'&&i&&Number.isInteger(a)&&a>=0&&a<30000){
      if(now-(room.limits[key]??-Infinity)<1000)return false
      s.ping[i]=a
    }else if(mode==='run')return false
    else if(type==='say'&&typeof a==='string'){
      if(now-(room.limits[key]??-Infinity)<850)return false
      const line=clean(a)
      if(!line)return false
      s.lines.push([i,G.p[i].name,line])
      if(s.lines.length>12)s.lines.shift()
    }else if(type==='vote'&&legal(a,b)){
      if(now-(room.limits[key]??-Infinity)<300)return false
      // The first vote shares a proposal, following votes update the same card.
      if(!s.lines.some(line=>line[3]===a&&line[4]===b)){
        s.lines.push([i,G.p[i].name,'',a,b])
        if(s.lines.length>12)s.lines.shift()
      }
      s.votes[i]=[a,b]
    }else return false
    room.limits[key]=now
    s.revision++
    return true
  }
  function clean(message){
    return message.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,120)
  }
  function choice(votes){
    const options=Object.values(votes).filter(pair=>legal(...pair))
    if(!options.length)return
    // Vote on a whole pairing. Host vote breaks ties, then lowest seat.
    const rank=([game,map])=>options.filter(([a,b])=>a===game&&b===map).length
    return [...options].sort((a,b)=>rank(b)-rank(a))[0]
  }
  function button(label,handler){
    const el=document.createElement('button')
    el.type='button'
    el.textContent=label
    el.onclick=handler
    return el
  }
  function member(room,i,row,connected,refresh){
    if(!i)return
    const s=room.host?room.social:G.social
    if(connected){
      const ping=s?.ping?.[i]
      if(Number.isInteger(ping)){
        const label=document.createElement('small')
        label.className='roomPing'
        label.textContent=ping+' ms'
        label.title=room.internet?'Ev sahibine gidiş dönüş':'Oda sunucusuna gidiş dönüş'
        row.firstChild.append(label)
      }
    }else if(G.p[i].bot){
      row.firstChild.textContent=(i+1)+' · '+G.p[i].name+' · Bot'
    }
    if(!room.host)return
    if(connected){
      const kick=button('Çıkar',()=>{
        if(!peers[i]||peers[i]!==target)return
        if(kick.dataset.confirm!=='1'){
          kick.dataset.confirm='1'
          kick.textContent='Onayla'
          setTimeout(()=>{kick.dataset.confirm='0';kick.textContent='Çıkar'},3000)
          return
        }
        room.ws.send('kick '+i)
      })
      const target=peers[i]
      kick.className='kickSeat'
      kick.setAttribute('aria-label',target.name+' oyuncusunu çıkar')
      row.append(kick)
    }else{
      const toggle=button(G.p[i].bot?'Botu kaldır':'Bot ekle',()=>{
        if(peers[i]||mode==='run')return
        G.p[i].bot=room.bots[i]=!G.p[i].bot
        lobbyRoom.clearReady()
        hud=''
        render()
        refresh()
        broadcast()
      })
      toggle.className='botSeat'
      row.append(toggle)
    }
  }
  function invite(room){
    const url=new URL(location.href)
    if(!room.internet){
      const server=new URL(room.form.server)
      if(server.host!==url.host||url.protocol==='file:')return null
    }
    if(url.protocol==='file:')return null
    url.search=''
    url.hash='oda='+room.code+'&ag='+(room.internet?'internet':'yerel')
    return url.href
  }
  function mount(room,refresh){
    const link=invite(room)
    if(link){
      const copy=button('Davet linki',async()=>{
        try{
          await navigator.clipboard.writeText(link)
          copy.textContent='Kopyalandı'
        }catch{
          const field=document.createElement('input')
          field.readOnly=true
          field.value=link
          field.setAttribute('aria-label','Davet bağlantısı')
          copy.closest('.codeRow').after(field)
          field.select()
          copy.disabled=true
        }
      })
      copy.id='roomInvite'
      copy.dataset.link=link
      by('roomCopy').after(copy)
    }
    by('roomMain').insertAdjacentHTML('beforeend',
      '<div id="roomBallot"><div class="roomHeading">Mod ve harita<button id="jumpChat">Sohbet ↓</button></div>'+
      '<div class="roomChoices"><select id="voteMode" aria-label="Oyun modu"></select><select id="voteMap" aria-label="Harita"></select>'+
      '<button id="roomVote">Sohbette öner</button></div><div id="roomDecision"><div id="roomVotes"></div>'+
      '<button id="applyVote" '+(room.host?'':'hidden')+'>Sonucu uygula</button></div></div>')
    by('roomDesk').insertAdjacentHTML('beforeend',
      '<div id="roomExtras"><div id="roomChat" class="roomHeading"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v13H10l-6 4zM8 9h8M8 12h5"/></svg>Oda sohbeti <span id="roomChatCount"></span><button id="jumpRoom">Oda ↑</button></div>'+
      '<div id="roomLines" role="log" aria-label="Oda sohbeti"></div><div class="roomChoices"><input id="roomMessage" aria-label="Oda mesajı" maxlength="120" placeholder="Mesaj yaz…" autocomplete="off">'+
      '<button id="roomSend">Gönder</button></div></div>')
    click('jumpRoom',()=>by('roomPrompt').scrollIntoView({block:'center'}))
    click('jumpChat',()=>by('roomExtras').scrollIntoView({block:'center'}))
    maps.forEach((map,i)=>by('voteMap').add(new Option(map,i)))
    by('voteMap').value=O.map
    function send(item){
      if(mode==='run'||!room.synced&&!room.host||room.ws.readyState!==1)return false
      const raw=JSON.stringify(item)
      if(room.host){
        if(!receive(room,0,raw))return false
        refresh()
        broadcast()
      }else room.ws.send('social '+raw)
      return true
    }
    const sendButton=by('roomSend'),input=by('roomMessage')
    sendButton.onclick=()=>{
      const line=clean(input.value)
      if(!line||sendButton.disabled||!send(['say',line]))return
      input.value=''
      sendButton.disabled=true
      setTimeout(()=>{sendButton.disabled=false},1000)
      input.focus()
    }
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)sendButton.click()}
    const vote=by('roomVote')
    vote.onclick=()=>{
      if(!send(['vote',by('voteMode').value,+by('voteMap').value]))return
      vote.disabled=true
      setTimeout(()=>{vote.disabled=false},450)
    }
    if(room.host)click('applyVote',()=>{
      const win=choice(room.social.votes)
      if(!win||mode!=='menu'&&mode!=='end')return
      O.game=win[0]
      O.map=win[1]
      room.social.votes={}
      room.social.lines=room.social.lines.filter(line=>line.length===3)
      room.social.revision++
      reset()
      refresh()
      broadcast()
    })
  }
  function draw(room){
    if(!by('roomExtras'))return
    const select=by('voteMode'),stamp=count+' '+O.game+' '+O.map
    if(select.dataset.stamp!==stamp){
      select.dataset.stamp=stamp
      select.replaceChildren()
      for(const [id,game] of Object.entries(games))if(minPlayers(id)<=count)select.add(new Option(game[0],id))
      select.value=O.game
      by('voteMap').value=O.map
    }
    by('roomBallot').hidden=by('roomExtras').hidden=mode==='run'||!room.host&&!room.synced
    const s=room.host?room.social:G.social
    if(!s?.votes||!Array.isArray(s.lines))return
    const votes=by('roomVotes'),lines=by('roomLines')
    const ballot=JSON.stringify([s.votes,mode])
    if(votes.dataset.value!==ballot){
      votes.dataset.value=ballot
      votes.replaceChildren()
      const winner=choice(s.votes)
      const available=mode==='menu'||mode==='end'
      votes.textContent=winner?'Önde · '+games[winner[0]][0]+' / '+maps[winner[1]]:'Önerini paylaş, herkes sohbetten oy versin.'
      if(winner&&!available)votes.append(' · Maç bitince uygulanabilir.')
      by('applyVote').disabled=!winner||!available
      by('applyVote').hidden=!room.host||!winner
    }
    const chat=JSON.stringify([s.lines,s.votes])
    if(lines.dataset.value!==chat){
      const atBottom=lines.scrollHeight-lines.scrollTop-lines.clientHeight<30
      lines.dataset.value=chat
      lines.replaceChildren()
      if(!s.lines.length){
        const hint=document.createElement('div')
        hint.className='roomHint'
        hint.textContent='İlk mesajı yaz veya bir mod öner.'
        lines.append(hint)
      }
      for(const [i,name,line,game,map] of s.lines){
        const item=document.createElement('div'),who=document.createElement('strong')
        who.textContent=name
        who.style.color=G.p[i]?.color||'#7ffbe7'
        item.append(who)
        if(legal(game,map)){
          item.className='proposal'
          who.append(' önerdi')
          const card=document.createElement('div'),title=document.createElement('span')
          card.style.setProperty('--accent',games[game][3])
          card.innerHTML=gameIcon(game)
          const same=pair=>pair?.[0]===game&&pair[1]===map
          const total=Object.values(s.votes).filter(same).length
          const chosen=same(s.votes[room.seat||0])
          title.textContent=games[game][0]+' · '+maps[map]
          const count=document.createElement('small')
          count.textContent=total+' oy'
          title.append(count)
          const vote=button(chosen?'✓ Oyum':'Oy ver',()=>{
            by('voteMode').value=game
            by('voteMap').value=map
            by('roomVote').click()
          })
          vote.setAttribute('aria-pressed',String(chosen))
          vote.disabled=chosen
          card.append(title,vote)
          item.append(card)
        }else item.append(line)
        lines.append(item)
      }
      text('roomChatCount',s.lines.length||'')
      if(atBottom)lines.scrollTop=lines.scrollHeight
    }
  }
  return {initial,setup,forget,clientId,receive,member,mount,draw}
})()

;
'use strict'

const visual28=(()=>{
  // The illustration is deterministic and never consumes the game RNG.
  function landscape(){
    let seed=28
    const r=n=>(seed=seed*16807%2147483647)%n
    let stars='',skyline='',road=''
    for(let i=0;i<91;i++){
      const x=r(700),y=r(136)
      stars+='<circle cx="'+x+'" cy="'+y+'" r="'+(.3+r(8)/10)+'" opacity="'+(.3+r(7)/10)+'"/>'
    }
    for(let x=-4;x<710;){
      const w=7+r(19),h=8+r(24)+Math.round(Math.abs(x-391)/6*r(9)/10)
      skyline+='<path d="M'+x+' 158v-'+h+'h'+w+'v'+h+'" fill="#242251" stroke="#6c4c96" stroke-width=".6"/>'
      if(r(4)===0)skyline+='<path d="M'+(x+3)+' '+(158-h)+'v-13" stroke="#db85d2"/>'
      for(let n=0;n<4;n++)skyline+='<path d="M'+(x+2)+' '+(161-h+r(h-5))+'h'+(w/3)+'" stroke="#dbabff" opacity=".47"/>'
      x+=w+r(3)
    }
    for(let i=-20;i<=20;i++)road+='M'+(350+i*12)+' 156L'+(350+i*157)+' 450'
    for(let i=0;i<13;i++)road+='M0 '+(157+Math.floor(6*1.39**i))+'H700'
    return `<svg class="scene" viewBox="0 0 700 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="izNight" x2="0" y2="1">
          <stop stop-color="#111034"/><stop offset=".5" stop-color="#39286b"/><stop offset="1" stop-color="#e854a6"/>
        </linearGradient>
        <linearGradient id="izFloor" x2="0" y2="1">
          <stop stop-color="#503072"/><stop offset=".26" stop-color="#1b1946"/><stop offset="1" stop-color="#0b0d25"/>
        </linearGradient>
        <linearGradient id="izSolar" x2="0" y2="1">
          <stop stop-color="#ffe981"/><stop offset=".5" stop-color="#ff9065"/><stop offset="1" stop-color="#fc4589"/>
        </linearGradient>
        <radialGradient id="izGlow"><stop stop-color="#ff7650" stop-opacity=".95"/><stop offset="1" stop-color="#ff488a" stop-opacity="0"/></radialGradient>
        <filter id="izBlur" x="-40%" y="-100%" width="180%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>
        <clipPath id="izBands"><path d="M298 20h190v69H298zM298 91h190v9H298zM298 103h190v8H298zM298 115h190v7H298zM298 127h190v6H298zM298 139h190v4H298z"/></clipPath>
        <g id="izCraft">
          <path d="M48 0-36-26-28-5-45 0-28 5-36 26Z" fill="#080a21" stroke="currentColor" stroke-width="2"/>
          <path d="M48 0-36-26-4-5Z" fill="currentColor"/>
          <path d="M48 0-36 26-4 5Z" fill="currentColor" opacity=".7"/>
          <path d="M48 0-9-4-26 0-9 4Z" fill="white"/>
          <path d="M-33-21-26-8-14-9M-33 21-26 8-14 9" stroke="#fff" fill="none"/>
          <path d="M-29-4-72 0-29 4-22 0Z" fill="currentColor"/><path d="M-31-2-56 0-31 2Z" fill="#fff"/>
          <path d="M-35-17-47-17M-35 17-47 17" stroke="currentColor" stroke-width="3"/>
        </g>
        <g id="izFly" fill="none" stroke-linejoin="round">
          <path d="M118 156 228 179 46 218 347 261 455 224" stroke="#0af9ff"/>
          <path d="M465 156 529 171 376 194 604 237 750 185" stroke="#ff4791"/>
          <path d="M198 155 315 166 241 184 302 195" stroke="#ccff5b"/>
        </g>
      </defs>
      <path fill="url(#izNight)" d="M0 0h700v160H0z"/>
      <g fill="#fff">${stars}</g>
      <circle cx="391" cy="106" r="168" fill="url(#izGlow)"/>
      <circle cx="391" cy="106" r="75" fill="url(#izSolar)" clip-path="url(#izBands)"/>
      <path d="M0 135 87 73 154 114 211 94 335 150 402 137 456 146 563 82 607 104 646 78 700 110V159H0Z" fill="#4d337e" stroke="#a55fbc"/>
      ${skyline}
      <path fill="url(#izFloor)" d="M0 156h700v294H0z"/>
      <path d="${road}" stroke="#9c7aff" opacity=".33" stroke-width=".8" fill="none"/>
      <use href="#izFly" stroke-width="13" opacity=".76" filter="url(#izBlur)"/>
      <use href="#izFly" stroke-width="5"/>
      <use class="izPulse" href="#izFly" stroke-width="2" stroke-dasharray="52 170" style="filter:brightness(2.6)"/>
      <use href="#izCraft" transform="translate(313 197) rotate(10) scale(.52)" color="#ccff5b"/>
      <use href="#izCraft" transform="translate(557 228) rotate(-169) scale(.86)" color="#ff4b90"/>
      <use href="#izCraft" transform="translate(450 226) rotate(-19) scale(1.26)" color="#4ff6ff"/>
    </svg>`
  }
  function cover(game){
    const cyan='#34efff',pink='#ff4487',lime='#caff52',gold='#ffc647'
    const accent=games[game][3]
    const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
    const xy=(x,y,a=0,s=1)=>`translate(${x} ${y}) rotate(${a}) scale(${s})`
    const trail=(color,d,w=6)=>`<g stroke="${color}" fill="none" stroke-linejoin="round"><path d="${d}" stroke-width="${w*2.5}" opacity=".72" filter="url(#soft)"/><path d="${d}" stroke-width="${w}"/><path class="izPulse" d="${d}" stroke="white" stroke-width="2" stroke-dasharray="32 179" opacity=".84"/></g>`
    const ship=(color,x,y,a,s=1)=>`<use href="#dart" color="${color}" transform="${xy(x,y,a,s)}"/>`
    const shine=(x,y,s=1)=>`<path transform="${xy(x,y,0,s)}" d="M0-14 2-2 12 0 2 2 0 14-2 2-12 0-2-2Z" fill="#fff"/>`
    const path=(d,fill,edge='none')=>`<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="1.6" stroke-linejoin="round"/>`
    const ring=(x,y,rx,ry,color,detail='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="${color}" fill="none" ${detail}/>`
    const flare=(color,x,y,w,h)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${color}" opacity=".4" filter="url(#bloom)"/>`
    const base=(x,y,color,w=120)=>flare(color,x,y,w,16)+ring(x,y,w,22,color,'stroke-width="2"')+ring(x,y,w+20,28,color,'stroke-dasharray="4 7" opacity=".7"')
    const bits=(color,x,y,n)=>many(n,i=>{
      const a=i*2.4,d=46+(i*41)%190
      return `<path transform="${xy(x+Math.cos(a)*d,y+Math.sin(a)*d*.5,a*57.3)}" d="M0 0h${i%5+2}" stroke="${color}" stroke-width="${1+i%3}" opacity="${.32+i%7*.1}"/>`
    })
    const gradient=(id,...colors)=>`<linearGradient id="${id}" x2=".25" y2="1">${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`
    const defs=`<defs>
      ${gradient('metal','#fffac1','#ffe056','#ff9520','#b43328')}
      ${gradient('ice','#ecffff','#5bfff2','#1586ff','#4f28b9')}
      ${gradient('ruby','#fff1f6','#ff668b','#f91467','#891965')}
      <radialGradient id="deep" cx="50%" cy="35%" r="75%"><stop stop-color="${accent}" stop-opacity=".32"/><stop offset=".62" stop-color="#17163c"/><stop offset="1" stop-color="#090d22"/></radialGradient>
      <filter id="soft" x="-40%" y="-80%" width="180%" height="260%" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="6"/></filter>
      <filter id="bloom" x="-150%" y="-300%" width="400%" height="700%"><feGaussianBlur stdDeviation="21"/></filter>
      <pattern id="mesh" width="72" height="40" patternUnits="userSpaceOnUse"><path d="M0 20 36 0 72 20 36 40Z" stroke="#c4bfff" opacity=".14" fill="none"/><path d="M32 0h8M36 0v3" stroke="#fff" opacity=".44"/></pattern>
      <g id="dart" stroke-linejoin="round">
        ${path('M34 0 -24 -20 -14 0 -24 20Z','currentColor','#fff')}
        ${path('M34 0 -14 0 -24 20Z','#08114890')}
        ${path('M18 0 -12 -6 -6 0 -12 6Z','#fff')}
        ${path('M-18 0 -44 -4 -32 0 -44 4Z','currentColor')}
      </g>
      <g id="box" stroke="#ac9bff" stroke-width="1.5" stroke-linejoin="round">
        <path d="M-32 0v28l32 18 32-18V0" fill="#191638"/><path d="M-32 0v28L0 46V18" fill="#443b84"/>
        <path d="M-32 0 0-18 32 0 0 18Z" fill="#5e5295"/><path d="M-32 8 0 26 32 8" fill="none" stroke="#d5d3ff"/>
      </g>
    </defs>`
    const stars=many(80,i=>`<circle cx="${(i*163)%700}" cy="${(i*i*19+37*i)%280}" r="${.4+i%4*.32}" fill="#fff" opacity="${.16+i%7*.08}"/>`)
    const grid='<rect width="700" height="450" fill="url(#mesh)"/>'
    let art=''
    switch(game){
      case 'classic':
        art=grid+[[120,165],[370,34],[552,88],[500,196]].map(([x,y])=>`<use href="#box" x="${x}" y="${y}"/>`).join('')+
          trail(lime,'M-20 36 156 134 264 74 412 156 312 212',8)+
          trail(pink,'M740 205 570 111 390 211 512 279 724 161',7)+
          trail(cyan,'M-45 298 169 179 296 250 481 147 402 103 620 -18',8)+
          ship(lime,312,212,151)+ship(pink,390,211,151)+ship(cyan,481,147,-29,1.2)
        break
      case 'king':
        art=bits(gold,350,150,64)+base(350,246,gold)+flare(gold,350,156,92,74)+
          trail(pink,'M-50 84 170 205 241 166')+trail(cyan,'M770 250 548 126 462 174')+
          ship(pink,228,173,-29,.85)+ship(cyan,476,166,151,.9)+
          `<g transform="translate(350 152) rotate(-8)">
            ${path('M-91-47 -40-7 0-77 40-7 91-47 69 42 -69 42Z','url(#metal)','#fff6a2')}
            ${path('M-91-47 -69 42 -32 25 -40-7Z M91-47 40-7 32 25 69 42Z','#ab4f1c')}
            ${path('M0-77 -40-7 0 32 40-7Z','#ffcb3d','#ffefa1')}
            ${path('M0-77 0 32 40-7Z','#ffe47b')}
            ${path('M0-31 -15-6 0 15 15-6Z','url(#ruby)','#fff')}
            ${path('M-72 34H72V58H-72Z','url(#metal)','#fff6b2')}
            ${[-91,0,91].map(x=>`<circle cx="${x}" cy="${x?-47:-77}" r="8" fill="#fff195"/>`).join('')}
          </g>`+shine(340,74,1.3)+shine(427,192)+shine(266,120,.9)
        break
      case 'territory':{
        const rows=['....vvv....','..vvvvvvv..','.vvvvaaaav.','vvvvvaaaaaa','vvvvvvaaaaa','.vvvvvaaaa.','..vvvvaaa..','....vaa....']
        art=grid+`<g transform="matrix(1 .45 -1 .45 293 5)">`+
          rows.map((row,y)=>[...row].map((k,x)=>k==='.'?'':`<rect x="${x*36}" y="${y*36}" width="34" height="34" rx="2" fill="${k==='v'?'#8b46fc':'#17bbbd'}" fill-opacity="${.48+((x+y)%4)*.1}" stroke="${k==='v'?'#daaaff':'#6affee'}"/>`).join('')).join('')+
          `</g>`+trail('#b783ff','M-40 128 126 203 292 128 400 177 327 210')+ship('#b783ff',327,210,156)+
          trail(cyan,'M730 202 545 119 437 167 329 119 400 87')+ship(cyan,400,87,-24)+shine(292,128)
        break
      }
      case 'teams':
        art=flare('#006bff',171,152,132,108)+flare('#ff245a',544,152,132,108)+
          many(8,i=>`<path d="M0 ${i*31+65}l289 -51M700 ${i*31+29}l-289 51" stroke="#fff" opacity=".13"/>`)+
          trail(cyan,'M-50 218 110 128 257 128')+trail('#559fff','M-10 251 157 205 207 205')+
          trail(pink,'M730 90 591 168 454 168')+trail('#ff7857','M720 280 580 219 495 219')+
          ship(cyan,250,128,0,1.32)+ship('#559fff',205,205,0,.95)+ship(pink,457,168,180,1.32)+ship('#ff7857',494,219,180,.95)+
          path('M389 40 304 166H347L315 270 401 135H359Z','#fff9ae','#fff')+shine(359,135,1.7)
        break
      case 'lives':{
        const heart='M0 57 -54 3C-91-42-35-83 0-40 35-83 91-42 54 3Z'
        art=grid+flare(pink,350,147,159,85)+
          trail(pink,'M-10 174H76L102 114 131 212 148 174H558L581 118 608 205 627 174H718')+
          [-1,1,0].map(i=>`<g transform="${xy(350+i*146,145+Math.abs(i)*15,i*15,i?.74:1.25)}">
            ${path(heart,'url(#ruby)','#ffd9f5')}${path('M0-40 0 57 -54 3Z','#bf1859')}${path('M54 3 0 57 29-12Z','#ff83b1')}
            <path d="M-49 -22Q-40 -46 -20 -34" stroke="white" stroke-linecap="round" stroke-width="6" fill="none"/></g>`).join('')+
          shine(392,78)+shine(175,148)+shine(489,193)+trail(cyan,'M94 300 205 239 284 282 375 232')+ship(cyan,375,232,-29,.86)
        break
      }
    }
  
    if(game==='crystals'){
      const gem=(x,y,a,s,color)=>`<g transform="${xy(x,y,a,s)}">
        ${path('M0-83 44-31 36 46 0 85 -36 46 -44-31Z',color,'#fff')}
        ${path('M0-83 -17-25 -44-31Z M0 85 15 26 36 46Z','#fff9')}
        ${path('M0-83 44-31 15-21Z M-36 46 0 85 -11 19 -44-31Z','#1e108e88')}
        ${path('M-17-25 15-21 15 26 -11 19Z','#efffff77','#fff9')}
        ${path('M15-21 44-31 36 46 15 26Z','#280d8133','#fff7')}
        ${shine(-17,-25,.96)}
      </g>`
      art=bits(cyan,350,150,56)+base(350,246,cyan)+flare(cyan,350,154,98,73)+
        gem(245,159,-30,.61,'url(#ruby)')+gem(451,166,25,.67,'url(#metal)')+gem(351,139,9,1.09,'url(#ice)')+
        gem(148,96,-35,.27,'url(#ice)')+gem(558,119,43,.3,'url(#ice)')+shine(365,50,1.45)+
        trail(lime,'M-30 114 104 187 52 216 172 282 266 230')+ship(lime,266,230,-29,.85)+
        trail(pink,'M745 228 607 151 501 210')+ship(pink,501,210,151,.95)
    }
    if(game==='zone'){
      art=grid+flare('#ff5617',350,186,161,81)+
        `<g transform="translate(350 177) scale(1 .46)">
          ${many(5,i=>ring(0,0,80+i*33,80+i*33,'#ffac59',`stroke-width="${i===2?8:2}" opacity=".8"`))}
          ${ring(0,0,185,185,'#fff5bb','stroke-width="10" stroke-dasharray="4 18"')}
          ${ring(0,0,150,150,'#ff7510','stroke-width="68" opacity=".24"')}
          ${many(4,i=>`<path d="M-235 0H-132" transform="rotate(${90*i})" stroke="#ffedc2" stroke-width="6"/>`)}
        </g>`+
        many(13,i=>`<path d="M${205+i*24} ${180-55*Math.sin(Math.PI*i/12)}v-${34+(i*43)%68}" stroke="#ffe599" opacity=".48" stroke-width="2"/>`)+
        trail(lime,'M-30 218 137 125 241 183 317 142 377 176')+ship(lime,377,176,29,1.16)+
        trail(pink,'M754 146 553 256 488 220')+ship(pink,488,220,-151,.8)+shine(202,177)
    }
    if(game==='knockout'){
      const shard=many(48,i=>{
        const d=45+i*31%135
        return `<path transform="${xy(350,155,i*137.5)}" d="M${d} 0l${9+i%7*5} -6 -8 10Z" fill="${[gold,pink,'#fff','#fe4f30'][i%4]}"/>`
      })
      art=grid+flare('#f31567',349,157,106,109)+bits(gold,351,152,96)+shard+
        path('M350 61 366 129 439 91 382 151 448 174 380 177 382 233 348 190 289 244 319 175 233 158 310 139 283 81 338 126Z','#ff7412','#ffce4b')+
        path('M351 95 362 146 413 129 368 163 390 193 348 175 310 207 328 164 264 156 343 151Z','#fff7cd')+
        trail(cyan,'M-30 197 129 109 247 174')+ship(cyan,247,174,29,1.18)+
        trail(pink,'M741 238 600 160 525 202 437 153')+ship(pink,437,153,-151,1.1)+shine(350,155,2)
    }
    if(game==='tournament'){
      art=base(350,245,gold)+flare(gold,350,142,88,80)+bits(gold,350,147,49)+
        [[0,cyan,lime],[700,pink,'#ba8cff']].map(([x,c,d])=>`<g transform="translate(${x} 0) scale(${x?-1:1} 1)">
          ${trail(c,'M-20 92H188V155H284',4)}${trail(d,'M-20 220H188V155',4)}
          ${ship(c,131,92,0,.72)}${ship(d,131,220,0,.72)}
          ${path('M178 155 188 145 198 155 188 165Z','#fff')}
        </g>`).join('')+
        `<g transform="translate(350 145)">
          <path d="M-52-42H-92Q-90 18-22 21M52-42H92Q90 18 22 21" stroke="#fbba42" stroke-width="11" fill="none"/>
          ${path('M-58-56H58Q56 24 9 31V64L38 75H-38L-9 64V31Q-56 24-58-56Z','url(#metal)','#ffed96')}
          ${path('M-51-50H-31L-20 11Q-40 4-51-50Z','#fff8bd')}
          ${path('M0-39 6-25 22-24 10-13 14 3 0-5 -14 3 -10-13 -22-24 -6-25Z','#bc5e11','#fff49b')}
          ${path('M-68-64H68V-51H-68Z M-43 73H43V90H-43Z','url(#metal)','#fff29c')}
          ${shine(56,-60,1.4)}${shine(-39,77)}
        </g>`
    }
    if(game==='race'){
      const marker=(x,y,n)=>`<g transform="translate(${x} ${y})"><path d="M0 12V45" stroke="#fff" stroke-width="2"/>
        <circle r="19" fill="#151633" stroke="#9dffd1" stroke-width="4"/><text text-anchor="middle" y="8" fill="white" font-size="23" font-weight="900">${n}</text></g>`
      return landscape().replace('</svg>',marker(229,127,1)+
        `<g transform="translate(514 146) rotate(7)"><path d="M0 42V-34" stroke="#fff" stroke-width="4"/>
         <path d="M0-34h60v36H0Z" fill="#fff"/>
         <path d="M0-34h12v12H0zM24-34h12v12H24zM48-34h12v12H48zM12-22h12v12H12zM36-22h12v12H36zM0-10h12V2H0zM24-10h12V2H24zM48-10h12V2H48z" fill="#151333"/></g></svg>`)
    }
    return `<svg class="scene" viewBox="0 0 700 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs}<rect width="700" height="450" fill="#100e29"/><rect width="700" height="450" fill="url(#deep)"/>${stars}${art}</svg>`
  }
  function menu(){
    const poster=by('poster')
    if(!poster.classList.contains('izPoster')){
      poster.classList.add('izPoster')
      const title=document.querySelector('main>header h1')
      if(title.firstChild?.nodeType===Node.TEXT_NODE){
        const wordmark=document.createElement('span')
        wordmark.className='izWordmark'
        wordmark.textContent=title.firstChild.textContent.trim()
        title.firstChild.replaceWith(wordmark)
      }
      const strip=document.createElement('div')
      strip.id='izPages'
      strip.setAttribute('aria-hidden','true')
      for(const game of Object.keys(games)){
        const item=document.createElement('i')
        item.dataset.mode=game
        strip.append(item)
      }
      by('caption').append(strip)
    }
    // Rebuild the scene only on a mode change, not on lobby refreshes.
    if(poster.dataset.game!==O.game){
      poster.querySelector('.scene').outerHTML=cover(O.game)
      poster.dataset.game=O.game
    }
    for(const item of by('izPages').children)item.classList.toggle('on',item.dataset.mode===O.game)
    by('modeTitle').classList.toggle('long',games[O.game][0].length>10)
  }

  const hulls=[
    'M11 0-9-8-5 0-9 8Z',
    'M11 0-3-4-9-10-8-2-4 0-8 2-9 10-3 4Z',
    'M10 0 1-5-5-5-10-8-8-1-5 0-8 1-10 8-5 5 1 5Z',
    'M11 0-7-9-4-3-10 0-4 3-7 9Z',
    'M12 0 2-4-9-9-5-3-10 0-5 3-9 9 2 4Z',
    'M12 0 4-3 0-9-8-9-3-3-9 0-3 3-8 9 0 9 4 3Z'
  ].map(path=>new Path2D(path))
  const facets=['M11 0-5 0-9 8Z','M11 0-4 0-8 2-9 10-3 4Z','M10 0-5 0-8 1-10 8-5 5 1 5Z','M11 0-10 0-4 3-7 9Z','M12 0-10 0-5 3-9 9 2 4Z','M12 0-9 0-3 3-8 9 0 9 4 3Z'].map(path=>new Path2D(path))
  const cockpit=new Path2D('M6 0-2-2-4 0-2 2Z')
  const engine=new Path2D('M-6-2-15 0-6 2Z')
  function style(p,kind){
    const id=typeof career29==='undefined'?p[kind]:career29.style(p,kind)
    return id>=1&&id<=5&&Number.isInteger(id)?id:0
  }
  function ship(c,p,t,id=style(p,'ship')){
    c.save()
    c.fillStyle=p.color
    if(!O.lite){
      c.fill(engine)
      c.shadowBlur=0
    }
    c.fill(hulls[id])
    c.fillStyle='#090b286b'
    c.fill(facets[id])
    c.fillStyle='#fff'
    if(id===2){
      c.beginPath()
      c.arc(0,0,3,0,Math.PI*2)
      c.fill()
    }else c.fill(cockpit)
    if(id===4||id===5){
      c.fillStyle=id===4?'#fff7bb':'#ff96ec'
      for(const y of [-1,1]){
        c.beginPath()
        c.moveTo(-6,6*y);c.lineTo(-14,7*y);c.lineTo(-5,8*y);c.fill()
      }
    }
    if(!O.lite&&O.fx&&style(p,'trail')===1){
      for(let i=0;i<4;i++){
        const a=(t/340+i*.25)%1
        c.fillStyle=i%2?'white':p.color
        c.fillRect(-9-a*17,(i%2?1:-1)*(i+a*2),2-a,2-a)
      }
    }
    c.restore()
  }
  function trail(c,p,path,id=style(p,'trail')){
    if(O.lite)return
    if(!id)return
    c.save()
    c.lineWidth=id===2?2.5:1.8
    c.strokeStyle=id===2?'#090e26':'#fff'
    c.globalAlpha*=id===1?.87:.61
    if(id===1)c.setLineDash([1,7])
    if(id===4){c.setLineDash([4,6]);c.lineWidth=2.4;c.lineCap='butt'}
    if(id===5){c.setLineDash([.5,9.5]);c.lineWidth=4;c.strokeStyle='#fff894'}
    c.stroke(path)
    c.restore()
  }
  function preview(canvas,color,skin){
    const ctx=canvas.getContext('2d'),p={color,...skin}
    const path=new Path2D('M-20 27H116L177 65H313L367 32H465')
    ctx.save()
    ctx.strokeStyle=color;ctx.lineWidth=6;ctx.lineCap='round';ctx.lineJoin='round'
    ctx.shadowColor=color;ctx.shadowBlur=14
    ctx.stroke(path)
    ctx.shadowBlur=0
    trail(ctx,p,path,skin.trail)
    ctx.translate(465,32);ctx.scale(3,3)
    ship(ctx,p,0,skin.ship)
    ctx.restore()
  }
  // Elimination locations and the game clock already travel with snapshots.
  function bursts(c,state,mode){
    if(!O.fx||O.lite||!state.deaths?.length||mode==='menu')return
    for(let i=state.deaths.length-1;i>=0&&i>=state.deaths.length-8;i--){
      const event=state.deaths[i],age=(state.t-event.t)/480
      if(age>=1)break
      if(age<0||!Number.isFinite(event.x+event.y))continue
      const f=Math.max(mode==='run'?0:.32,age),d=1-(1-f)**3
      c.save()
      c.translate(event.x*10+5,event.y*10+5)
      c.strokeStyle=state.p[event.victim]?.color||'#fff'
      c.globalAlpha=(1-f)*.9
      c.lineWidth=3*(1-f)+.5
      c.beginPath();c.arc(0,0,5+31*d,0,Math.PI*2);c.stroke()
      c.beginPath()
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5+.22,x=Math.cos(a),y=Math.sin(a),r=6+d*(j%2?32:44)
        c.moveTo(x*r,y*r);c.lineTo(x*(r+7),y*(r+7))
      }
      c.stroke()
      c.restore()
    }
  }
  function panel(state,mode){
    let card=by('izMvp')
    if(mode!=='end'||!state.champions?.length||!state.totals){
      card?.remove()
      return
    }
    if(!card){
      card=document.createElement('div')
      card.id='izMvp'
      card.innerHTML='<span>MVP</span><strong></strong><small></small>'
      by('hint').after(card)
    }
    // Only champions qualify. Share the award if both teammates are tied.
    const leaders=state.champions.slice().sort((i,j)=>state.totals[j].kills-state.totals[i].kills||state.totals[j].time-state.totals[i].time)
    const best=state.totals[leaders[0]]
    const tied=leaders.filter(i=>state.totals[i].kills===best.kills&&state.totals[i].time===best.time)
    card.style.setProperty('--izWinner',tied.length===1?state.p[tied[0]].color:'#fff')
    card.children[1].textContent=tied.map(i=>state.p[i].name).join(' + ')
    card.children[2].textContent=best.kills+' eleme · '+(best.time/1000).toFixed(1).replace('.',',')+' sn hayatta'
  }
  return {menu,ship,trail,bursts,panel,preview}
})()

;
'use strict'

// Stored separately from the legacy high score table. A remote player owns
// profile 0 on their own device, regardless of their seat on the host.
const career29=(()=>{
  const cosmetics={
    ship:[['Ok',1],['Kanat',2],['Yörünge',4],['Delta',7],['Şahin',1],['Pulsar',5]],
    trail:[['Klasik',1],['Kıvılcım',2],['İkiz',3],['Foton',6],['Şerit',1],['Yıldız',5]]
  }
  const missions=[
    ['rounds',3,20,'3 tur oyna'],['roundWins',1,25,'Bir tur kazan'],
    ['kills',2,30,'2 rakip ele'],['seconds',60,20,'60 saniye hayatta kal'],
    ['matches',1,25,'Bir maç tamamla'],['modes',2,30,'2 farklı mod oyna']
  ]
  const badges=[
    ['rounds',1,15,'İlk iz','Bir tur tamamla'],
    ['wins',1,30,'Podyum','Bir maç kazan'],
    ['kills',10,40,'Avcı','10 rakip ele'],
    ['modes',5,40,'Kâşif','5 farklı modda oyna'],
    ['pickups',15,40,'Koleksiyoncu','15 güç topla'],
    ['jumps',5,50,'Akrobat','5 kez iz atla'],
    ['best',3,75,'Seri','Üst üste 3 maç kazan'],
    ['wins',25,120,'Efsane','25 maç kazan']
  ]
  const counts=['rounds','roundWins','wins','matches','kills','ms','jumps','pickups','streak','best','xp']
  const int=n=>Number.isSafeInteger(n)&&n>=0?n:0
  const level=s=>1+Math.floor(s.xp/100)
  const price=(kind,id)=>cosmetics[kind][id]?.[1]??Infinity
  const today=(now=new Date())=>Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000
  const daily=day=>[missions[day%2],missions[2+(day>>1)%2],missions[4+(day>>2)%2]]
  const value=(s,k)=>k==='modes'?s.modes.length:k==='seconds'?Math.floor(s.ms/1000):s[k]
  const done=(s,[k,n])=>value(s,k)>=n
  const normalize=source=>{
    const s={modes:Array.isArray(source?.modes)?[...new Set(source.modes.filter(id=>Object.hasOwn(games,id)))]:[]}
    for(const k of counts)s[k]=int(source?.[k])
    return s
  }
  function parse(source,day){
    const s=normalize(source)
    s.day=day
    s.daily=normalize(source?.day===day?source.daily:null)
    for(const k of ['ship','trail']){
      const id=int(source?.[k])
      s[k]=level(s)>=price(k,id)?id:0
    }
    return s
  }
  function earn(s,summary){
    const {p,game,won,champion,ended}=summary
    const tasks=daily(s.day)
    const pending=tasks.filter(task=>!done(s.daily,task))
    const locked=badges.filter(task=>!done(s,task))
    const initial=level(s)
    const active=!p.waiting
    // A tournament contestant can sit out the final and still finish the match.
    for(const group of [s,s.daily]){
      if(active){
        group.rounds++
        if(won)group.roundWins++
        group.ms+=int(p.time)
        for(const k of ['kills','pickups','jumps'])group[k]+=int(p[k])
        if(!group.modes.includes(game))group.modes.push(game)
      }
      if(ended){
        group.matches++
        if(champion){group.wins++;group.streak++}
        else group.streak=0
        group.best=Math.max(group.best,group.streak)
      }
    }
    const rewards=[...pending.filter(task=>done(s.daily,task)),...locked.filter(task=>done(s,task))]
    const xp=(active?5+Math.floor(int(p.time)/5000)+(won?20:0):0)+
      (champion?50:0)+rewards.reduce((n,task)=>n+task[2],0)
    s.xp+=xp
    return {xp,rewards,leveled:level(s)>initial}
  }

  const session=new Map()
  const identity=()=>typeof arenaOnline!=='undefined'?arenaOnline.userId:null
  const keyFor=i=>'iz.career.v1.'+(!i&&identity()!=null?'account.'+identity():'local.'+i)
  function load(i){
    const k=keyFor(i)
    const value=session.get(k)??read(k,null)
    return parse(value,today())
  }
  function store(i,s){
    const k=keyFor(i)
    try{localStorage.setItem(k,JSON.stringify(s));session.delete(k)}
    catch{session.set(k,s)}
  }
  const equipped=()=>{
    const {ship,trail}=load(0)
    return {ship,trail}
  }
  let mine={ship:0,trail:0},lastSeat,lastSerial,account,lastMode,seenRun=false,settled=false
  const latest=new Map()
  const local=p=>!p.bot&&!p.remote&&!peers[p.i]
  function style(p,k){
    if(guest&&p.i===guest)return mine[k]
    const id=int(p[k])
    return id<cosmetics[k].length?id:0
  }
  function dress(){
    const owner=load(0)
    mine={ship:owner.ship,trail:owner.trail}
    text('career','Kariyer · '+level(owner))
    if(guest)return
    for(const p of G.p){
      const source=local(p)?(p.i?load(p.i):owner):peers[p.i]
      if(!source)continue
      for(const k of ['ship','trail'])if(source[k]!=null)p[k]=source[k]
    }
  }
  function resetContext(){
    lastSerial=G.serial
    lastSeat=guest
    account=identity()
    settled=seenRun=false
    dress()
  }
  function award(){
    if(!G?.serial||!['round','end'].includes(mode)||!Array.isArray(G.winners))return
    if(G.serial!==lastSerial||guest!==lastSeat)resetContext()
    if(settled||guest&&!seenRun||account!==identity())return
    settled=true
    for(const p of G.p){
      if(guest?p.i!==guest||p.bot:!local(p))continue
      if(p.waiting&&mode!=='end')continue
      const i=guest?0:p.i
      const s=load(i)
      const result=earn(s,{p,game:O.game,ended:mode==='end',won:G.winners.includes(p.i),
        champion:mode==='end'&&G.champions?.includes(p.i)})
      store(i,s)
      latest.set(keyFor(i),result)
      if(!i)text('career','Kariyer · '+level(s)+(result.xp?'  +'+result.xp+' XP':''))
    }
  }
  function sync(){
    if(G.serial!==lastSerial||guest!==lastSeat)resetContext()
    else if((mode==='menu'||lastMode==='menu')&&identity()!==account)resetContext()
    else if(lastMode!==mode&&mode==='run')dress()
    if(mode==='run')seenRun=true
    if(guest&&(mode==='round'||mode==='end'))award()
    lastMode=mode
  }

  const symbols={
    ship:[
      '<path d="M47 16L8 2l9 14-9 14z"/>',
      '<path d="M48 16L5 1l8 12 13 3-13 3-8 12z"/>',
      '<path d="M42 11L5 1l10 9zm0 10L5 31l10-9z"/><circle cx="27" cy="16" r="8"/>',
      '<path fill-rule="evenodd" d="M48 16L6 0v32zM33 16L12 9v14z"/>',
      '<path d="M48 16 29 9 7 0 15 11 5 16 15 21 7 32 29 23Z"/>',
      '<path d="M48 16 32 11 25 0 9 0 18 11 6 16 18 21 9 32 25 32 32 21Z"/>'
    ],
    trail:[
      '<path d="M3 14h42v5H3z"/>',
      '<path d="M18 14h28v5H18zm-9-4h6v4H9zM2 19h5v5H2z"/>',
      '<path d="M2 10h44v4H2zm0 9h44v4H2z"/>',
      '<path d="M2 15h40v2H2z"/><circle cx="13" cy="16" r="4"/><circle cx="36" cy="16" r="7"/>',
      '<path d="M2 16H48" stroke="currentColor" stroke-width="5" stroke-dasharray="8 5"/>',
      '<path d="M2 16H48" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="16" r="4"/><circle cx="25" cy="16" r="4"/><circle cx="41" cy="16" r="4"/>'
    ]
  }
  function tasks(list,s){
    return list.map(task=>{
      const [k,n,xp,title,detail]=task
      const completed=done(s,task),achieved=Math.min(n,value(s,k))
      return '<div class="crTask '+(completed?'isDone':'')+'"><div><strong>'+title+'</strong>'+
        (detail?'<span>'+detail+'</span>':'')+'</div><em>'+(completed?'✓ ':achieved+'/'+n+' · ')+'+'+xp+' XP</em>'+
        '<progress value="'+achieved+'" max="'+n+'" aria-label="'+title+'"></progress></div>'
    }).join('')
  }
  function wardrobe(kind,s){
    return '<div class="crGrid">'+cosmetics[kind].map(([title,min],id)=>{
      const selected=s[kind]===id,locked=level(s)<min
      return '<button type="button" data-kind="'+kind+'" data-id="'+id+'" aria-pressed="'+selected+'" '+(locked?'disabled':'')+
        '><svg viewBox="0 0 50 32" aria-hidden="true" fill="currentColor">'+symbols[kind][id]+'</svg><strong>'+title+'</strong>'+
        '<span>'+(locked?'Seviye '+min:selected?'✓ Seçili':'Kullan')+'</span></button>'
    }).join('')+'</div>'
  }
  function open(initial=0){
    sync()
    show('Kariyer','<div id="careerView"><div class="crHead"><div><small id="crOwner"></small>'+
      '<h4 id="crLevel"></h4></div><select aria-label="Yerel profil" id="crProfile"></select></div>'+
      '<progress max="100" id="crBar" aria-label="Seviye ilerlemesi"></progress><p id="crResult" role="status"></p>'+
      '<nav aria-label="Kariyer bölümleri" id="crTabs"></nav><div id="crContent"></div><p id="crNote"></p></div>')
    const names=['Görevler','Başarımlar','Görünüm','İstatistik']
    let tab=initial
    const select=by('crProfile')
    for(const p of G.p){
      if(guest?p.i!==guest:!local(p))continue
      select.add(new Option(p.name,guest?0:p.i))
    }
    if(!select.options.length)select.add(new Option(profiles[0].name,0))
    select.hidden=select.options.length<2
    const tabs=by('crTabs'),content=by('crContent')
    names.forEach((title,id)=>{
      const button=document.createElement('button')
      button.textContent=title
      button.onclick=()=>{tab=id;refresh()}
      tabs.append(button)
    })
    function refresh(){
      const i=Number(select.value),s=load(i),last=latest.get(keyFor(i))
      text('crOwner',select.selectedOptions[0].textContent+' · '+s.xp+' XP')
      text('crLevel','Seviye '+level(s))
      by('crBar').value=s.xp%100
      const badgesWon=last?.rewards.filter(r=>r[4]).map(r=>r[3])||[]
      text('crResult',(last?.xp?'Son tur +'+last.xp+' XP'+(last.leveled?' · Seviye atladın':'')+' · ':'')+
        'Sonraki seviyeye '+(100-s.xp%100)+' XP'+(badgesWon.length?' · Yeni rozetler · '+badgesWon.join(', '):''))
      ;[...tabs.children].forEach((el,id)=>el.setAttribute('aria-pressed',String(tab===id)))
      text('crNote',session.has(keyFor(i))?'Kalıcı kayıt yapılamadı. İlerlemen bu sekmede tutuluyor.':
        'İlerlemen bu tarayıcıda '+(!i&&identity()!=null?'hesabına':'yerel oyuncu yuvasına')+' kaydedilir.')
      if(tab===0){
        content.innerHTML='<h4>Günlük görevler</h4>'+tasks(daily(s.day),s.daily)+
          '<p>Görevler yerel saatle gece yarısında yenilenir. Ödüller tur sonunda otomatik eklenir.</p>'
      }else if(tab===1){
        content.innerHTML='<h4>Kazanılan rozetler · '+badges.filter(task=>done(s,task)).length+' / '+badges.length+
          '</h4>'+tasks(badges,s)
      }else if(tab===2){
        content.innerHTML='<canvas id="skinPreview" width="530" height="94" aria-label="Seçili araç ve iz"></canvas><h4>Araç</h4>'+wardrobe('ship',s)+'<h4>İz</h4>'+wardrobe('trail',s)+
          '<p>Seçimler sadece görünümü değiştirir. Hız ve çarpışma kuralları aynı kalır.'+
          (guest?' Odaya girdikten sonra yaptığın değişiklikleri diğer oyuncular bir sonraki katılımında görür.':'')+'</p>'
        visual28.preview(by('skinPreview'),G.p[guest||i].color,s)
      }else{
        const stats=[['Maç',s.matches],['Galibiyet',s.wins],['Kazanma oranı',s.matches?'%'+Math.round(100*s.wins/s.matches):'—'],
          ['Tur',s.rounds],['Kazanılan tur',s.roundWins],['En iyi seri',s.best],['Eleme',s.kills],
          ['Toplanan güç',s.pickups],['Atlayış',s.jumps],['Oynanan mod',s.modes.length],
          ['Hayatta kalma',Math.floor(s.ms/60000)+' dk '+Math.floor(s.ms%60000/1000)+' sn']]
        content.innerHTML='<h4>Kariyer özeti</h4><div class="crStats">'+stats.map(([title,value])=>
          '<div><span>'+title+'</span><strong>'+value+'</strong></div>').join('')+'</div>'+
          '<p>Tur bitirince 5 XP, her 5 saniye için 1 XP, tur galibiyetine 20 XP ve maç galibiyetine 50 XP kazanırsın. '+
          'Görevler ve rozetler dahil her 100 XP bir seviye kazandırır. Yerel liderlik puanı ayrı hesaplanır.</p>'
      }
    }
    content.onclick=e=>{
      const button=e.target.closest('button[data-kind]')
      if(!button||button.disabled)return
      const k=button.dataset.kind,id=Number(button.dataset.id),i=Number(select.value),s=load(i)
      if(!Object.hasOwn(cosmetics,k)||price(k,id)>level(s))return
      s[k]=id
      store(i,s)
      dress()
      cache=''
      refresh()
      content.querySelector('[data-kind="'+k+'"][data-id="'+id+'"]')?.focus({preventScroll:true})
    }
    select.onchange=refresh
    refresh()
  }
  function init(){click('career',()=>open());click('skinPicker',()=>open(2))}
  return {init,sync,award,style,equipped}
})()

;
﻿'use strict'

// Arena accounts belong to one server. Credentials never enter game snapshots.
const arenaOnline=(()=>{
  let socket,endpoint='',me=null,queued=false,duel=null,notice='',tab='match'
  const visible=()=>dialog.open&&by('arenaPanel')
  function tell(op,data={}){
    if(socket?.readyState===1)socket.send(JSON.stringify({op,...data}))
  }
  function url(value){
    const u=new URL(value)
    if(!['https:','wss:','http:','ws:'].includes(u.protocol)||u.username||u.password)throw Error()
    const secure=['https:','wss:'].includes(u.protocol)
    if(!secure&&(!['localhost','127.0.0.1','[::1]'].includes(u.hostname)||location.protocol==='https:'))throw Error()
    return (secure?'wss://':'ws://')+u.host+'/arena'
  }
  function leaveBoard(){
    if(!duel)return
    const saved=duel
    duel=null
    guest=channel=null
    guestMotion.clear()
    O=saved.options
    by('count').value=saved.count
    for(const id of ['profile','maps','modes','loadout','reset','career'])by(id).disabled=false
    text('online','Online')
    by('arenaBack').hidden=true
    hud=cache=''
    reset()
  }
  function leaveAccount(){
    if(socket)socket.close()
    socket=null
    me=null
    queued=false
    notice=''
    tab='match'
    leaveBoard()
    if(mode==='menu')render()
  }
  function board(s){
    if(!duel){
      if(!queued||guest||lobbyRoom.active||mode!=='menu'||Object.keys(peers).length){
        tell('leave')
        return
      }
      const seat=s.p.findIndex(p=>p.name===me.name)
      if(seat<0)throw Error()
      duel={options:O,count,seat,ranked:s.ranked}
      queued=false
      dialog.close()
      O={...O,game:'classic',goal:1,map:0,power:false,inventory:false,jump:true,shrink:true,endless:false,fast:false,dark:false,chaos:false}
      size(2)
      by('count').value=2
      for(const id of ['count','profile','maps','modes','loadout','reset','career'])by(id).disabled=true
      guest=1
      channel={readyState:'open',send:d=>tell('move',{d:Number(d)})}
      text('online','Düello')
      guestLink.reset(null,'Arena')
      guestMotion.clear()
      particles=[]
      replay.start(null)
      cache=hud=''
    }
    const seat=duel.seat, id=i=>i===seat?1:0
    const p=[s.p[1-seat],s.p[seat]].map((a,i)=>({...a,i,
      color:i?'#befe54':'#ff689f',avatar:i?'◆':'◇',bot:false,pattern:0,glow:7,
      ghost:0,emp:0,shield:false,reverse:0,ice:0,turbo:0,magnet:0,pickups:0,inventory:[null,null],time:s.t}))
    const first=G.serial!==s.serial
    let trail=first?{}:G.trail
    if(s.drop.length||s.put.length){
      trail={...trail}
      for(const k of s.drop)delete trail[k]
      for(const [k,[i,t,prev]] of s.put)trail[k]=[id(i),t,prev]
    }
    const end=s.winner!=null,winner=end&&s.winner>=0?id(s.winner):-1
    const winners=winner<0?[]:[winner]
    score=p.map(a=>Number(a.i===winner))
    G={serial:s.serial,trail,p,t:s.t,ready:s.ready,r:s.r,winner,winners,champions:winners,
      blocks:[],gates:[],items:[],mines:[],clones:[],totals:p.map(a=>({...a})),
      deaths:p.filter(a=>!a.live).map(a=>({t:s.t,victim:a.i,x:a.x,y:a.y,reason:s.reason})),
      notice:s.reason||'',until:s.t+2000}
    mode=end?'end':'run'
    replay.receive(G)
    guestMotion.push(G,mode,performance.now())
    if(first||end){
      by('arenaBack').hidden=!end
      if(end&&visible())dialog.close()
      render()
    }
  }
  function login(create){
    let address
    try{address=url(by('arenaServer').value.trim())}
    catch{return text('arenaNote','Geçerli bir HTTPS adresi veya bu cihazdaki yerel sunucuyu gir.')}
    const name=by('arenaName').value.trim(),password=by('arenaPassword').value
    if(!/^[A-Za-z0-9_ÇĞİÖŞÜçğıöşü]{3,14}$/.test(name)||password.length<10||password.length>128)
      return text('arenaNote','Adın 3–14 harf, rakam veya alt çizgi içersin. Parolan 10–128 karakter olsun.')
    if(socket)return
    endpoint=address
    notice=''
    text('arenaNote','Bağlanılıyor…')
    const ws=socket=new WebSocket(address)
    by('arenaPassword').value=''
    const timer=setTimeout(()=>{if(!me&&socket===ws)ws.close()},12000)
    ws.onopen=()=>{
      if(ws===socket)tell(create?'register':'login',{version:byVersion(),name,password})
      ws.onopen=null
    }
    ws.onmessage=e=>{
      if(ws!==socket)return
      try{
        const data=JSON.parse(e.data)
        if(data.kind==='duel')return board(data)
        if(data.kind==='error')notice=data.message
        if(data.kind==='profile'){
          clearTimeout(timer)
          me=data
          save('iz.arenaHost',address)
          if(mode==='menu')render()
        }
        if(data.kind==='queue')queued=true
        if(visible())open()
      }catch{ws.close()}
    }
    ws.onclose=()=>{
      clearTimeout(timer)
      if(socket!==ws)return
      const message=notice||'Bağlantı kesildi. Arena sunucusunu ve adresini kontrol et.'
      const showError=visible()||duel
      leaveAccount()
      notice=message
      if(showError)open()
    }
  }
  function byVersion(){return document.querySelector('.version').textContent.slice(1)}
  function button(el,title,fn){
    const b=document.createElement('button')
    b.textContent=title;b.onclick=fn;el.append(b)
    return b
  }
  function row(label,detail){
    const line=document.createElement('div')
    line.className='arenaLine'
    const who=document.createElement('strong'),value=document.createElement('span')
    who.textContent=label
    value.textContent=detail
    line.append(who,value)
    by('arenaList').append(line)
    return line
  }
  function open(){
    if(!duel&&(mode!=='menu'||guest||Object.keys(peers).length||lobbyRoom.active)){
      if(!dialog.open)show('Arena','<p>Önce maçı bitirip ana menüye dön veya arkadaş odasından ayrıl.</p>')
      return
    }
    const markup='<div id="arenaPanel"><div id="arenaHead"></div><nav id="arenaTabs"></nav><div id="arenaList"></div><p role="status" id="arenaNote"></p></div>'
    if(visible())body.innerHTML=markup
    else show('Arena · 1’e 1',markup)
    const head=by('arenaHead'),nav=by('arenaTabs'),list=by('arenaList')
    text('arenaNote',notice)
    if(!me){
      head.textContent='Hesabın ve sıralaman seçtiğin sunucuya bağlıdır. Yalnızca güvendiğin bir sunucu kullan. Arkadaş odaları hesap gerektirmez.'
      list.innerHTML='<label>Sunucu<input id="arenaServer" type="url" placeholder="https://…" autocomplete="off"></label><label>Oyuncu adı<input id="arenaName" maxlength="14" autocomplete="username" placeholder="3–14 karakter"></label><label>Parola<input id="arenaPassword" type="password" maxlength="128" autocomplete="current-password" placeholder="En az 10 karakter"></label><nav><button class="hot" id="arenaLogin">Giriş yap</button><button id="arenaRegister">Hesap aç</button></nav>'
      const local=document.querySelector('meta[name="iz-relay"]')
      by('arenaServer').value=endpoint||read('iz.arenaHost',local?location.origin:'')
      click('arenaLogin',()=>login(false))
      click('arenaRegister',()=>login(true))
      by('arenaPassword').onkeydown=e=>{if(e.key==='Enter')login(false)}
      return
    }
    head.textContent=me.name+'   ·   '+me.elo+' puan   ·   '+me.wins+' galibiyet / '+me.total+' dereceli maç'
    if(duel){
      if(mode==='end'){
        button(nav,'Ana menü',()=>{dialog.close();leaveBoard()})
      }else{
        list.textContent='Ayrılırsan maçı rakibin kazanır. Düello bu pencere açıkken devam eder.'
        button(nav,'Devam et',()=>dialog.close()).className='hot'
        button(nav,'Maçtan çekil',()=>{tell('leave');dialog.close()})
      }
      return
    }
    if(queued){
      list.textContent='Rakip aranıyor… Diğer oyuncu aynı sunucuda aynı maç türünü seçtiğinde düello başlar.'
      button(nav,'Aramayı iptal et',cancel)
      return
    }
    for(const [id,title] of [['match','Oyna'],['friends','Arkadaşlar'],['top','Sıralama']]){
      const b=button(nav,title,()=>{tab=id;notice='';open();tell('profile')})
      b.setAttribute('aria-pressed',String(tab===id))
    }
    button(nav,'Çıkış',()=>{leaveAccount();open()})
    if(tab==='match'){
      list.innerHTML='<h4>Klasik düello</h4><p>90 saniye · Daralan alan · İz atlama</p><p>İlk elenen kaybeder. Süre dolarsa maç berabere biter. Dereceli maçta sonuç sıralama puanını etkiler. Bağlantın koparsa maçı kaybedersin.</p><nav><button id="quickMatch">Rastgele rakip</button><button class="hot" id="ratedMatch">Dereceli maç</button></nav>'
      for(const id of ['quickMatch','ratedMatch'])click(id,()=>{
        notice=''
        queued=true
        tell('queue',{ranked:id==='ratedMatch'})
        open()
      })
    }else if(tab==='friends'){
      list.innerHTML='<nav><input id="friendName" placeholder="Oyuncu adı" aria-label="Oyuncu adı" maxlength="14"><button id="addFriend">İstek gönder</button></nav>'
      click('addFriend',()=>{notice='';tell('friend',{name:by('friendName').value.trim()})})
      if(!me.people.length)row('Henüz arkadaş yok','İstekleri burada göreceksin.')
      for(const [name,sent,received] of me.people){
        const line=row(name,!sent?'Gelen istek':received?'Arkadaş':'Yanıt bekleniyor')
        if(!sent)button(line,'Kabul et',()=>tell('friend',{name}))
        button(line,!sent?'Reddet':received?'Kaldır':'Geri al',()=>tell('remove',{name}))
      }
    }else{
      if(!me.top.length)row('Sıralama boş','İlk dereceli maçını tamamla.')
      me.top.forEach(([name,points,total,wins],i)=>row((i+1)+'. '+name,points+' puan · '+wins+'/'+total+' galibiyet'))
    }
  }
  function cancel(){
    queued=false
    tell('cancel')
    if(visible())open()
  }
  function init(){
    click('arenaOnline',open)
    click('arenaBack',()=>{notice='';leaveBoard();open()})
    dialog.addEventListener('close',()=>{
      if(!dialog.open&&!duel&&queued)cancel()
      if(!dialog.open&&!duel&&!me&&socket)leaveAccount()
    })
  }
  return {init,open,get userId(){return me?endpoint+'/'+me.id:null},get playing(){return !!duel}}
})()


;
'use strict'

// One socket per browser. Only the host simulates the match.
const lobbyRoom=(()=>{
  let current=null
  const errors={
    kicked:'Ev sahibi seni odadan çıkardı.',
    replaced:'Bu koltuk başka bir bağlantıda açıldı.',
    closed:'Ev sahibi odayı kapattı.',
    library:'İnternet bağlantı modülü yüklenemedi. Bağlantını kontrol et veya yerel sunucuyu seç.',
    network:'İnternet odasına bağlanılamadı. Ağını kontrol et veya yerel sunucuyu seç.',
    full:'Oda dolu. Ev sahibinden boş yer açmasını iste.',
    missing:'Bu kodla açık oda bulunamadı. Kodu ve sunucuyu kontrol et.',
    limit:'Çok fazla deneme yapıldı. Bir dakika sonra tekrar dene.',
    invalid:'Kod ve oyuncu adını kontrol et.',
    version:'Oyun sürümleri farklı. Sunucudaki güncel oyunu aç.',
    busy:'Sunucu dolu. Biraz sonra tekrar dene.'
  }
  const serverDefault=()=>location.protocol==='file:'?'http://127.0.0.1:8765':location.origin
  function serverURL(value){
    const url=new URL(value)
    if(url.username||url.password||!['http:','https:','ws:','wss:'].includes(url.protocol))throw Error()
    const secure=['https:','wss:'].includes(url.protocol)
    if(!secure&&location.protocol==='https:')throw Error()
    if(!secure&&url.origin!==location.origin&&!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw Error()
    return new URL((secure?'wss://':'ws://')+url.host+'/lobby')
  }
  function cleanup(room,message){
    if(room!==current)return
    clearTimeout(room.timer)
    clearTimeout(room.retryTimer)
    clearInterval(room.pinger)
    current=null
    room.ws.close()
    if(room.seat){
      if(message)try{sessionStorage.setItem('iz.roomNotice',message)}catch{}
      location.reload()
      return
    }
    for(const id of Object.keys(peers))if(peers[id].room===room)remove(+id)
    if(room.host){
      delete G.social
      for(const key of Object.keys(room.bots))if(G.p[key])G.p[key].bot=!!profiles[key].bot
    }
    setRoster()
    text('online','Online')
    hud=''
    render()
    if(dialog.open&&by('shortRoom'))onlineView(message,message?room.form:null)
    else if(message)notice(message)
  }
  function notice(message){
    const el=by('roomNotice')
    el.hidden=false
    el.textContent=message
    setTimeout(()=>{if(el.textContent===message)el.hidden=true},8000)
  }
  function remove(i){
    const peer=peers[i]
    if(!peer)return
    const p=G.p[i]
    roomTools.forget(peer.room,i)
    delete p.remote
    delete p.roomReady
    p.name=profiles[i].name
    p.bot=peer.room.bots[i]??!!profiles[i].bot
    p.ship=profiles[i].ship
    p.trail=profiles[i].trail
    p.q=[]
    p.jump=false
    peer.onclose()
  }
  function clearReady(){
    if(!current?.host)return
    for(const [i,peer] of Object.entries(peers)){
      if(peer.room!==current)continue
      peer.ready=false
      G.p[i].roomReady=false
    }
  }
  function canStart(){
    if(!current)return true
    const members=Object.values(peers).filter(peer=>peer.room===current)
    return !!(current.host&&current.code&&members.length&&members.every(peer=>peer.ready))
  }

  function promptRound(){
    const room=current
    if(!room?.code||!['round','end'].includes(mode)||room.prompted===G.serial)return
    room.prompted=G.serial
    if(dialog.open&&by('roomMembers'))refresh()
    else onlineView()
  }
  function refresh(){
    const room=current
    if(!room?.code)return
    text('online','Oda · '+room.code)
    if(!dialog.open||!by('shortRoom'))return
    if(!by('roomMembers'))return onlineView()
    text('roomGame',games[O.game][0]+' · '+maps[O.map])

    const result=mode==='round'||mode==='end'
    text('roomPrompt',mode==='pause'?'Oyun duraklatıldı':mode==='run'?'Oyun sürüyor':'Hazır mısınız?')
    text('roomResult',result?(mode==='end'?'Maç sonu':'Tur sonu')+'   '+score.join(' – '):room.internet?'İnternet':'Yerel sunucu')
    const list=by('roomMembers')
    list.replaceChildren()
    let joined=0,ready=0
    for(let i=0;i<count;i++){
      const row=document.createElement('li')
      const connected=!i||G.p[i].remote||peers[i]
      const name=document.createElement('span')
      name.textContent=(i+1)+'  ·  '+(connected?G.p[i].name:'Boş koltuk')
      row.append(name)
      if(connected)row.style.color=G.p[i].color
      if(i===room.seat)name.append('  ·  Sen')
      if(connected){
        const badge=document.createElement('span')
        const yes=!!G.p[i].roomReady
        if(i){joined++;if(yes)ready++}
        badge.className='roomBadge '+(!i?'owner':yes?'ready':'waiting')
        badge.textContent=!i?'Ev sahibi':yes?'✓ Hazır':'Hazır değil'
        row.append(badge)
      }
      roomTools.member(room,i,row,connected,refresh)
      list.append(row)
    }
    const summary=(joined+1)+' / '+count+' oyuncu bağlı'
    text('roomStatus',summary+(joined?' · '+ready+' / '+joined+' konuk hazır':' · Konuk bekleniyor')+
      (room.seat&&joined&&ready===joined?' · Ev sahibi bekleniyor.':''))
    if(room.host){
      by('roomPlay').disabled=!canStart()
      text('roomPlay',mode==='pause'?'Devam et':mode==='round'?'Sonraki tur':mode==='end'?'Rövanşı başlat':'Maçı başlat')
    }else{
      const p=G.p[room.seat],yes=!!p?.roomReady
      const button=by('roomReady')
      button.hidden=mode==='run'
      button.disabled=!room.synced||!p?.remote||mode==='run'
      button.setAttribute('aria-pressed',String(yes))
      text('roomReady',yes?'Hazırlığı geri al':'Hazırım')
    }
    roomTools.draw(room)
  }
  function receive(room,msg){
    if(room!==current)return
    const ws=room.ws
    if(msg==='error network'&&room.seat)return retry(room)
    if(msg.startsWith('error '))return cleanup(room,errors[msg.slice(6)]||errors.invalid)
    if(room.host){
      if(/^code [0-9]{6}$/.test(msg)){
        clearTimeout(room.timer)
        room.code=msg.slice(5)
        roomTools.setup(room)
        hud=''
        render()
        refresh()
        return
      }
      const [,action,slot,value]=/^(add|key|left|ready|social) ([123])(?: (.*))?$/.exec(msg)||[]
      const i=Number(slot)
      if(!room.code||!G.p[i])return
      if(action==='social'){
        if(value&&roomTools.receive(room,i,value)){
          refresh()
          if(mode!=='run')broadcast()
        }
        return
      }
      if(action==='key')return peers[i]?.onmessage({data:value})
      if(action==='ready'){
        const peer=peers[i]
        if(mode==='run'||peer?.room!==room||!['0','1'].includes(value))return
        peer.ready=G.p[i].roomReady=value==='1'
        refresh()
        broadcast()
        return
      }
      if(action==='left')remove(i)
      if(action==='add'){
        if(peers[i]?.room===room)remove(i)
        if(mode==='run')pause()
        const name=G.p.some(p=>p.i!==i&&p.name===value)?value+' ('+(i+1)+')':value
        const ch={room,name,ready:false,readyState:'open',close:()=>cleanup(room)}
        G.p[i].name=name
        G.p[i].remote=true
        G.p[i].roomReady=false
        G.p[i].q=[]
        G.p[i].jump=false
        connect(null,ch,i,true)
        ch.onopen()
        broadcast()
      }
      refresh()
    }else if(/^seat [123]$/.test(msg)){
      clearTimeout(room.timer)
      room.timer=setTimeout(()=>retry(room),10000)
      room.seat=+msg.slice(-1)
      room.code=room.request.code
      const ch={room,send:v=>ws.send(v),close:()=>cleanup(room),
        get readyState(){return ws.readyState===1?'open':'closed'}}
      connect(null,ch,room.seat,false)
      ch.onopen()
      if(typeof career29!=='undefined'){
        const {ship,trail}=career29.equipped()
        ws.send('social '+JSON.stringify(['style',ship,trail]))
      }
      const probe=()=>{
        if(room===current&&ws===room.ws&&ws.readyState===1){
          if(room.sent&&Date.now()-room.sent>11000)return retry(room)
          if(room.sent)return
          room.sent=Date.now()
          room.probeAt=performance.now()
          ws.send('ping '+room.sent)
        }
      }
      clearInterval(room.pinger)
      room.pinger=setInterval(probe,3500)
      probe()
      refresh()
    }else if(room.seat&&room.sent&&msg==='pong '+room.sent){
      const ms=Math.max(0,Math.round(performance.now()-room.probeAt))
      room.pingMs=ms
      room.sent=0
      ws.send('social '+JSON.stringify(['ping',ms]))
    }else if(room.seat&&msg.startsWith('!')){
      const wasPlaying=mode==='run'
      channel.onmessage({data:msg})
      if(current!==room)return
      // A relay may already be forwarding an older frame before the host
      // has processed "add". Wait for the new, unconfirmed seat first.
      if(!room.synced){
        const self=G.p[room.seat]
        if(!self?.remote||self.roomReady||mode==='run')return
        clearTimeout(room.timer)
      }
      room.synced=true
      room.retries=0
      promptRound()
      if(!wasPlaying&&mode==='run'&&dialog.open&&by('shortRoom'))dialog.close()
      if(dialog.open&&by('roomMembers')){
        const names=JSON.stringify([mode,O.game,O.map,G.social?.revision,G.p.map(p=>[p.name,p.remote,p.roomReady,p.bot])])
        if(names!==room.members){room.members=names;refresh()}
      }
    }
  }
  function begin(host){
    if(current||guest||Object.keys(peers).length)return
    const code=by('roomInput').value.trim()
    if(!host&&!/^[0-9]{6}$/.test(code)){
      text('roomStatus','Altı haneli oda kodunu gir.')
      by('roomInput').focus()
      return
    }
    const internet=by('roomRoute').value==='internet'
    let ws
    try{
      const value=by('roomServer').value.trim()
      ws=internet?internetRoom():new WebSocket(serverURL(value))
      if(!internet)save('iz.lobbyServer',value)
    }catch{
      text('roomStatus','Sunucu adresini kontrol et. Uzak bağlantı için HTTPS kullan.')
      return
    }
    if(pending){pending.close();pending=null}
    if(host&&count!==+by('roomSize').value){
      by('count').value=by('roomSize').value
      reset()
    }
    const request=host?{action:'create',count}:{action:'join',code,name:profiles[0].name,clientId:roomTools.clientId()}
    request.version=document.querySelector('.version').textContent.slice(1)
    const form={internet,code,size:by('roomSize').value,server:by('roomServer').value}
    const room=current={ws,host,request,internet,form,social:roomTools.initial(),bots:{},limits:{},retries:0}
    setRoster()
    by('roomCreate').disabled=by('roomJoin').disabled=true
    by('net').hidden=true
    by('roomRoute').disabled=by('roomServer').disabled=by('roomSize').disabled=true
    text('roomStatus',internet?(host?'İnternet odası açılıyor…':'Oda aranıyor…'):'Sunucuya bağlanılıyor…')
    bind(room,ws)
  }
  function bind(room,ws){
    room.ws=ws
    const live=()=>current===room&&room.ws===ws&&!room.retrying
    room.timer=setTimeout(()=>{
      if(!live())return
      if(room.seat)retry(room)
      else cleanup(room,room.internet?errors.network:'Sunucu yanıt vermedi.')
    },room.seat?9000:room.internet?25000:12000)
    ws.onopen=()=>{if(live())ws.send(JSON.stringify(room.request))}
    ws.onmessage=e=>{if(live())receive(room,e.data)}
    ws.onclose=e=>{
      if(!live())return
      if(e.code===4001)return cleanup(room,errors.closed)
      if(e.code===4002)return cleanup(room,errors.replaced)
      if(e.code===4003)return cleanup(room,errors.kicked)
      if(room.seat)return retry(room)
      cleanup(room,room.code?'Oda bağlantısı kesildi.':room.internet?errors.network:'Sunucuya ulaşılamadı. İZ oda sunucusunu başlat veya sunucu adresini değiştir.')
    }
  }
  function retry(room){
    if(current!==room||room.retrying)return
    if(room.retries>=3)return cleanup(room,'Bağlantı yenilenemedi. Oda koduyla tekrar katıl.')
    room.retrying=true
    room.synced=false
    room.sent=0
    room.pingMs=undefined
    room.members=null
    clearTimeout(room.timer)
    clearInterval(room.pinger)
    room.ws.close()
    if(mode==='run')pause()
    onlineView()
    text('roomStatus','Bağlantı yenileniyor… '+(room.retries+1)+' / 3')
    room.retryTimer=setTimeout(()=>{
      if(current!==room)return
      room.retrying=false
      try{bind(room,room.internet?internetRoom():new WebSocket(serverURL(room.form.server)))}
      catch{retry(room)}
    },[500,1300,3000][room.retries++])
  }
  function onlineView(message='',retry=null){
    const room=current
    const connected=room?.code
    const local=!!document.querySelector('meta[name=iz-relay]')
    const markup=connected?

      '<div id="roomDesk"><div id="roomMain"><div class="roomContext"><span id="roomGame"></span><span id="roomResult"></span></div>'+
      '<div id="roomPrompt" role="status">Hazır mısınız?</div>'+
      '<div class="codeRow"><span class="codeLabel">Oda kodu</span><strong id="roomCode">'+room.code+'</strong><button id="roomCopy">Kopyala</button></div>'+

      '<nav><button id="roomPlay" class="hot" '+(room.seat?'hidden':'')+'>Maçı başlat</button>'+
      '<button id="roomReady" class="hot" disabled '+(room.host?'hidden':'')+'>Hazırım</button>'+
      '<button id="roomExit">'+(room.seat?'Odadan ayrıl':'Odayı kapat')+'</button></nav><ol id="roomMembers"></ol>':
      '<p>'+games[O.game][0]+' · Ev sahibi maçı yönetir. Tüm arkadaşların aynı kodla katılabilir.</p>'+
      '<div class="codeRow"><select id="roomSize" aria-label="Oda kapasitesi"></select><button class="hot" id="roomCreate">Oda kur</button></div>'+
      '<div class="codeRow"><input id="roomInput" inputmode="numeric" maxlength="6" placeholder="000000" aria-label="Altı haneli oda kodu" autocomplete="off"><button id="roomJoin">Kodla katıl</button></div>'+
      '<label class="roomUrl">Bağlantı<select id="roomRoute"><option value="internet">İnternet · Otomatik</option><option value="relay">Yerel veya özel sunucu</option></select></label>'+
      '<p id="roomPrivacy">Oda kurarken veya katılırken PeerJS Cloud ile eşleştirilirsin. WebRTC bağlantısında ağ adresin diğer oyuncuya görünebilir.</p>'+
      '<label id="serverField" class="roomUrl">Oda sunucusu<input id="roomServer" type="url" spellcheck="false"></label>'
    const ui='<div id="shortRoom">'+markup+'<p id="roomStatus" role="status"></p>'+(connected?'</div></div>':'')+'</div>'
    const title=connected?'Arkadaş odası':'Online · Arkadaş odası'
    if(dialog.open){body.onchange=null;body.innerHTML=ui;$('h3').textContent=title}
    else show(title,ui)
    if(connected){
      room.members=null
      roomTools.mount(room,refresh)
      click('roomExit',()=>cleanup(room))
      click('roomPlay',()=>{if(canStart()){dialog.close();play()}})
      click('roomReady',()=>{
        if(room!==current||!room.seat||!room.synced||mode==='run')return
        const p=G.p[room.seat]
        if(p?.remote)room.ws.send(p.roomReady?'ready 0':'ready 1')
      })
      click('roomCopy',async()=>{
        try{await navigator.clipboard.writeText(room.code);text('roomCopy','Kopyalandı')}
        catch{
          const range=document.createRange()
          range.selectNodeContents(by('roomCode'))
          getSelection().removeAllRanges()
          getSelection().addRange(range)
          text('roomCopy','Kod seçildi')
        }
      })
      refresh()
      return
    }
    for(let n=minPlayers(O.game);n<=4;n++)by('roomSize').add(new Option(n+' kişilik',n))
    by('roomSize').value=retry?.size??count
    by('roomInput').value=retry?.code??''
    by('roomServer').value=retry?.server??(local?location.origin:read('iz.lobbyServer',serverDefault()))
    const route=by('roomRoute')
    route.value=(retry?.internet??!local)?'internet':'relay'
    route.onchange=()=>{
      by('serverField').hidden=route.value==='internet'
      by('roomPrivacy').hidden=route.value!=='internet'
    }
    route.onchange()
    click('roomCreate',()=>begin(true))
    click('roomJoin',()=>begin(false))
    by('roomInput').onkeydown=e=>{if(e.key==='Enter')begin(false)}
    text('roomStatus',message)
    legacyOnline(true)
  }
  function open(){
    if(!current&&(guest||Object.keys(peers).length))return legacyOnline(false)
    onlineView()
  }
  function enter(host,value,internet=true,server=location.origin,preview=false){
    if(current||guest||Object.keys(peers).length)return false
    onlineView('',{internet,code:host?'':String(value),size:host?value:count,server})
    by('roomRoute').onchange()
    if(!preview)begin(host)
    return !!current||preview
  }
  function init(){
    dialog.addEventListener('close',()=>{
      if(!dialog.open&&current&&!current.code)cleanup(current)
    })
    try{
      const message=sessionStorage.getItem('iz.roomNotice')
      if(message){sessionStorage.removeItem('iz.roomNotice');notice(message)}
    }catch{}
    const invite=new URLSearchParams(location.hash.slice(1))
    const code=invite.get('oda'),route=invite.get('ag')
    if(/^[0-9]{6}$/.test(code)&&['internet','yerel'].includes(route)){
      queueMicrotask(()=>{
        if(!enter(false,code,route==='internet',location.origin,true))return
        text('roomStatus','Oda daveti · Katılmak için Kodla katıl düğmesine bas.')
        by('roomJoin').focus()
        try{history.replaceState(history.state,'',location.href.split('#')[0])}catch{}
      })
    }
  }
  return {open,init,promptRound,clearReady,canStart,setup:()=>roomTools.setup(current),
    create:(n=2,internet=true,server)=>enter(true,n,internet,server),
    join:(code,internet=true,server)=>enter(false,code,internet,server),
    get code(){return current?.code},get active(){return !!current},
    get ping(){return current?.pingMs},
    get socket(){return current?.host?current.ws:null}}
})()

;
'use strict'

function setupTouchControls(){
 const pad=by('touchPad'), jump=by('jumpTouch'), slots=[by('slotOne'),by('slotTwo')]
 const coarse=matchMedia('(any-pointer: coarse)')
 let swipe=null
 const clear=()=>{swipe=null}
 const active=()=>!pad.hidden && !dialog.open && mode==='run' && !G.ready &&
   G.p[guest||0]?.live && !G.p[guest||0].bot
 canvas.addEventListener('pointerdown',e=>{
   if(!active() || e.pointerType!=='touch' || swipe)return
   swipe={x:e.clientX,y:e.clientY,id:e.pointerId}
   if(e.isTrusted)canvas.setPointerCapture(e.pointerId)
 })
 const move=e=>{
   if(!swipe || swipe.id!==e.pointerId)return
   const x=e.clientX-swipe.x,y=e.clientY-swipe.y
   if(Math.max(Math.abs(x),Math.abs(y))<14)return
   clear()
   if(active())sendAction(0,Math.abs(x)>Math.abs(y)?(x>0?0:2):(y>0?1:3))
 }
 canvas.addEventListener('pointermove',move)
 for(const name of ['pointerup','pointercancel','lostpointercapture']){
   canvas.addEventListener(name,e=>{
     if(name==='pointerup')move(e)
     if(swipe?.id===e.pointerId)clear()
   })
 }
 for(const name of ['blur','resize','orientationchange'])window.addEventListener(name,clear)
 document.addEventListener('visibilitychange',clear)
 ;[jump,...slots].forEach((button,i)=>{
   // Secondary fingers may not produce a compatibility click.
   button.onpointerdown=e=>{
     if(e.pointerType==='touch'&&!button.disabled&&active())sendAction(0,4+i)
   }
   button.onclick=e=>{if(e.pointerType!=='touch'&&active())sendAction(0,4+i)}
 })
 by('pauseTouch').onclick=()=>{if(!guest && mode==='run')pause()}
 by('guestRoom').onclick=()=>by('online').click()
 function refresh(){
   const p=G.p[guest||0]
   const touch=coarse.matches||navigator.maxTouchPoints>0
   by('solo').hidden=lobbyRoom.active||mode!=='menu'||!!guest||!!Object.keys(peers).length
   pad.hidden=mode!=='run'||!touch
   canvas.classList.toggle('swipe',!pad.hidden)
   if(!active())clear()
   if(pad.hidden||!p)return
   const locked=!active()||p.emp>G.t
   const inventory=O.power&&O.inventory
   const single=inventory&&O.singleSlot
   const label=(el,value)=>{if(el.textContent!==value)el.textContent=value}
   const hint=O.fps&&guest&&by('fps').textContent||'Yön için sahada kaydır'
   label(by('swipeHint'),p.reverse>G.t?'Ters yön':p.emp>G.t?'EMP · '+Math.ceil((p.emp-G.t)/1000)+' sn':hint)
   const id=single?p.inventory[0]:null
   jump.hidden=!O.jump&&id==null
   jump.disabled=locked||(id==null&&p.cd>G.t)
   label(jump,id!=null?icons[id]+' '+powers[id]:p.cd>G.t?'Atla '+Math.ceil((p.cd-G.t)/1000)+' sn':'Atla')
   slots.forEach((button,i)=>{
     const power=p.inventory[i]
     button.hidden=!inventory||!!single
     button.disabled=locked||power==null
     label(button,power==null?'Boş '+(i+1):icons[power]+' '+powers[power])
   })
   by('pauseTouch').hidden=!!guest
   by('guestRoom').hidden=!guest
   const target=modeHint().split(' · ')[0]
   label(by('touchGoal'),[modeStatus(p),O.game==='king'?'':target].filter(Boolean).join(' · '))
 }
 coarse.addEventListener('change',refresh)
 return refresh
}

const keyNames={
 ArrowUp:'↑',ArrowLeft:'←',ArrowDown:'↓',ArrowRight:'→',
 ShiftLeft:'Sol Shift',ShiftRight:'Sağ Shift',Comma:',',Period:'.'
}
function bindingName(code){
 return keyNames[code]||code.replace(/^(Key|Digit)/,'').replace('Numpad','Num ')
}
function inventoryKeys(i){
 return keys[i].slice(5,7).map(bindingName)
}

function setupControls(){
 const storage='iz.keys.v2', defaults=keys, defaultLabels=labels
 // Order in the editor differs from the direction codes used by steer().
 const actions=['Sağ','Aşağı','Sol','Yukarı','Atla','Güç 1','Güç 2'], order=[3,2,1,0,4,5,6]
 const allowed=code=>typeof code==='string'&&
  (Object.hasOwn(keyNames,code)||/^(Key[A-Z]|Digit[0-9]|Numpad[0-9])$/.test(code))
 const copy=rows=>rows.map(row=>row.slice())
 const valid=(rows,width)=>Array.isArray(rows)&&
  rows.every(row=>Array.isArray(row)&&row.length===width&&row.every(allowed))&&
  new Set(rows.flat()).size===rows.length*width

 function use(rows){
  keys=rows
  labels=rows.map((row,i)=>{
   if(row.slice(0,5).every((code,d)=>code===defaults[i][d]))return defaultLabels[i]
   const directions=order.slice(0,4).map(d=>bindingName(row[d])).join(' ')
   return directions+' · '+bindingName(row[4])
  })
 }
 const saved=read(storage,null)
 if(saved?.length===defaults.length&&valid(saved,actions.length))use(saved)
 else{
  const previous=read('iz.keys.v1',null)
  if([3,4].includes(previous?.length)&&valid(previous,5)){
   // Every new key taken by a legacy binding frees an old default for reuse.
   const taken=new Set(previous.flat())
   const spare=defaults.slice(0,previous.length).flatMap(row=>row.slice(0,5)).filter(code=>!taken.has(code))
   use(defaults.map((row,i)=>row.map((code,d)=>previous[i]?.[d]??(taken.has(code)?spare.shift():code))))
  }
 }

 click('controls',()=>{
  let draft=copy(keys)
  show('Tuş ayarları',
   '<p>Bir kutu seç ve yeni tuşa bas. Güç 1 ve Güç 2, envanterdeki güçleri kullanır. Boşluk oyunu başlatır ve duraklatır. Konuklar 1. oyuncunun tuşlarını kullanır.</p>'+
   '<div id="bindings" style="display:grid;grid-template-columns:auto repeat(7,minmax(0,1fr));align-items:center;text-align:center;gap:6px"></div>'+
   '<p id="keyHint" role="status"></p><nav><button id="defaultKeys">Varsayılana dön</button>'+
   '<button class="hot" id="saveKeys">Kaydet</button></nav>')
  const grid=by('bindings'),hint=msg=>text('keyHint',msg)
  const idle='Değişiklikler kaydedildiğinde bu cihazda geçerli olur.'
  function draw(){
   grid.replaceChildren()
   for(const title of ['',...order.map(d=>actions[d])]){
    const cell=document.createElement('small')
    cell.textContent=title
    grid.append(cell)
   }
   draft.forEach((row,i)=>{
    const player=document.createElement('strong')
    player.textContent=(i+1)+'. oyuncu'
    grid.append(player)
    for(const d of order){
     const button=document.createElement('button')
     button.style.paddingInline='4px'
     button.setAttribute('aria-label',player.textContent+' '+actions[d])
     function listen(active){
      button.classList.toggle('hot',active)
      button.setAttribute('aria-pressed',String(active))
      button.textContent=active?'…':bindingName(row[d])
      hint(active?'Yeni bir tuşa bas. Esc ile vazgeçebilirsin.':idle)
     }
     listen(false)
     button.onclick=()=>{button.focus();listen(!button.classList.contains('hot'))}
     button.onblur=()=>listen(false)
     button.onkeydown=e=>{
      if(!button.classList.contains('hot')||e.code==='Tab')return
      e.preventDefault()
      e.stopPropagation()
      if(e.repeat)return
      if(e.code==='Escape'){listen(false);return}
      if(e.ctrlKey||e.metaKey||e.altKey||!allowed(e.code)){
       hint(e.code==='Space'?'Boşluk oyun için ayrıldı.':'Harf, rakam, yön, Shift, virgül veya nokta tuşu seç.')
       return
      }
      const other=draft.findIndex(r=>r.includes(e.code))
      if(other!==-1&&row[d]!==e.code){
       hint(bindingName(e.code)+' zaten '+(other+1)+'. oyuncunun '+actions[draft[other].indexOf(e.code)]+' tuşu.')
       return
      }
      row[d]=e.code
      listen(false)
     }
     grid.append(button)
    }
   })
  }
  draw()
  click('defaultKeys',()=>{draft=copy(defaults);draw();hint('Varsayılan tuşlara dönmek için kaydet.')})
  click('saveKeys',()=>{
   use(draft)
   save(storage,keys)
   dialog.close()
   hud=''
   render()
  })
 })
}

;
'use strict'

function setupPresets() {
  const presets = [
    ['Klasik', 'Sabit hız · Güç yok', ['jump'], 15],
    ['Yıldırım', 'Hızlanma · Daralan alan', ['jump', 'fast', 'shrink'], 15],
    ['Kaos', 'Güçler · Rastgele engeller', ['jump', 'power', 'chaos', 'blocks', 'shuffle'], 10]
  ]
  const group = document.createElement('div')
  group.className = 'group presets'
  body.querySelector('p').after(group)
  for (const [name, description, enabled, interval] of presets) {
    const button = document.createElement('button')
    button.innerHTML = name+'<small>'+description+'</small>'
    button.onclick = () => {
      for (const key of ['jump','botJump','power','chaos','shuffle','blocks','dark','endless','shrink','fast'])
        by('o'+key).checked = enabled.includes(key)
      if (!enabled.includes('power')) by('oinventory').checked=false
      by('interval').value = interval
      for (const item of group.children) item.setAttribute('aria-pressed', String(item === button))
    }
    group.append(button)
  }
  body.onchange = () => {
    for (const item of group.children) item.setAttribute('aria-pressed', 'false')
  }
}

// Resolve every collision against the same board before removing anyone's trail.
function resolveDeaths(moves) {
  const events = [], triggered = new Set()
  for (const m of moves) {
    const {p,x,y} = m
    const clash = moves.some(a => a !== m && a.x === x && a.y === y)
    const mine = G.mines.find(a => a.x===x && a.y===y && p.i!==a.owner &&
      (O.game!=='teams' || p.i%2!==a.owner%2))
    if (mine) triggered.add(mine)
    if (!m.dead && !clash) {
      if (!mine) continue
      if (p.shield) {
        p.shield=false
        note(p.name+' · Kalkan mayını durdurdu')
        continue
      }
    }
    let reason, killer
    if (!inside(x,y)) reason = inside(x,y,0) ? 'Daralan alan' : 'Arena sınırı'
    else if (solid(x,y)) {
      const wall=G.blocks.find(b=>b.until&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)
      reason=wall?'Geçici duvar':'Duvar'
      if (wall && wall.owner!==p.i && (O.game!=='teams'||wall.owner%2!==p.i%2)) {
        killer=wall.owner
        G.p[killer].kills++
      }
    }
    else if (clash || moves.some(a => a.p.x === x && a.p.y === y && a.x === p.x && a.y === p.y))
      reason = 'Kafa kafaya çarpışma'
    else if (mine) {
      reason='Mayın'
      killer=mine.owner
      G.p[killer].kills++
    }
    else {
      const rival = G.p.find(a => a.live && a !== p && a.x === x && a.y === y)
      const owner = rival?.i ?? G.trail[key(x,y)]?.[0]
      if (owner === p.i) reason = 'Kendi izi'
      else if (O.game==='teams' && owner!=null && owner%2===p.i%2) reason='Takım arkadaşı'
      else if (owner != null) {
        killer = owner
        G.p[owner].kills++
        reason = rival ? 'Çarpışma' : 'Rakip izi'
      } else reason = 'Çarpışma'
    }
    events.push({t:G.t, victim:p.i, killer, reason, x, y})
  }
  if(O.game==='territory'){
    const down=new Set(events.map(e=>e.victim)),cut=new Map()
    for(const {p,x,y} of moves){
      if(down.has(p.i))continue
      const owner=G.trail[key(x,y)]?.[0]
      if(owner==null||owner===p.i||down.has(owner)||cut.has(owner))continue
      const victim=G.p[owner]
      if(!victim.live||(victim.x===x&&victim.y===y))continue
      cut.set(owner,p.i)
      const gained=G.obj.counts[owner]
      if(gained)note(p.name+' · +'+gained+' kare')
      events.push({t:G.t,victim:owner,killer:p.i,reason:'Kuyruk kesildi',x:victim.x,y:victim.y})
      p.kills++
    }
    territory.transfer(cut)
  }
  if (events.length) {
    G.deaths.push(...events)
    replay.capture(G, events, moves)
  }
  if (triggered.size) G.mines=G.mines.filter(m=>!triggered.has(m))
  for (const event of events) die(G.p[event.victim])
}

function elimination(event) {
  const name = G.p[event.victim].name
  const returns=challenges.has(O.game)||['king','race','territory','lives'].includes(O.game)
  return event.killer == null ? name+(returns?' · ':' elendi · ')+event.reason
    : G.p[event.killer].name+' → '+name+' · '+event.reason
}

function roundPanel() {
  const ended = mode === 'round' || mode === 'end'
  const recent = G.deaths || []
  by('details').hidden = !ended || !G.totals
  by('result').hidden = !ended || (!recent.length && !G.obj)
  by('replay').hidden = !ended || !replay.clips.length
  const summary = ended && G.obj
    ? G.p.map(p=>p.name+' · '+modeStatus(p)).join('   /   ') : ''
  text('result',summary || recent.slice(-3).map(elimination).join('\n'))
  text('feed', recent.filter(e => G.t-e.t < 3200).map(elimination).join('\n'))
}
function showStats() {
  show('İstatistikler', '<nav><button id="thisRound">Bu tur</button><button id="allRounds">Maç toplamı</button></nav>'+
    '<div class="scroll"><table><thead><tr><th>Oyuncu</th><th>Süre</th><th>Eleme</th><th>Güç</th><th>Atlama</th><th>Puan</th></tr></thead><tbody></tbody></table></div>'+
    '<h4>Bu turdaki elemeler</h4><div id="events"></div>')
  function fill(all) {
    by('thisRound').setAttribute('aria-pressed',String(!all))
    by('allRounds').setAttribute('aria-pressed',String(all))
    const table = $('tbody')
    table.replaceChildren()
    for (const p of G.p) {
      const row = table.insertRow(), s = all ? G.totals[p.i] : p
      const time = all ? s.time : p.time ?? p.out ?? G.t
      const points = all ? score[p.i] : Number(G.winners?.includes(p.i) ?? (p.i === G.winner))
      for (const value of [p.name, (time/1000).toFixed(2)+' sn', s.kills, s.pickups, s.jumps, points])
        row.insertCell().textContent = value
      row.cells[0].style.color = p.color
    }
  }
  click('thisRound',()=>fill(false))
  click('allRounds',()=>fill(true))
  fill(mode === 'end')
  text('events', G.deaths.map(e => (e.t/1000).toFixed(2)+' sn   '+elimination(e)).join('\n') || 'Bu turda kimse elenmedi.')
}

// History is local to each browser. Never attach frames to G or send them over the network.
const replay = {
  frames: [], clips: [],
  start(state) {
    this.frames = []
    this.clips = []
    this.state = state
    if (dialog.open && (by('film') || by('events'))) dialog.close()
  },
  capture(state, events = [], moves = [], received = false) {
    if (state !== this.state) return
    // Trail entries, items and gates are immutable. Only the collections change.
    const frame = {
      obj:state.obj?.kind==='territory' ? territory.snapshot(state) : structuredClone(state.obj),
      mines:state.mines?.slice(), clones:state.clones?.slice(),
      t:state.t, r:state.r, gates:state.gates, gateIds:state.gateIds, items:state.items.slice(),
      blocks:O.map === 2 ? state.blocks.map(b=>({...b})) : state.blocks,
      // Guest snapshots use copy-on-write. Only the host mutates its trail.
      trail:received?state.trail:{...state.trail}, p:state.p.map(p=>({...p, q:p.q.slice(), inventory:p.inventory?.slice()}))
    }
    // At impact the live positions still belong to the previous step.
    for (const {p,x,y} of moves) {
      const actor = frame.p[p.i]
      actor.x = Math.max(0, Math.min(cols-1, x))
      actor.y = Math.max(0, Math.min(rows-1, y))
    }
    if (this.frames.at(-1)?.t === frame.t) this.frames.pop()
    this.frames.push(frame)
    while (this.frames.length > 1 && this.frames[1].t <= frame.t-5000) this.frames.shift()
    if (events.length) {
      this.clips.push({frames:this.frames.slice(), events})
      if (this.clips.length>6) this.clips.shift()
    }
  },
  receive(state) {
    // Guests only have the snapshots actually received from the host.
    if (!this.state || this.state.serial !== state.serial || this.state.t > state.t) this.start(state)
    const old = this.state.deaths.length
    this.state = state
    if (state.t !== this.frames.at(-1)?.t) this.capture(state, state.deaths.slice(old),[],true)
  }
}

function showReplay() {
  const clips = replay.clips
  if (!clips.length) return
  show('Eleme tekrarı', '<select id="clip" aria-label="Eleme"></select><canvas id="film"></canvas>'+
    '<nav class="transport"><button id="toggle"></button><input type="range" id="seek" aria-label="Tekrar zamanı" min="0" step="1">'+
    '<output id="elapsed"></output><select id="speed" aria-label="Oynatma hızı"><option value="0.5">0,5×</option><option value="1" selected>1×</option></select></nav>')
  const film = by('film'), ctx = film.getContext('2d'), select = by('clip'), seek = by('seek')
  film.width = canvas.width
  film.height = canvas.height
  clips.forEach(({events}, i) => select.add(new Option(events.map(elimination).join(' / '), i)))
  let frames, events, duration, position, last, raf, drawn
  function draw() {
    const stamp = frames.at(-1).t-duration+position
    const snap = frames.findLast(f => f.t <= stamp) || frames[0]
    if (snap !== drawn) {
      drawn = snap
      cache = ''
      paint(snap, ctx, 'run')
      cache = ''
    }
    if (position >= duration) {
      for (const e of events) {
        const x = Math.max(10,Math.min(film.width-10,e.x*10+5))
        const y = Math.max(10,Math.min(film.height-10,e.y*10+5))
        ctx.beginPath()
        ctx.arc(x,y,15,0,Math.PI*2)
        ctx.strokeStyle = '#ff557a'
        ctx.lineWidth = 5
        ctx.stroke()
      }
    }
    seek.value = position
    text('elapsed', (position/1000).toFixed(1)+' / '+(duration/1000).toFixed(1)+' sn')
  }
  function stop() {
    cancelAnimationFrame(raf)
    raf = null
    if (film.isConnected) text('toggle',position >= duration ? 'Yeniden' : 'Oynat')
  }
  function tick(now) {
    if (!film.isConnected || !dialog.open) return
    position = Math.min(duration, position + Math.max(0,now-last)*Number(by('speed').value))
    last = now
    draw()
    if (position >= duration) stop()
    else raf = requestAnimationFrame(tick)
  }
  function run() {
    if (position >= duration) position = 0
    last = performance.now()
    text('toggle','Duraklat')
    raf = requestAnimationFrame(tick)
  }
  select.onchange = () => {
    stop()
    const clip = clips[select.selectedIndex]
    drawn = null
    frames = clip.frames
    events = clip.events
    duration = Math.min(5000, frames.at(-1).t-frames[0].t)
    seek.max = duration
    position = 0
    draw()
    run()
  }
  seek.oninput = () => { position = Number(seek.value); stop(); draw() }
  click('toggle', () => raf == null ? run() : stop())
  dialog.addEventListener('close',stop,{once:true})
  select.selectedIndex = clips.length-1
  select.onchange()
}

;

'use strict'
const $=q=>document.querySelector(q),by=id=>document.getElementById(id),click=(id,f)=>by(id).onclick=f
const text=(id,v)=>{const el=by(id);if(el.textContent!==String(v))el.textContent=v},rand=n=>Math.floor(Math.random()*n),dx=[1,0,-1,0],dy=[0,1,0,-1]
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const old=read('iz.profiles.v1',[]),avatars=['◆','★','▲','⚡','👾','🚀','🐺','🐉']
const savedProfiles=read('iz.players2',[])
let profiles=['Mavi','Pembe','Sarı','Yeşil'].map((name,i)=>({
 name,color:['#43faff','#ff589e','#ffca47','#74ff92'][i],...old[i],
 avatar:avatars[i],pattern:0,glow:5,bot:i===3,...savedProfiles[i]
}))
const stats=read('iz.stats2',{}),modes={shuffle:'Rastgele başlangıç',blocks:'Rastgele engeller',power:'Özel güçler',inventory:'Envanter',jump:'İz atlama',botJump:'Botlar rakip izini atlayabilir',shrink:'Daralan alan',chaos:'Kaos',dark:'Karanlık',endless:'Sonsuz iz',fast:'Hızlanan oyun',countdown:'Geri sayım',fx:'Parçacıklar',music:'Müzik',sound:'Ses efektleri',lite:'Düşük grafik',fps:'FPS göster'}
let O={inventory:false,game:'classic',interval:15,goal:5,fx:true,sound:true,jump:true,botJump:false,countdown:true,map:0,...read('iz.opts',{})}
const maps=['Klasik','Labirent','Hareketli','Çevre','Portallar','Kendi haritam']
let keys=[['KeyD','KeyS','KeyA','KeyW','KeyE','KeyF','KeyG'],['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','ShiftRight','Comma','Period'],['KeyL','KeyK','KeyJ','KeyI','KeyO','KeyU','KeyP'],['Numpad6','Numpad5','Numpad4','Numpad8','Numpad0','Numpad1','Numpad2']]
let labels=['WASD · E','Oklar · Sağ Shift','IJKL · O','Num 8456 · 0']
const levels=['Kolay','Normal','Zor','Usta']
const dialog=$('dialog'),body=by('body'),canvas=by('game'),c=canvas.getContext('2d'),grid=document.createElement('canvas')
let cols,rows,count,G,mode='menu',score,custom,particles=[],peers={},guest=null,channel,ac,frameTime=0,lastSend=0,frames=0,fpsAt=0,acc=0
function show(title,html){
 if(mode==='run'&&!guest)pause()
 body.onchange=null
 $('h3').textContent=title;body.innerHTML=html;dialog.showModal()
}
click('close',()=>dialog.close())
click('full',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
function apply(first){save('iz.opts',O);dialog.close();reset(first)}
click('games',chooseGame)
for(const [id,step] of [['prevMode',-1],['nextMode',1]])click(id,()=>{
 if(mode!=='menu'||guest||lobbyRoom.active)return
 const ids=Object.keys(games)
 O.game=ids[(ids.indexOf(O.game)+step+ids.length)%ids.length]
 save('iz.opts',O)
 reset()
})
by('nick').onchange=()=>{
 const name=by('nick').value.trim()||profiles[0].name
 profiles[0].name=G.p[0].name=by('nick').value=name
 save('iz.players2',profiles)
 render()
}
click('switchGame',chooseGame)
click('loadout',showPowers)
click('modes',()=>{
 show('Maç ayarları','<p>Kaydettiğinde yeni maç başlar. Botları Profiller’den seçebilirsin.</p>Hedef puan <select id="goal">'+[1,3,5,10,15].map(n=>'<option '+(O.goal===n?'selected':'')+'>'+n+'</option>').join('')+'</select> &nbsp; Güç aralığı <select id="interval">'+intervals.map(n=>'<option value="'+n+'" '+(O.interval===n?'selected':'')+'>'+n+' sn</option>').join('')+'</select><div class="group">'+Object.keys(modes).map(k=>'<label><input type="checkbox" id="o'+k+'" '+(O[k]?'checked':'')+'>'+modes[k]+'</label>').join('')+'</div><button class="hot" id="ok">Kaydet</button>')
 setupPresets()
 by('obotJump').onchange=()=>{if(by('obotJump').checked)by('ojump').checked=true}
 by('ojump').onchange=()=>{if(!by('ojump').checked)by('obotJump').checked=false}
 by('oinventory').onchange=()=>{if(by('oinventory').checked)by('opower').checked=true}
 by('opower').onchange=()=>{if(!by('opower').checked)by('oinventory').checked=false}
 if(O.game==='tournament'){
   by('goal').disabled=true
   body.querySelector('p').textContent='Turnuvada puan hedefi yok. Her eşleşmede tek galibiyet yeterli.'
 }
 click('ok',()=>{for(let k in modes)O[k]=by('o'+k).checked;O.interval=+by('interval').value;O.goal=+by('goal').value;apply()})
})
click('profile',()=>{
 show('Oyuncu profilleri','<p>Tek başına oynamak için rakibini bot yap. Her botun seviyesini ayrı seçebilirsin. Zor ve Usta botlar yolunu kesmeye çalışır.</p>')
 profiles.slice(0,count).forEach((p,i)=>{
 const r=document.createElement('div');r.className='row player'
 r.innerHTML='<small>'+(i+1)+'. OYUNCU · '+labels[i]+'</small><select aria-label="Simge">'+avatars.map(a=>'<option>'+a+'</option>').join('')+'</select><input aria-label="Oyuncu adı" maxlength="14" size="11"><input aria-label="İz rengi" type="color"><select aria-label="İz deseni"><option>Düz</option><option>Nokta</option><option>Şerit</option></select><input type="range" title="Parlaklık" min="0" max="10" style="width:70px"><label><input type="checkbox">Bot</label><select class="level" aria-label="'+(i+1)+'. oyuncu bot zorluğu">'+levels.map(l=>'<option>'+l+'</option>').join('')+'</select>'
 const [,a,n,col,d,l,b,level]=r.children;a.value=p.avatar;n.value=p.name;col.value=p.color;d.selectedIndex=p.pattern;l.value=p.glow;b.firstChild.checked=p.bot;b.hidden=!i||!!peers[i]
 level.selectedIndex=levels[p.level]?p.level:1
 b.firstChild.onchange=()=>{level.hidden=b.hidden||!b.firstChild.checked}
 b.firstChild.onchange()
 body.append(r)
 })
 body.insertAdjacentHTML('beforeend','<button class="hot" id="ok">Kaydet ve yeni maç</button>')
 click('ok',()=>{body.querySelectorAll('.row').forEach((r,i)=>{
 const [,a,n,col,d,l,b,level]=r.children
 profiles[i]={name:n.value.trim()||'Oyuncu '+(i+1),avatar:a.value,color:col.value,pattern:d.selectedIndex,glow:+l.value,level:level.selectedIndex,bot:peers[i]?profiles[i].bot:!b.hidden&&b.firstChild.checked}
 });save('iz.players2',profiles);apply()})
})
click('rank',()=>{
 show('Yerel liderlik','<p>Bu cihazdaki maçlar · Kazanılan tur 20 XP, maç 50 XP, hayatta kalınan her 5 saniye 1 XP. Her 100 XP bir seviye.</p>')
 const list=Object.values(stats).sort((a,b)=>b.w-a.w||b.x-a.x)
 if(!list.length)body.append('İlk turunuzu tamamlayın.')
 list.forEach((s,i)=>{let row=document.createElement('label');row.style.marginBottom='6px';row.textContent=(i+1)+'. '+s.name+' · '+s.w+' maç galibiyeti · Seri '+s.st+' · '+Math.floor(s.t/1000)+' sn · Sv '+(1+Math.floor(s.x/100))+' · '+s.x+' XP';body.append(row)})
})
click('help',()=>show('Arena rehberi','<h4>'+games[O.game][0]+'</h4><p>'+games[O.game][2]+'</p><p>Güçleri almak için simgenin üzerinden, yanından veya çaprazından geç. Boşluk ile başlat veya duraklat. İzler 30 saniyede, elenenin izleri anında silinir. Sonsuz modda elenene kadar kalır.</p><p>'+labels.join(' / ')+'<br>Son tuş, 15 saniyede bir önündeki izin üzerinden iki kare atlatır. Mor duvarları aşamazsın.</p><h4>Güçler ve envanter</h4><p>Güçler menüsünden anında kullanım, tek yuva veya iki yuva seç. Tek yuvada atlama tuşu önce saklanan gücü kullanır. Dolu envanter yeni güç almaz. Elendiğinde yuvaların boşalır.</p><p>'+labels.map((_,i)=>(i+1)+'. oyuncu · '+(O.singleSlot?bindingName(keys[i][4]):inventoryKeys(i).join(' / '))).join('<br>')+'</p><p>'+powers.map((v,i)=>icons[i]+' '+v+' — '+powerInfo[i]).join('<br>')+'</p><p>Kaos her 10 saniyede herkese bir etki verir. Daralma 15 saniyede bir olur. Turuncu sınır yaklaşan daralmayı gösterir. Aynı numaralı halkalar birbirine bağlıdır. Haritalar menüsünde kendi arenanı çizip kodunu paylaşabilirsin.</p>'))
function makeLayout(){
 const starts=[]
 const safe=[]
 function add(x,y,d){
  // İlk 20 adım boyunca hem düz yol hem dönüş alanı boş kalır.
  const u=x+20*dx[d],v=y+20*dy[d]
  const box=[Math.min(x,u),Math.min(y,v),Math.max(x,u),Math.max(y,v)]
  if(box[0]<6||box[1]<6||box[2]>=cols-6||box[3]>=rows-6)return false
  if(safe.some(other=>near(box,other,8)))return false
  if(starts.some(([a,b])=>Math.abs(x-a)+Math.abs(y-b)<30))return false
  starts.push([x,y,d]);safe.push(box)
  return true
 }
 function near(a,b,gap){
  return a[0]<=b[2]+gap&&a[2]+gap>=b[0]&&a[1]<=b[3]+gap&&a[3]+gap>=b[1]
 }
 if(O.shuffle){
  for(let i=0;i<400&&starts.length<count;i++)add(rand(cols),rand(rows),rand(4))
 }
 if(starts.length<count){
  starts.length=safe.length=0
  const fixed=count===2?[[9,28,0],[86,28,2]]:
   count===3?[[13,17,0],[114,17,2],[64,62,3]]:
   [[13,17,0],[114,17,2],[13,54,0],[114,54,2]]
  for(const p of fixed)add(...p)
 }
 const blocks=[]
 if(O.blocks){
  // Her dikdörtgenin çevresinde en az beş karelik açık geçit var.
  const target=count===2?7:12
  for(let i=0;i<500&&blocks.length<target;i++){
   const length=5+rand(7)
   const [w,h]=rand(2)?[2,length]:[length,2]
   const x=5+rand(cols-w-9),y=5+rand(rows-h-9)
   const b=[x,y,x+w-1,y+h-1]
   if(blocks.some(a=>near(a,b,5))||safe.some(a=>near(a,b,5)))continue
   blocks.push(b)
  }
 }
 return {starts,blocks}
}
click('maps',openMapEditor)
function size(n){
 count=n;cols=n===2?96:128;rows=n===2?56:72
 $('main').className=n>=3?'wide':''
 canvas.width=grid.width=cols*10;canvas.height=grid.height=rows*10
 let g=grid.getContext('2d');g.fillStyle='#282947'
 for(let x=5;x<grid.width;x+=20)for(let y=5;y<grid.height;y+=20)g.fillRect(x,y,2,2)
}
let soloMatch=false
function reset(first,rematch=false){
 if(!rematch)lobbyRoom.clearReady()
 if(!rematch)soloMatch=false
 if(!Object.hasOwn(games,O.game))O.game='classic'
 setRoster()
 size(+by('count').value)
 const library=mapStore.load(count)
 custom=library.maps[library.active]
 score=Array(count).fill(0);mode='menu';setup(false,first?.p?first:null)
}
const key=(x,y)=>y*cols+x,inside=(x,y,r=G.r)=>x>=r&&y>=r&&x<cols-r&&y<rows-r
let serial=0
function startZone(starts){
 const reserved=new Set()
 for(const [x,y,d] of starts){
  for(let a=-3;a<=20;a++)for(let b=-2;b<=2;b++)reserved.add(key(x+a*dx[d]+b*dy[d],y+a*dy[d]+b*dx[d]))
 }
 return reserved
}
function setup(preview=false,first=null){
 const previousResults=!preview&&mode==='run'&&G?.bracket ? G.bracket.results.slice() : []
 const totals=!preview&&mode==='run'&&G?.totals || Array.from({length:count},()=>({time:0,kills:0,pickups:0,jumps:0}))
 const {starts,blocks}=first?{starts:first.p.map(p=>[p.x,p.y,p.d]),blocks:first.blocks.slice(0,first.randomCount).map(b=>[b.x,b.y,b.x+b.w-1,b.y+b.h-1])}:makeLayout()
 G={t:0,r:0,totals,deaths:[],serial:preview?0:++serial,blocks:[],gates:[],items:[],mines:[],clones:[],p:[],notice:'',until:0,trail:createTrail(),ready:O.countdown?3000:0}
 if(!preview){particles=[];acc=0;cache='';hud=''}
 const reserved=startZone(starts)
 starts.forEach(([x,y,d],i)=>{
 const p={...profiles[i],level:levels[profiles[i].level]?profiles[i].level:1,bot:!!profiles[i].bot&&!peers[i],i,x,y,d,q:[],kills:0,pickups:0,jumps:0,live:true,next:95,cd:0,ghost:0,ice:0,turbo:0,shield:false,inventory:O.singleSlot?[null]:[null,null],emp:0,reverse:0,magnet:0}
 if(peers[i]?.room){p.name=peers[i].name;p.remote=true;p.roomReady=!!peers[i].ready}
 if(soloMatch&&!preview&&!peers[i])p.bot=i>0
 G.p.push(p);mark(p)
 })
 if(!preview)lobbyRoom.setup()
 function rect(x,y,w,h,v=0){
 for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)if(reserved.has(key(a,b)))return
 G.blocks.push({x,y,w,h,v})
 }
 for(const [x,y,u,v] of blocks)rect(x,y,u-x+1,v-y+1)
 G.randomCount=G.blocks.length
 if(O.map===1)for(let x=16;x<cols-10;x+=12)for(let y=4;y<rows-6;y+=10)if((x/4+y/10|0)%4)rect(x,y,2,10)
 if(O.map===2)for(let x=16;x<cols-8;x+=16){
 const n=G.blocks.length
 for(const y of [rows/2-5,6,rows-16]){
 rect(x,y,2,10,x%32?1:-1)
 if(G.blocks.length>n)break
 }
}
 if(O.map===3)for(let x=6;x<cols-5;x+=12){rect(x,7,6,3);rect(x,rows-10,6,3)}
 if(O.map===4)for(const [a,b] of [[cols/4,rows/2],[3*cols/4,rows/2]]){
 let x=a,y=b;for(let j=0;j<100&&(!free(x,y)||reserved.has(key(x,y))||G.gates.some(([u,v])=>Math.hypot(u-x,v-y)<10));j++){x=8+rand(cols-16);y=8+rand(rows-16)}
 G.gates.push([x,y])
 }
 if(O.map===5)installMap(G,custom,reserved)
 if(first&&O.map!==5){G.blocks=first.blocks;G.gates=first.gates}
 if(preview)return G
 setupMode(previousResults)
 if(O.power)for(let i=0;i<(O.inventory?count:1);i++)spawn(reserved)
 replay.start(G)
 render()
}
function solid(x,y){return !inside(x,y)||G.blocks.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)}
function free(x,y){return !solid(x,y)&&!G.trail[key(x,y)]&&!G.mines.some(m=>m.x===x&&m.y===y)&&!G.p.some(p=>p.live&&p.x===x&&p.y===y)&&!G.items.some(a=>a.x===x&&a.y===y)}
function place(reserved){
 for(let j=0;j<150;j++){
 let x=G.r+2+rand(cols-2*G.r-4),y=G.r+2+rand(rows-2*G.r-4)
 if(!reserved?.has(key(x,y))&&!challenges.protectedPoint(x,y)&&free(x,y)&&!G.items.some(item=>Math.hypot(x-item.x,y-item.y)<4)&&!G.gates.some(([a,b])=>a===x&&b===y))return {x,y}
 }
}
function spawn(reserved){
 const a=place(reserved)
 if(!a)return
 const pool=selectedPowers()
 G.items.push({...a,type:pool[rand(pool.length)]})
}
function mark(p,prev=-1){const k=key(p.x,p.y);if(!G.trail[k])writeTrail(G.trail,k,[p.i,G.t,prev])}
function remove(test){for(const k in G.trail)if(test(G.trail[k][0],k%cols,Math.floor(k/cols)))writeTrail(G.trail,k)}
function note(s){G.notice=s;G.until=G.t+1800}
function tone(freq,len=.1,music=false){
 if(!ac||!(music?O.music:O.sound))return
 const a=ac.createOscillator(),v=ac.createGain();a.frequency.value=freq
 v.gain.setValueAtTime(music?.025:.06,ac.currentTime);v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+len)
 a.connect(v);v.connect(ac.destination);a.start();a.stop(ac.currentTime+len)
}
function die(p){
 if(!p.live)return
 clearLoadout(p)
 afterCrash(p)
 p.live=false;p.out=G.t;remove(i=>i===p.i);tone(100,.38)
 if(O.fx&&!O.lite)for(let j=0;j<22;j++)particles.push({x:p.x,y:p.y,v:Math.random()*6.28,t:performance.now(),color:p.color})
}
function finish(winners){
 G.winners=winners
 G.winner=winners[0]??-1
 for(const i of winners)score[i]++
 if(G.bracket && winners.length)G.bracket.results.push(G.winner)
 G.champions=G.bracket ? (G.bracket.results.length===3?winners:[]) : winners.filter(i=>score[i]>=O.goal)
 mode=G.champions.length?'end':'round'
 lobbyRoom.clearReady()
 for(const p of G.p){
   const total=G.totals[p.i]
   p.time=p.waiting?0:(p.out||G.t)-(p.absent||0)
   total.time+=p.time
   for(const field of ['kills','pickups','jumps'])total[field]+=p[field]
   const id='p'+p.i+'-'+p.name+(p.bot?'bot':'')
   const s=stats[id]||(stats[id]={name:p.name+(p.bot?' 🤖':''),w:0,t:0,st:0,x:0})
   s.t+=p.time
   s.x+=Math.floor(p.time/5000)+(winners.includes(p.i)?20:0)
   if(mode==='end'){
     if(G.champions.includes(p.i)){s.w++;s.st++;s.x+=50}
     else s.st=0
   }
 }
 save('iz.stats2',stats);career29.award();tone(550,.5)
 lobbyRoom.promptRound()
}
function jumpReady(p){
 return O.jump&&G.t>=p.cd&&p.emp<=G.t&&!(O.power&&O.inventory&&O.singleSlot&&p.inventory[0]!=null)
}
function jumpableTrail(p,k){
 const trail=G.trail[k]
 return !!trail&&(!p.bot||O.botJump||trail[0]===p.i)
}
function steer(p,d){
 if(!p||!p.live||mode!=='run'||G.ready>0)return
 if(!Number.isInteger(d)||d<0||d>6)return
 if(d===4&&O.power&&O.inventory&&O.singleSlot&&p.inventory[0]!=null)return useSlot(p,0)
 if(d>=5)return useSlot(p,d-5)
 if(d===4){if(jumpReady(p))p.jump=true;return}
 if(p.reverse>G.t)d=(d+2)%4
 if(p.q.length<2&&d%2!==(p.q.length?p.q[p.q.length-1]:p.d)%2)p.q.push(d)
}
function freePath(x,y){return !solid(x,y)&&!G.trail[key(x,y)]&&!G.p.some(p=>p.live&&p.x===x&&p.y===y)}
// Shared by the simulation and the bots' one-step wall forecast.
function wallStep(b){
 const canMove=v=>b.y+v>=3&&b.y+v+b.h<=rows-3&&!G.items.some(a=>a.x>=b.x&&a.x<b.x+b.w&&a.y>=b.y+v&&a.y<b.y+b.h+v)
 const direction=canMove(b.v)?b.v:-b.v
 return {direction,y:canMove(direction)?b.y+direction:b.y}
}
function update(){
 if(G.ready>0){if(G.ready%1000===0)tone(390);G.ready-=5;return}
 if(G.t%50===0)replay.capture(G)
 if(O.power)for(const p of G.p)if(p.live)recordPosition(p)
 const t=G.t+=5
 if(!O.endless&&t%50===0)for(const k in G.trail)if(t-G.trail[k][1]>=30000){
   writeTrail(G.trail,k)
   cache=''
 }
 if(O.shrink&&t%15000===0&&G.r<rows/2-10){G.r+=2;G.items=G.items.filter(a=>inside(a.x,a.y))}
 if(O.map===2&&t>2200&&t%320===0)for(const b of G.blocks)if(b.v){
 const step=wallStep(b)
 b.v=step.direction
 b.y=step.y
 cache='' 
 }
 deployables.tick()
 const live=G.p.filter(p=>p.live)
 if(O.music&&t%(live.length===2?240:360)===0)tone((live.length===2?[165,220,330,247]:[110,147,165,196])[Math.floor(t/(live.length===2?240:360))%4],.22,true)
 if(O.power&&t%(O.interval*1000)===0&&G.items.length<(O.inventory?count:2))spawn()
 if(O.chaos&&t%10000===0){let n=[0,1,2,4,6][rand(5)];for(const p of live)power(p,n);note('Kaos · '+powers[n])}
 if(t%320&&t%15000&&!live.some(p=>p.next<=t)){
   if(G.obj||O.game==='lives')modeTick()
   return
 }
 if(O.inventory&&O.power)for(const p of live)if(p.bot&&p.next<=t)useBotInventory(p)
 const moves=[]
 for(const p of live){
 if(solid(p.x,p.y)){moves.push({p,x:p.x,y:p.y,dead:true});continue}
 if(p.next>t)continue
 if(p.pass&&p.pass[0]<=t)delete p.pass
 if(p.bot)brain(p)
 else if(p.q.length)p.d=p.q.shift()
 let x=p.x+dx[p.d],y=p.y+dy[p.d]
 if(p.jump&&jumpReady(p)&&jumpableTrail(p,key(x,y))&&!live.some(a=>a.x===x&&a.y===y)&&!solid(x,y)&&freePath(x+dx[p.d],y+dy[p.d])){
 p.pass=[t+700,'Atladı']
 x+=dx[p.d];y+=dy[p.d];p.cd=t+15000;p.jumps++;tone(670)
 }
 p.jump=false
 if(G.gates.length)[x,y]=portals.exit(x,y)
 const crossing=O.game==='territory'&&territory.canCross(p,x,y)
 if(G.trail[key(x,y)]&&!crossing&&p.ghost>t)p.pass=[t+700,'Hayalet']
 let hit=solid(x,y)||!!G.trail[key(x,y)]&&p.ghost<=t&&!crossing
 if(hit&&p.shield&&!live.some(a=>a.x===x&&a.y===y)){
 p.shield=false
 if(!solid(x,y)){writeTrail(G.trail,key(x,y));hit=false;p.pass=[t+700,'Kalkan']}
 else for(let j of [1,3,2]){
 const d=(p.d+j)%4,u=p.x+dx[d],v=p.y+dy[d]
 if(freePath(u,v)){x=u;y=v;p.d=d;p.q.length=0;hit=false;break}
 }
 }
 const dead=hit||live.some(a=>a!==p&&a.x===x&&a.y===y)
 moves.push({p,x,y,dead})
 p.period=5*Math.round(19*(p.ice>t?1.6:1)/(p.turbo>t?1.5:1)/(O.fast?Math.min(2,1+Math.floor(t/10000)*.1):1));p.next=t+p.period
 }
 resolveDeaths(moves)
 for(const {p,x,y} of moves)if(p.live){
 // Send the confirmed guest step on this frame, even when 95 ms movement
 // and the regular 30 Hz send clock fall out of phase.
 if(peers[p.i]&&lobbyRoom.socket?.sendState)inputDirty=true
 const prev=Math.abs(p.x-x)+Math.abs(p.y-y)===1?key(p.x,p.y):-1
 p.x=x;p.y=y;mark(p,prev)
 }
 collectPowers()
 modeTick()
}
const mask=document.createElement('canvas'),base=document.createElement('canvas'),g=base.getContext('2d')
let cache='',hud='',lastDraw=0
// Batch strokes by player and opacity. Separate subpaths keep portal gaps open.
function paintTrails(state,ctx,t){
 const groups=state.p.map(()=>[])
 for(const k in state.trail){
   const [i,birth,prev]=state.trail[k],p=state.p[i]
   const x=k%cols*10,y=Math.floor(k/cols)*10
   const opacity=O.endless?16:Math.max(0,Math.min(16,Math.round(16*(.22+(30000-t+birth)/3800))))
   if(p.pattern){
     ctx.globalAlpha=opacity/16
     ctx.fillStyle=p.color
     const pad=p.pattern===1?2:1
     ctx.fillRect(x+pad,y+pad,10-pad*2,10-pad*2)
     if(p.pattern===2){ctx.fillStyle='#111529';ctx.fillRect(x+3,y+3,4,4)}
   }else{
     const path=groups[i][opacity]??=new Path2D()
     const linked=state.trail[prev]?.[0]===i
     path.moveTo(x+5,y+5)
     path.lineTo(linked?prev%cols*10+5:x+5,linked?Math.floor(prev/cols)*10+5:y+5)
   }
 }
 ctx.lineCap='round'
 for(const p of state.p){
   ctx.strokeStyle=p.color
   groups[p.i].forEach((path,opacity)=>{
     if(!O.lite&&p.glow){
       ctx.globalAlpha=opacity/16*p.glow*.03
       ctx.lineWidth=10
       ctx.stroke(path)
     }
     ctx.globalAlpha=opacity/16
     ctx.lineWidth=6
     ctx.stroke(path)
     visual28.trail(ctx,p,path)
   })
 }
 ctx.globalAlpha=1
}
function paint(G,c,mode){
 const W=canvas.width,H=canvas.height,t=G.t,r=G.r*10
 const fade=t>27000&&!O.endless?Math.floor(t/125):0
 const signature=[mode,G.serial,W,r,fade,Number(O.shrink&&t%15000>=12000),G.items.length,...G.p.map(p=>p.next+Number(p.live))].join(' ')
 if(cache!==signature){
 cache=signature
 if(base.width!==W){base.width=W;base.height=H}
 g.clearRect(0,0,W,H);g.drawImage(grid,0,0)
 if(G.obj?.kind==='territory')territory.paint(G,g)
 paintTrails(G,g,t)
 if(mode==='menu'&&!O.shuffle&&!O.blocks&&!O.map){
 for(const p of G.p){
 if(!p.live)continue
 g.strokeStyle=p.color;g.lineWidth=6;g.beginPath()
 g.moveTo(dx[p.d]===0?p.x*10+5:dx[p.d]>0?0:W,dy[p.d]===0?p.y*10+5:dy[p.d]>0?0:H)
 g.lineTo(p.x*10+5,p.y*10+5);g.stroke()
 }}
 for(const b of G.blocks){
 if(b.until)continue
 g.fillStyle=b.v?'#ff9677':'#b392ff';g.fillRect(b.x*10,b.y*10,b.w*10,b.h*10)
 g.fillStyle='#463664';g.fillRect(b.x*10+2,b.y*10+2,b.w*10-4,b.h*10-4)
 }
 portals.paint(G,g)
 g.textAlign='center';g.font='bold 17px Arial'
 for(const a of G.items){
 const x=a.x*10+5,y=a.y*10+5
 g.fillStyle=powerColors[a.type]+'26';g.fillRect(x-15,y-15,30,30);g.fillStyle=powerColors[a.type];g.beginPath();g.arc(x,y,12,0,7);g.fill();g.fillStyle='#15152b';g.fillText(icons[a.type],x,y+6)
 }
 if(r){g.fillStyle='#381f39';g.fillRect(0,0,W,r);g.fillRect(0,H-r,W,r);g.fillRect(0,r,r,H-2*r);g.fillRect(W-r,r,r,H-2*r)}
 if(O.shrink&&t%15000>=12000&&G.r<rows/2-10){g.strokeStyle='#ff935f';g.lineWidth=2;g.strokeRect(r+20,r+20,W-r*2-40,H-r*2-40)}
 }
 c.clearRect(0,0,W,H);c.drawImage(base,0,0)
 visual28.bursts(c,G,mode)
 deployables.paint(G,c)
 if(challenges.has(G.obj?.kind))challenges.paint(G,c)
 else if(G.obj?.kind==='king')objectives.paint(G,c)
 if(O.dark&&(mode==='run'||mode==='pause')){
 const m=mask.getContext('2d');mask.width=W;mask.height=H
 m.fillStyle='#050611fa';m.fillRect(0,0,W,H);m.globalCompositeOperation='destination-out'
 m.fillStyle='#000'
 for(const p of G.p)if(p.live){m.beginPath();m.arc(p.x*10+5,p.y*10+5,120,0,Math.PI*2);m.fill()}
 c.drawImage(mask,0,0)
 }
 const smooth=guest&&c.canvas===canvas&&mode==='run'&&!G.ready
 const now=smooth?performance.now():0
 for(const actor of G.p){
 if(!actor.live)continue
 const sample=smooth?guestMotion.sample(actor,G,actor.i===guest,now):null
 const p=sample?.p??actor
 const animationTime=sample?.t??t
 let f=mode==='run'&&!G.ready?Math.max(0,1-(p.next-animationTime)/(p.period||95)):0

 const heading=sample?.d??(p.q.length?p.q[0]:p.d)
 // Do not show an uncommitted step through a trail before the bot turns.
 if(p.bot&&sample?.d==null&&G.trail[key(p.x+dx[heading],p.y+dy[heading])]&&p.ghost<=t&&G.obj?.kind!=='territory')f=0
 const x=sample?.x!=null?Math.max(5,Math.min(W-5,sample.x*10+5)):(p.x+dx[heading]*f)*10+5
 const y=sample?.y!=null?Math.max(5,Math.min(H-5,sample.y*10+5)):(p.y+dy[heading]*f)*10+5
 if(!p.pattern&&(f>0||sample?.x!=null)){
 c.save();c.beginPath();c.moveTo(p.x*10+5,p.y*10+5)
 if(sample?.bends)for(const [u,v] of sample.bends)c.lineTo(u*10+5,v*10+5)
 c.lineTo(x,y);c.strokeStyle=p.color;c.lineWidth=6;c.lineCap='round';c.stroke();c.restore()
 }
 c.save();c.translate(x,y);c.fillStyle=p.color
 paintEffects(p,c,t)
 if(sample?.intent!=null&&sample.intent!==heading){
   // Show the queued turn immediately, even while the next grid step is pending.
   c.save();c.rotate(sample.intent*Math.PI/2);c.beginPath()
   c.moveTo(10,-3);c.lineTo(14,0);c.lineTo(10,3);c.strokeStyle=p.color;c.lineWidth=2;c.stroke();c.restore()
 }
 if(O.game==='teams'){
   c.strokeStyle=p.i%2?'#ff85bb':'#6accff'
   c.lineWidth=2
   c.beginPath();c.arc(0,0,16,0,Math.PI*2);c.stroke()
   c.setLineDash([])
 }
 const pass=p.pass?.[0]>t?p.pass[1]:null
 c.font='600 13px Arial';c.textAlign='center';c.globalAlpha=pass?1:.55
 const labelX=Math.min(W-55,Math.max(55,x))-x,labelY=y<26?23:-15
 if(pass){c.strokeStyle='#090e1c';c.lineWidth=3;c.strokeText(pass,labelX,labelY,102)}
 c.fillText(pass||p.name,labelX,labelY,102)
 c.globalAlpha=p.ghost>t?.5:1;c.rotate(heading*Math.PI/2)
 if(!O.lite){c.shadowBlur=p.glow;c.shadowColor=p.color}
 visual28.ship(c,p,t)
 if(p.shield){c.beginPath();c.arc(0,0,13,0,7);c.strokeStyle='#fff';c.stroke()}
 c.restore()
 }
 if(G.obj?.kind==='race')objectives.paint(G,c)
 if(c.canvas!==canvas)return
 particles=particles.filter(a=>{
 const f=(performance.now()-a.t)/600;if(f>=1)return false
 c.fillStyle=a.color;c.globalAlpha=1-f;c.fillRect(a.x*10+5+Math.sin(a.v)*f*80,a.y*10+5+Math.cos(a.v)*f*80,5,5);return true
 });c.globalAlpha=1
}
function render(){
 career29.sync()
 const t=G.t
 const lobby=mode==='menu'&&!guest
 document.body.classList.toggle('lobby',lobby)
 if(lobby){
   const ids=Object.keys(games)
   text('modeNumber','MOD  '+String(ids.indexOf(O.game)+1).padStart(2,'0')+' / '+ids.length)
   const [title,,rules,color]=games[O.game]
   by('modeTitle').innerHTML=gameIcon(O.game)
   by('modeTitle').append(title)
   by('poster').style.setProperty('--accent',color)
   text('rule',rules)
   visual28.menu(G)
   text('emblem',profiles[0].avatar)
   by('emblem').style.color=profiles[0].color
   if(document.activeElement!==by('nick'))by('nick').value=profiles[0].name
 }
 touchControls()
 const status=G.p.map(p=>{
   const detail=modeStatus(p)
   if(p.waiting)return detail
   const user=p.bot?'Bot · '+levels[p.level]:guest?(guest===p.i?'Sen · '+labels[0]:'Online'):peers[p.i]?'Online':labels[p.i]
   const jump=O.jump&&p.emp<=t?' · ↗ '+(p.cd>t?Math.ceil((p.cd-t)/1000)+'s':'Hazır'):''
   const effects=(p.shield?' ⬡':'')+(p.ice>t?' ❄':'')+(p.ghost>t?' ◌':'')+(p.turbo>t?' ⚡':'')+effectTimers(p,t)
   const returning=mode==='run'||mode==='pause'
   const out=!p.returnAt?'Elendi':returning?'Dönüş '+Math.ceil((p.returnAt-t)/1000)+' sn':''
   return [detail,p.live?user+jump+effects:out].filter(Boolean).join(' · ')
 })
 const h=mode+O.game+O.power+O.inventory+G.p.map(p=>p.inventory?.join(',')).join('|')+G.serial+G.deaths.length+status.join()+score.join()+G.p.map(p=>p.name+p.color+p.avatar).join()+Math.ceil(G.ready/1000)+O.map+O.goal
 if(h!==hud){
 hud=h;by('scores').textContent=''
 for(const p of G.p){
 const a=document.createElement('article');a.style.color=p.color
 a.innerHTML='<b></b><span></span><small></small>';a.children[0].textContent=score[p.i];a.children[1].textContent=p.avatar+' '+p.name;a.children[2].textContent=status[p.i]
 if(O.power&&O.inventory&&p.inventory)renderSlots(a,p)
 by('scores').append(a)
 }
 $('aside').hidden=mode==='run'&&!G.ready
 by('cup').hidden=mode!=='end'
 const game=games[O.game]
 const classic=O.game==='classic'
 const intro=classic?'İZİNİ BIRAK':game[0].toLocaleUpperCase('tr')
 const target=G.bracket?tournament.hint():(G.mapName||maps[O.map])+' · '+O.goal+' puan · '+(classic?(O.jump?'İz atlama açık':'Son kalan kazanır'):game[1])
 text('stage',mode==='menu'?(guest||lobbyRoom.active||Object.keys(peers).length?'ÇEVRİM İÇİ':G.p.some(p=>p.bot)?'BOTA KARŞI':'YEREL MAÇ'):mode==='round'?'TUR SONU':mode==='end'?'MAÇ SONU':'')
 $('h2').textContent=lobby?'Maç kur':mode==='menu'?intro:mode==='pause'?'Mola':mode==='run'?Math.ceil(G.ready/1000):winnerLabel()
 const outcome=score.join('  /  ')+'  ·  '+(G.t/1000).toFixed(1)+' sn'
 text('hint',mode==='run'?'Hazır ol':mode==='menu'?target:mode==='pause'?game[0]:outcome)
 by('play').hidden=!!guest||mode==='run'
 by('roomReturn').hidden=!guest||!lobbyRoom.active||mode==='run'
 text('roomReturn',mode==='end'?'Rövanş için odaya dön':'Odaya dön')
 by('switchGame').hidden=!!guest||mode!=='menu'||lobbyRoom.active
 by('prevMode').disabled=by('nextMode').disabled=lobbyRoom.active
 by('games').disabled=!!guest||lobbyRoom.active
 by('loadout').disabled=!!guest
 by('loadout').classList.toggle('active',!!O.power)
 $('main').classList.toggle('inventory',!!(O.power&&O.inventory))
 tournament.draw()
 roundPanel()
 visual28.panel(G,mode)
 text('play',mode==='pause'?'Devam et':mode==='round'?(G.bracket?tournament.next():'Sonraki tur'):mode==='end'?'Rövanş ▸':'Oyna ▸')
 }
 const objective=modeHint()
 text('clock',games[O.game][0]+' · '+(objective||Math.floor(t/1000)+' sn · '+(O.endless?'Sonsuz iz':'30 sn iz'))+(G.bracket?'':' · '+O.goal+' puan'))
 text('msg',G.until>t?G.notice:guest?labels[0]:mode==='run'?'Boşluk · Mola':'')
 by('feed').hidden=mode!=='run'||!G.deaths?.some(e=>t-e.t<3200)
 paint(G,c,mode)
}
click('details',showStats)
click('replay',showReplay)
function pause(){mode='pause';render()}
function play(){
 if(guest)return
 if(mode!=='run'&&!lobbyRoom.canStart()){
   if(!dialog.open)lobbyRoom.open()
   return
 }
 by('count').blur()
 if(!ac&&window.AudioContext)ac=new AudioContext()
 if(ac)ac.resume()
 if(mode==='run')return pause()
 if(mode==='end')reset(null,true)
 if(mode==='round'){mode='run';setup()}
 mode='run';frameTime=performance.now();tone(480);render()
}
click('play',play);click('reset',reset);by('count').onchange=reset
click('solo',()=>{
 if(mode!=='menu'||guest||lobbyRoom.active||Object.keys(peers).length)return
 soloMatch=true
 G.p.forEach(p=>{p.bot=p.i>0})
 play()
})
// Keyboard and touch controls share one host/guest dispatch path.
function sendAction(slot,code){
 if(!Number.isInteger(code)||code<0||code>6||dialog.open||mode!=='run'||G.ready>0)return
 if(guest){
   if(slot===0&&channel?.readyState==='open'){
     channel.send(String(code))
     if(code<4)guestMotion.turn(G.p[guest],code,performance.now())
   }
 }else if(!peers[slot]&&!G.p[slot]?.bot)steer(G.p[slot],code)
}
onkeydown=e=>{
 if(e.target===by('nick')){if(e.code==='Enter')e.target.blur();return}
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='SELECT'&&document.activeElement===by('count')&&e.code!=='Space'&&mode!=='run')return
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)play();return}
 keys.forEach((list,i)=>{
 const d=list.indexOf(e.code)
 if(d<0||e.repeat)return
 e.preventDefault()
 sendAction(i,d)
 })
}
onblur=()=>{if(mode==='run'&&!guest&&!Object.keys(peers).length)pause()}
let inputDirty=false,drawnGuestState=null
document.addEventListener('visibilitychange',guestMotion.clear)
function loop(now){
 const delta=Math.max(0,Math.min(150,now-frameTime));frameTime=now
 if(!guest&&mode==='run'){
 acc+=delta
 while(acc>=5&&mode==='run'){update();acc-=5}
 }
 if(!guest&&Object.keys(peers).length){
   const rate=mode!=='run'?250:G.ready?50:(lobbyRoom.socket?.sendState?1000/30:50)
   if(inputDirty||now-lastSend>=rate-0.5){
     broadcast()
     lastSend=now
     inputDirty=false
   }
 }
 if((mode==='run'||particles.length||!cache||!cache.startsWith(mode+' '))&&(!O.lite||guest||now-lastDraw>=32)){
 // A guest animates every refresh, but the HUD only changes on a new snapshot.
 if(guest&&mode==='run'&&drawnGuestState===G)paint(G,c,mode)
 else render()
 drawnGuestState=guest?G:null
 lastDraw=now;frames++
 }
 if(now-fpsAt>=1000){
   const speed=Math.round(frames*1000/(now-fpsAt))+' FPS'
   if(guest&&O.fps)guestLink.poll(now)
   const ping=lobbyRoom.ping??guestLink.ping
   const link=guest?' · Ping '+(ping==null?'—':ping+' ms')+' · Jitter '+guestMotion.jitter+' ms · '+guestLink.route:''
   const network=guest&&guestMotion.interval?' · Paket '+guestMotion.interval+' ms':''
   const ack=guest&&guestMotion.ackMs?' · Komut '+guestMotion.ackMs+' ms':''
   text('fps',O.fps&&mode==='run'?speed+link+network+ack:'')
   frames=0;fpsAt=now
 }
 requestAnimationFrame(loop)
}
let pending=null,slot=0
const guestSlots=[1,2,3]
const openSlot=()=>guestSlots.find(i=>i<count&&!peers[i])
function broadcast(){
 const socket=lobbyRoom.socket
 if(socket){
   if(socket.sendState)socket.sendState({G,score,O,mode,count})
   else if(socket.readyState===1&&socket.bufferedAmount<65000)socket.send('!'+JSON.stringify({G,score,O,mode,count}))
   return
 }
 const links=Object.values(peers).filter(ch=>ch.readyState==='open'&&ch.bufferedAmount<65000)
 if(!links.length)return
 const packet=JSON.stringify({G,score,O,mode,count})
 for(const ch of links){
 for(let i=0;i<packet.length;i+=12000)ch.send((i+12000>=packet.length?'!':'+')+packet.slice(i,i+12000))
 }
}
function connect(pc,ch,index,host){
 let buffer='',previous=null
 ch.onopen=()=>{
 if(host){if(!G.p[index]||peers[index]){ch.close();return}peers[index]=ch;G.p[index].bot=false;by('count').disabled=true}
 else{
 // A late connection must not discard a new local drawing.
 if(dialog.open&&by('studio')){pending=null;ch.close();return}
 guestLink.reset(pc||ch.room?.ws.peerConnection,ch.room?.internet||pc?'Bilinmiyor':'Sunucu')
 guestLink.poll(performance.now())
 guestMotion.clear();guest=index;channel=ch;replay.start(null);particles=[]
 for(let id of ['count','profile','maps','modes','loadout','reset'])by(id).disabled=true
 }
 pending=null
 if(!ch.room&&(!host||by('net')))dialog.close()
 hud='';render()
 }
 ch.onclose=()=>{
 if(host){if(peers[index]!==ch)return;delete peers[index];setRoster();if(mode==='run')pause();hud='';render()}
 else if(channel===ch){guestMotion.clear();location.reload()}
 }
 ch.onmessage=e=>{
 if(host){
   if(/^[0-6]$/.test(e.data)&&mode==='run'&&!G.ready){
     const p=G.p[index]
     if(+e.data<4)p.turnAck=(p.turnAck||0)+1
     steer(p,+e.data)
     inputDirty=true
   }
   return
 }
 buffer+=e.data.slice(1)
 if(buffer.length>(ch.room?2000000:500000)){ch.close();return}
 if(e.data[0]!=='!')return
 try{
 const data=unpackSnapshot(JSON.parse(buffer),previous);buffer=''
 const continuous=mode==='run'&&data.mode==='run'&&G.serial===data.G.serial&&count===data.count
 const reuse=continuous&&data.G.trail===G.trail&&data.G.blocks===G.blocks&&
   data.G.r===G.r&&data.G.items===G.items&&data.G.obj?.spans===G.obj?.spans
 previous=data
 if(![2,3,4].includes(data.count)||index>=data.count)throw Error()
 if(count!==data.count)size(data.count)
 if(!continuous)by('count').value=data.count
 ;({G,score,O,mode}=data)
 if(!O.game)O.game='classic'
 if(G.deaths)replay.receive(G)
 guestMotion.push(G,mode,performance.now(),lobbyRoom.ping??guestLink.ping)
 if(!reuse)cache=''
 // Multiple arrivals in one display frame need just one paint.
 if(!continuous)render()
 }catch{ch.close()}
 }
}
function legacyOnline(embedded){
 const legacy='<details id="net"><summary>Diğer bağlantı seçenekleri</summary><p>WebRTC için davet ve yanıt kodlarını sırayla paylaş. Google STUN kullanılır. Ağ adresin karşı tarafa görünebilir.</p><div id="direct"></div><button id="leave">Bağlantıları kes ve yenile</button></details>'
 if(embedded)body.insertAdjacentHTML('beforeend',legacy)
 else{show('Online',legacy);by('net').open=!!guest}
 click('leave',()=>location.reload())
 if(guest){text('direct','Bağlı · Oyuncu '+(guest+1));return}
 by('direct').innerHTML='<textarea id="input" placeholder="Gelen kodu buraya yapıştır"></textarea><nav><button id="offer">Davet oluştur</button><button id="answer">Yanıt oluştur</button><button id="join">Yanıtla bağlan</button></nav><p id="report"></p><textarea readonly id="output" placeholder="Paylaşacağın kod"></textarea><button id="copy">Kodu kopyala</button>'
 let endpoint=read('iz.relay','')
 if(location.port==='8765')endpoint=location.origin
 by('direct').insertAdjacentHTML('beforeend','<div><h4>Özel oda sunucusu · Eski sürüm</h4><p>Paketle gelen sunucunun adresini gir. Ev sahibi oda açar ve kodu özel olarak paylaşır. Konuk kodu yukarıdaki alana yapıştırır.</p><input id="url" placeholder="https://…"><button id="create">Oda aç</button><button id="enter">Odaya gir</button></div>')
 by('url').value=endpoint
 for(let id of ['create','enter'])click(id,()=>{
 try{
 const host=id==='create',index=openSlot()
 if(host&&!index){text('report','Boş yer yok.');return}
 if(!host&&Object.keys(peers).length)return
 const u=new URL(by('url').value)
 if(!['https:','wss:'].includes(u.protocol)&&!['localhost','127.0.0.1'].includes(u.hostname))throw Error()
 save('iz.relay',u.origin)
 u.protocol=['https:','wss:'].includes(u.protocol)?'wss:':'ws:'
 u.pathname='/room';u.search=host?'host='+index:'room='+encodeURIComponent(by('input').value.trim())
 if(pending)pending.close()
 const ws=pending=new WebSocket(u)
 ws.onclose=()=>{if(by('report')&&pending===ws)text('report','Bağlantı kurulamadı. Adresi ve oda kodunu kontrol et.')}
 ws.onmessage=e=>{
 if(e.data.startsWith('code ')){by('output').value=e.data.slice(5);text('report','Oda kodunu paylaş.');return}
 if(!/^start [123]$/.test(e.data))return
 const ch={send:v=>ws.send(v),close:()=>ws.close(),get readyState(){return ws.readyState===1?'open':'closed'},get bufferedAmount(){return ws.bufferedAmount}}
 connect(null,ch,+e.data.slice(-1),host)
 ws.onmessage=ch.onmessage;ws.onclose=ch.onclose;ch.onopen()
 }
 }catch{text('report','Geçerli bir HTTPS sunucu adresi gir.')}
 })
 click('copy',()=>{by('output').select();document.execCommand('copy')})
 for(const id of ['offer','answer','join'])click(id,async()=>{
 const report=by('report'),out=by('output')
 try{
 report.textContent='Bağlantı hazırlanıyor…'
 const host=id==='offer',data=host?null:JSON.parse(atob(by('input').value.trim()))
 if(id==='join'){
 if(!pending||data.s!==slot||data.d.type!=='answer')throw Error()
 await pending.setRemoteDescription(data.d);report.textContent='Bağlantı bekleniyor…';return
 }
 if(!host&&(Object.keys(peers).length||!guestSlots.includes(data.s)||data.d.type!=='offer'))throw Error()
 if(pending)pending.close()
 slot=host?openSlot():data.s
 if(!slot){report.textContent='Boş oyuncu yeri yok.';return}
 const pc=pending=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
 const index=slot
 pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')report.textContent='Bağlantı kurulamadı. Yeni bir davet deneyin.'}
 if(host)connect(pc,pc.createDataChannel('iz'),index,true)
 else{pc.ondatachannel=e=>connect(pc,e.channel,index,false);await pc.setRemoteDescription(data.d)}
 await pc.setLocalDescription(host?await pc.createOffer():await pc.createAnswer())
 for(let i=0;i<40&&pc.iceGatheringState!=='complete';i++)await new Promise(r=>setTimeout(r,100))
 if(!pc.localDescription.sdp.includes('candidate:')){
 report.textContent='WebRTC ağ adresi bulamadı. Özel oda sunucusu seçeneğini kullanabilirsin.';return
 }
 out.value=btoa(JSON.stringify({s:index,d:pc.localDescription}));report.textContent=(host?'Daveti':'Yanıtı')+' paylaş · Oyuncu '+(index+1)
 }catch{report.textContent='Kod veya bağlantı hatası. Davet ve yanıtı kontrol edin.'}
 })
}
click('online',()=>arenaOnline.playing?arenaOnline.open():lobbyRoom.open())
click('roomReturn',lobbyRoom.open)
lobbyRoom.init()
setupControls()
const touchControls=setupTouchControls()
arenaOnline.init()
career29.init()
reset();requestAnimationFrame(loop)

;window.dispatchEvent(new Event("iz-mounted"))
