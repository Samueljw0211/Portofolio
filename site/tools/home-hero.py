import sys; sys.argv=['x','/tmp/claude-0/figma']
src=open('tools/compose.py').read().split('# Hora')[0]
exec(src)
def wall(W,H,names,pw,x0,top,gap,stagger):
    c=Image.new('RGBA',(W,H),GROUND+(255,))
    x=x0
    for i,nm in enumerate(names):
        p=phone(nm,pw,2.17 if nm.startswith('recipe') else None)
        shadow_paste(c,p,(x,top+(stagger if i%2 else 0)),blur=36,alpha=70); x+=pw+gap
    return c
im=wall(2400,1600,['hora-focus-hearing','recipe-home','hora-hearing-everyone','recipe-recipe'],240,1220,480,36,96)
im.convert('RGB').save('img/work/home-hero-2400.webp',quality=80,method=6)
im.resize((1200,800),Image.LANCZOS).convert('RGB').save('img/work/home-hero-1200.webp',quality=80,method=6)
ph=wall(780,975,['hora-focus-hearing','recipe-home','hora-hearing-everyone'],210,45,330,30,60)
ph.convert('RGB').save('img/work/home-hero-780x975.webp',quality=80,method=6)
print('ok')
