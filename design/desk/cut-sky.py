import cv2,numpy as np,sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None;out=sys.argv[1];rng=np.random.default_rng(4)
def go(n,im,seedfg,W,sea=None,flood=None):
    h,w=im.shape[:2];s=900/w;sm=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);H,Wd=sm.shape[:2]
    m=np.full((H,Wd),cv2.GC_PR_BGD,np.uint8);m[int(H*seedfg):]=cv2.GC_FGD;m[:int(H*.05)]=cv2.GC_BGD
    g=cv2.cvtColor(sm,cv2.COLOR_BGR2GRAY).astype(np.float32);ed=np.abs(g-cv2.GaussianBlur(g,(0,0),6));
    if n=='home': m[(g<62)&(np.arange(H)[:,None]>H*.12)]=cv2.GC_PR_FGD
    else: m[(ed>7)]=cv2.GC_PR_FGD
    cv2.grabCut(sm,m,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK)
    fg=np.isin(m,(1,3)).astype(np.uint8);k,lab=cv2.connectedComponents(fg);fg=(lab==lab[H-2,Wd//2]).astype(np.uint8)
    _,l2,st,_=cv2.connectedComponentsWithStats(1-fg);big=1+np.argmax(st[1:,4]);fg=(l2!=big).astype(np.float32)
    if n=='istanbul':
        f=cv2.GaussianBlur(sm,(0,0),.6).astype(np.float32);yy,xx=np.mgrid[0:H,0:Wd].astype(np.float32);yy/=H;xx/=Wd
        B=np.dstack([np.ones_like(xx),xx,yy,xx*xx,yy*yy,xx*yy]);K=np.zeros((H,Wd),bool);K[:int(H*.12)]=1;K[:int(H*.38),int(Wd*.66):]=1;K[:int(H*.34),:int(Wd*.15)]=1
        co=np.linalg.lstsq(B[K],f[K],rcond=None)[0];d=np.linalg.norm(f-B@co,axis=2);sky=(d<13)&(yy<.5);sky=sky.astype(np.uint8)
        _,l2=cv2.connectedComponents(sky,connectivity=4);fg=(l2!=l2[2,Wd//2]);fg=cv2.morphologyEx(fg.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3)));_,l3,s3,_=cv2.connectedComponentsWithStats(fg);keep=l3==l3[H-2,Wd//2]
        for i in range(1,len(s3)):
            if s3[i,4]>25 and s3[i,1]>H*.1: keep|=l3==i
        fg=keep.astype(np.float32)
    else:
        q=Wd/1300
        for r in ((698,309,822,395),(786,262,848,395)): fg[int(r[1]*q):int(r[3]*q),int(r[0]*q):int(r[2]*q)]=1
    Hh=int(h*W/w);im=cv2.resize(im,(W,Hh),interpolation=cv2.INTER_LANCZOS4)
    if W>w: im=cv2.addWeighted(im,1.5,cv2.GaussianBlur(im,(0,0),1.6),-.5,0)
    a=cv2.GaussianBlur(cv2.resize(fg,(W,Hh),interpolation=cv2.INTER_CUBIC),(0,0),1.3);a=np.clip((a-.45)*2.4,0,1)
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32);loc=cv2.GaussianBlur(g,(0,0),W/160);# Night lights: find the photo's real windows (small, dark, boxy) and switch on some of them
    lo,hi=(10,420) if n=='home' else (5,110)
    big=cv2.resize(g,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC);dk=((cv2.GaussianBlur(big,(0,0),W/110)-big)>11).astype(np.uint8);dk=cv2.morphologyEx(dk,cv2.MORPH_OPEN,np.ones((2,2)))
    _,lb,sb,_=cv2.connectedComponentsWithStats(dk,connectivity=4);w_,h_,ar=sb[:,2],sb[:,3],sb[:,4]/4
    good=(ar>lo)&(ar<hi)&(sb[:,4]/(w_*h_)>.58)&(w_/h_<4)&(h_/w_<3.2);on=good&(rng.random(len(sb))<(.34 if n=='home' else .3));on[0]=False
    val=np.where(on,.45+.55*rng.random(len(sb)),0).astype(np.float32);print(n,'windows',good.sum(),'lit',on.sum())
    L=cv2.GaussianBlur(cv2.resize(val[lb],(W,Hh),interpolation=cv2.INTER_AREA),(0,0),.6)*(a>.9)
    yy,xx=np.mgrid[0:Hh,0:W].astype(np.float32);yy/=Hh;xx/=W;S=np.zeros_like(L);F=np.zeros_like(L)
    if sea: L*=(yy<sea);S=np.clip((yy-sea)/.01,0,1)
    if flood: x0,x1,y0,y1=flood;F=((xx>x0)&(xx<x1)&(yy>y0)&(yy<y1)).astype(np.float32);F=cv2.GaussianBlur(F,(0,0),W/70)*a
    rgb=cv2.cvtColor(im,cv2.COLOR_BGR2RGB);Image.fromarray(np.dstack([rgb,(a*255).astype(np.uint8)])).save(f'{out}/{n}.webp',quality=80,method=6,exact=True)
    Image.fromarray((np.dstack([L,S,F])*255).astype(np.uint8)).save(f'{out}/{n}-mask.webp',quality=88,method=6)
    p=np.zeros((Hh,W,3),np.float32);p[...]=(255,0,200);p=p*(1-a[...,None])+rgb*a[...,None];p[...,0]+=L*255;Image.fromarray(np.clip(p,0,255).astype(np.uint8)).resize((680,680*Hh//W)).save(f'cand/chk_{n}.png')
def boats(im):
    """Paint water over the three moving boats in the photo: the site sails 3D ones instead."""
    o=im.copy()
    for k,(x0,y0,x1,y1) in enumerate([(385,535,572,605),(222,600,360,666),(770,607,910,673)]):
        if k: dx=150 if k==1 else -150;src=im[y0:y1,x0+dx:x1+dx]
        else: src=cv2.resize(im[y0:y1,590:722],(x1-x0,y1-y0),interpolation=cv2.INTER_CUBIC)
        f=np.zeros(src.shape[:2],np.float32);f[5:-5,7:-7]=1;f=cv2.GaussianBlur(f,(0,0),3)[...,None]
        o[y0:y1,x0:x1]=(src*f+o[y0:y1,x0:x1]*(1-f)).astype(np.uint8)
    return o
rd=lambda p:cv2.cvtColor(np.array(Image.open(p).convert('RGB')),cv2.COLOR_RGB2BGR)
j=rd('cand/jhb.jpg');h,w=j.shape[:2]
go('istanbul',boats(rd('cand/ist.bin')),.52,2048,sea=.75,flood=(.17,.63,.1,.47))
go('home',j[int(h*.2):int(h*.72),int(w*.22):int(w*.72)],.66,2048)
