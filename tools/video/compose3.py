import json, subprocess, os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W='/tmp/claude-0/-home-user-attendance-app/ac50abb7-609d-5e3d-a054-98fd964f89e3/scratchpad/w/'
AUD='/tmp/claude-0/-home-user-attendance-app/ac50abb7-609d-5e3d-a054-98fd964f89e3/scratchpad/vid3/audio/'
OUT='/tmp/claude-0/-home-user-attendance-app/ac50abb7-609d-5e3d-a054-98fd964f89e3/scratchpad/vid3/'
QR='/home/user/attendance-app/qr/attendance-qr.png'
FD=lambda w,s: ImageFont.truetype(f'/usr/share/fonts/opentype/inter/InterDisplay-{w}.otf', s)
F=lambda w,s: ImageFont.truetype(f'/usr/share/fonts/opentype/inter/Inter-{w}.otf', s)
d=json.load(open(W+'frames3.json')); fr=d['frames']; marks={m['i']:m['t'] for m in d['marks']}; end=d['end']
dur=[float(x) for x in open(W+'vid_dur3.txt').read().split()]
CW,CH=1080,1920; SX,SY,SW,SH=190,330,700,1544
# 1 · sfondo: sfumatura blu notte con alone
bg=Image.new('RGB',(CW,CH),'#0a1128'); px=bg.load()
for y in range(CH):
    t=y/CH; r=int(10+(22-10)*t); g=int(17+(40-17)*t); b=int(40+(110-40)*t)
    for x in range(0,CW): px[x,y]=(r,g,b)
