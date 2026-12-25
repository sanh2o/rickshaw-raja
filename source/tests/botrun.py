# Plays whole working days with a keyboard bot: python3 botrun.py 3   (needs Playwright and Chrome)
import sys,json,os
HERE=os.path.dirname(os.path.abspath(__file__));GAME=os.environ.get('GAME',os.path.join(HERE,'..','..','site','index.html'))
from playwright.sync_api import sync_playwright
code=open(os.path.join(HERE,'bot.js')).read()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':400,'height':240});pg.on('pageerror',lambda e:print('ERR',str(e)[:600]));pg.on('console',lambda m:None if 'GPU' in m.text else print('LOG',m.text[:500]))
    pg.goto('file://'+os.path.abspath(GAME));pg.wait_for_function('window.__rr&&window.__rr.ready',timeout=120000);pg.evaluate("__rr.stop()")
    for run in range(int(sys.argv[1]) if len(sys.argv)>1 else 1):
        res=pg.evaluate("async()=>{const r=__rr,S=r.S,D=r.D;"+code.replace('FROM',sys.argv[2] if len(sys.argv)>2 else '0')+"\n}")
        cols=['ride','pickT','rideT','kmh','stars','mood','pay','onTime','crash','cuts','bumps','wall','keys','x','STUCK']
        print(' '.join(c.ljust(8) for c in cols))
        for o in res['out']: print(' '.join(str(o.get(c,'')).ljust(8) for c in cols))
        print(res['mode'],res['t'],'s game,',res['wallclock'],'s real')
        pg.evaluate("__rr.home()")
    b.close()
