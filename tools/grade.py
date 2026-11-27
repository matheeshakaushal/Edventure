import os, sys, numpy as np
from PIL import Image, ImageFilter
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')+os.sep
def hexrgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (0,2,4)],float)/255
def lum(a): return a[...,0]*.2126+a[...,1]*.7152+a[...,2]*.0722
def gmap(L, stops):
    out=np.zeros(L.shape+(3,))
    xs=[s[0] for s in stops]
    for c in range(3): out[...,c]=np.interp(L,xs,[s[1][c] for s in stops])
    return out
def softlight(a,b): return np.where(b<.5, a-(1-2*b)*a*(1-a), a+(2*b-1)*(np.sqrt(a)-a))
def lime_fusion(a):
    L=lum(a)
    g=gmap(L,[(0,hexrgb('#1E3326')),(.45,hexrgb('#7FA35A')),(.8,hexrgb('#E4F68A')),(1,hexrgb('#FAFAF6'))])
    a=a*.74+softlight(a,g)*.26
    a[...,2]=a[...,2]*.96
    # gentle daylight lift and clean contrast
    a=np.clip((a-.5)*1.05+.5+.015,0,1)
    a=a**0.97
    return a
def crimson_midnight(a):
    h,w,_=a.shape
    L=lum(a)
    r,g,b=a[...,0],a[...,1],a[...,2]
    red=np.clip((r-np.maximum(g,b))*3.2-.15,0,1)  # keep the crimson detail
    gray=L[...,None]
    cool=gmap(L,[(0,hexrgb('#0F151A')),(.35,hexrgb('#243139')),(.7,hexrgb('#6E7F86')),(1,hexrgb('#E9EEEA'))])
    base=a*.35+cool*.65
    out=base*(1-red[...,None])+np.clip(a*np.array([1.05,.9,.92]),0,1)*red[...,None]
    # directional light from the upper left and a soft vignette
    yy,xx=np.mgrid[0:h,0:w]
    d=(xx/w*0.75+yy/h*0.55)
    light=np.clip(1.12-d*.55,0.55,1.12)
    vx=(xx/w-.5)**2+(yy/h-.5)**2
    vig=np.clip(1-vx*.9,0.55,1)
    out=out*(light*vig)[...,None]
    return np.clip(out**1.06,0,1)
def run(src,dst,fn,size=None,q=84):
    im=Image.open(A+src).convert('RGB')
    if size: im.thumbnail(size,Image.LANCZOS)
    a=np.asarray(im).astype(float)/255
    o=Image.fromarray((fn(a)*255+.5).astype('uint8'))
    o.save(A+dst,'WEBP',quality=q,method=6)
    print(dst,o.size)
LF={'lime':lime_fusion,'night':crimson_midnight}
for c in ['uk','au','nz','ca']:
    for i in (1,2,3):
        run(f'{c}-{i}.webp',f'lf-{c}-{i}.webp',lime_fusion)
for src,dst in [('uk-2.webp','cm-uk-2.webp'),('nz-2.webp','cm-nz-2.webp'),('nz-1.webp','cm-nz-1.webp'),('au-1.webp','cm-au-1.webp'),('ca-3.webp','cm-ca-3.webp'),('art-library.jpg','cm-library.webp'),('art-study.jpg','cm-study.webp'),('art-arrival.jpg','cm-arrival.webp')]:
    run(src,dst,crimson_midnight)
# lighter hero landscapes for faster decoding
for n in ['uk','au','nz','ca','europe','europe-night']:
    im=Image.open(A+f'scene-{n}.webp'); im=im.convert('RGB'); im.thumbnail((1600,1600),Image.LANCZOS); im.save(A+f'scene-{n}-1600w.webp','WEBP',quality=82,method=6); print(n,im.size)