glow=Image.new('RGB',(CW,CH),(0,0,0)); gd=ImageDraw.Draw(glow); gd.ellipse([-200,980,CW+200,2300],fill=(40,80,220)); glow=glow.filter(ImageFilter.GaussianBlur(160))
from PIL import ImageChops
bg=ImageChops.add(bg,Image.eval(glow,lambda v:int(v*.55))); bg.save(OUT+'bg.png')
# 2 · cornice telefono (con foro trasparente) + barra di stato
fm=Image.new('RGBA',(CW,CH),(0,0,0,0)); fd=ImageDraw.Draw(fm)
bx0,by0,bx1,by1=SX-22,SY-22,SX+SW+22,SY+SH+22
fd.rounded_rectangle([bx0-4,by0-4,bx1+4,by1+4],radius=118,fill=(70,78,102,255))           # bordo chiaro
fd.rounded_rectangle([bx0,by0,bx1,by1],radius=114,fill=(9,12,22,255))
fd.rectangle([bx0-8,SY+260,bx0,SY+360],fill=(40,46,66,255)); fd.rectangle([bx1,SY+200,bx1+8,SY+330],fill=(40,46,66,255))
hole=Image.new('L',(CW,CH),0); ImageDraw.Draw(hole).rounded_rectangle([SX,SY,SX+SW,SY+SH],radius=92,fill=255)
a=fm.split()[3]; a=ImageChops.subtract(a,hole); fm.putalpha(a)
fd=ImageDraw.Draw(fm)
ink=(10,17,40,255)
fd.text((SX+62,SY+20),"9:41",font=F('SemiBold',31),fill=ink)
cx=SX+SW//2; fd.ellipse([cx-17,SY+20,cx+17,SY+54],fill=(9,12,22,255))
for i,h in enumerate((10,16,22,28)): fd.rounded_rectangle([SX+SW-190+i*12,SY+50-h,SX+SW-190+i*12+8,SY+50],radius=2,fill=ink)
fd.arc([SX+SW-128,SY+20,SX+SW-96,SY+52],200,340,fill=ink,width=5); fd.arc([SX+SW-122,SY+28,SX+SW-102,SY+48],200,340,fill=ink,width=5); fd.ellipse([SX+SW-114,SY+42,SX+SW-108,SY+48],fill=ink)
fd.rounded_rectangle([SX+SW-78,SY+22,SX+SW-34,SY+50],radius=8,outline=ink,width=3); fd.rounded_rectangle([SX+SW-74,SY+26,SX+SW-46,SY+46],radius=4,fill=ink); fd.rectangle([SX+SW-32,SY+30,SX+SW-29,SY+42],fill=ink)
fm.save(OUT+'frame.png')
# 3 · didascalie
CAP=[None,("PASSO 1 DI 8","Installa l'app\nsul telefono"),("PASSO 2 DI 8","Crea le tue commesse\nuna volta sola"),("PASSO 3 DI 8","Ogni sera:\nla giornata di oggi"),("PASSO 4 DI 8","Viaggio e navigazione\ncon le ore"),("PASSO 5 DI 8","A fine mese:\ncarica gli screenshot"),("PASSO 6 DI 8","Più giorni insieme:\nferie e modifiche"),("PASSO 7 DI 8","Un orario manca?\nControllalo subito"),("PASSO 8 DI 8","Scarica l'Excel:\nfirma e data già dentro")]
for i,c in enumerate(CAP):
    if not c: continue
    k,t=c; im=Image.new('RGBA',(CW,300),(0,0,0,0)); dd=ImageDraw.Draw(im)
    dd.text((CW//2,50),k,font=F('Bold',28),fill=(150,178,255,255),anchor='mm')
    n=i
    for j in range(8):
        x=CW//2-112+j*32; dd.ellipse([x-7,92-7,x+7,92+7],fill=(255,255,255,255) if j<n else (255,255,255,70))
    y=128
    for ln in t.split('\n'): dd.text((CW//2,y),ln,font=FD('Bold',58),fill=(255,255,255,255),anchor='mt'); y+=68
    im.save(OUT+f'cap{i}.png')
# scheda titolo
tt=bg.copy(); td=ImageDraw.Draw(tt)
td.rounded_rectangle([CW//2-70,640,CW//2+70,780],radius=38,fill=(255,255,255))
td.rounded_rectangle([CW//2-34,676,CW//2+34,744],radius=12,outline=(29,69,212),width=8); td.line([CW//2-20,712,CW//2-4,728,CW//2+24,692],fill=(29,69,212),width=10,joint='curve')
td.text((CW//2,880),"Attendance",font=FD('Bold',120),fill=(255,255,255),anchor='mt')
td.text((CW//2,1030),"Guida rapida",font=F('SemiBold',54),fill=(150,178,255),anchor='mt')
td.text((CW//2,1160),"Le presenze del mese, in ordine.",font=F('Medium',44),fill=(214,222,245),anchor='mt')
tt.save(OUT+'title.png')
# 4 · chiusura con il QR
qr=Image.open(QR).convert('RGB'); sc=CW/qr.size[0]; qr=qr.resize((CW,int(qr.size[1]*sc)),Image.LANCZOS)
sl=Image.new('RGB',(CW,CH),'#f2f4f9'); sl.paste(qr,(0,(CH-qr.size[1])//2)); sl.save(OUT+'qrslide.png')
# 5 · schermata: sequenza di frame con durate
lst=''
for k,f in enumerate(fr):
    nxt=fr[k+1]['ts'] if k+1<len(fr) else end+6
    lst+=f"file '{W}frames3/{f['file']}'\nduration {max(nxt-f['ts'],0.001):.4f}\n"
lst+=f"file '{W}frames3/{fr[-1]['file']}'\n"
open(OUT+'list.txt','w').write(lst)
subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',OUT+'list.txt','-vf',f'fps=30,scale={SW}:{SH}:flags=lanczos,format=yuv420p','-c:v','libx264','-crf','12','-preset','fast',OUT+'screen.mp4'],check=True)
# 6 · montaggio
outro=marks[9]; total=outro+dur[9]+1.4
ts=[marks[i] for i in range(9)]
inputs=['-loop','1','-t',f'{total:.2f}','-i',OUT+'bg.png','-i',OUT+'screen.mp4','-loop','1','-t',f'{total:.2f}','-i',OUT+'frame.png']
for i in range(1,9): inputs+=['-loop','1','-t',f'{total:.2f}','-i',OUT+f'cap{i}.png']      # 3..10
inputs+=['-loop','1','-t',f'{total:.2f}','-i',OUT+'title.png']                              # 11
inputs+=['-loop','1','-t',f'{total:.2f}','-i',OUT+'qrslide.png']                            # 12
for i in range(10): inputs+=['-i',AUD+f'm{i}.mp3']                                          # 13..22
fc=f"[0:v][1:v]overlay={SX}:{SY}:eof_action=pass[a];[a][2:v]overlay=0:0[b];"
prev='b'
for i in range(1,9):
    s0,e0=ts[i],(ts[i+1] if i+1<9 else outro)
    fc+=f"[{2+i}:v]format=rgba,fade=t=in:st={s0+0.15:.2f}:d=0.45:alpha=1,fade=t=out:st={e0-0.45:.2f}:d=0.4:alpha=1[cp{i}];[{prev}][cp{i}]overlay=0:40[c{i}];"; prev=f'c{i}'
t_end=dur[0]-0.1
fc+=f"[11:v]format=rgba,fade=t=out:st={t_end-0.5:.2f}:d=0.6:alpha=1[ttl];[{prev}][ttl]overlay=0:0[d1];"
fc+=f"[12:v]format=rgba,fade=t=in:st={outro:.2f}:d=0.5:alpha=1[qr];[d1][qr]overlay=0:0[v];"
for i in range(10):
    ms=int((marks[i]+0.35)*1000); fc+=f"[{13+i}:a]adelay={ms}|{ms}[au{i}];"
fc+=''.join(f'[au{i}]' for i in range(10))+f"amix=inputs=10:normalize=0,afade=t=out:st={total-0.6:.2f}:d=0.6[aout]"
cmd=['ffmpeg','-y','-v','error']+inputs+['-filter_complex',fc,'-map','[v]','-map','[aout]','-t',f'{total:.2f}','-r','30','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',OUT+'Attendance-Guida.mp4']
subprocess.run(cmd,check=True); print('ok',total)
