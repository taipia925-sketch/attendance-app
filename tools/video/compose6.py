import json, subprocess, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
B='/tmp/claude-0/-home-user-attendance-app/ac50abb7-609d-5e3d-a054-98fd964f89e3/scratchpad/'
W=B+'w/'; AUD=B+'vid6/audio/'; OUT=B+'vid6/'; QR='/home/user/attendance-app/qr/attendance-qr.png'
FD=lambda w,s: ImageFont.truetype(f'/usr/share/fonts/opentype/inter/InterDisplay-{w}.otf', s)
F=lambda w,s: ImageFont.truetype(f'/usr/share/fonts/opentype/inter/Inter-{w}.otf', s)
d=json.load(open(W+'frames6.json')); fr=d['frames']; marks={m['i']:m['t'] for m in d['marks']}; end=d['end']
dur=[float(x) for x in open(W+'vid_dur6.txt').read().split()]
script=json.load(open(W+'script6.json')); NS=script['n']; script=script['scenes']; NSC=len(script)
CW,CH=1080,1920; SW,SH=858,1540; SX,SY=(CW-SW)//2,342; K=SW/660
# 1 · sfondo
bg=Image.new('RGB',(CW,CH),'#0a1128'); px=bg.load()
for y in range(CH):
    t=y/CH; r=int(10+12*t); g=int(17+23*t); b=int(40+70*t)
    for x in range(CW): px[x,y]=(r,g,b)
glow=Image.new('RGB',(CW,CH),(0,0,0)); ImageDraw.Draw(glow).ellipse([-200,1000,CW+200,2300],fill=(40,80,220)); glow=glow.filter(ImageFilter.GaussianBlur(160))
bg=ImageChops.add(bg,Image.eval(glow,lambda v:int(v*.55))); bg.save(OUT+'bg.png')
# 2 · cornice (foro trasparente) + due barre di stato (scura / chiara)
fm=Image.new('RGBA',(CW,CH),(0,0,0,0)); fd=ImageDraw.Draw(fm)
bx0,by0,bx1,by1=SX-22,SY-22,SX+SW+22,SY+SH+22
fd.rounded_rectangle([bx0-4,by0-4,bx1+4,by1+4],radius=118,fill=(70,78,102,255)); fd.rounded_rectangle([bx0,by0,bx1,by1],radius=114,fill=(9,12,22,255))
fd.rectangle([bx0-8,SY+300,bx0,SY+400],fill=(40,46,66,255)); fd.rectangle([bx1,SY+240,bx1+8,SY+380],fill=(40,46,66,255))
hole=Image.new('L',(CW,CH),0); ImageDraw.Draw(hole).rounded_rectangle([SX,SY,SX+SW,SY+SH],radius=100,fill=255)
fm.putalpha(ImageChops.subtract(fm.split()[3],hole))
cx=SX+SW//2; fd=ImageDraw.Draw(fm); fd.ellipse([cx-21,SY+22,cx+21,SY+64],fill=(9,12,22,255))
fm.save(OUT+'frame.png')
def statusbar(ink):
    im=Image.new('RGBA',(CW,CH),(0,0,0,0)); sd=ImageDraw.Draw(im); k=K
    sd.text((SX+int(62*k),SY+int(20*k)),"9:41",font=F('SemiBold',int(31*k)),fill=ink)
    for i,h in enumerate((10,16,22,28)): sd.rounded_rectangle([SX+SW-int(190*k)+int(i*12*k),SY+int(50*k)-int(h*k),SX+SW-int(190*k)+int(i*12*k)+int(8*k),SY+int(50*k)],radius=2,fill=ink)
    sd.arc([SX+SW-int(128*k),SY+int(20*k),SX+SW-int(96*k),SY+int(52*k)],200,340,fill=ink,width=5); sd.arc([SX+SW-int(122*k),SY+int(28*k),SX+SW-int(102*k),SY+int(48*k)],200,340,fill=ink,width=5)
    sd.rounded_rectangle([SX+SW-int(78*k),SY+int(22*k),SX+SW-int(34*k),SY+int(50*k)],radius=8,outline=ink,width=3); sd.rounded_rectangle([SX+SW-int(74*k),SY+int(26*k),SX+SW-int(46*k),SY+int(46*k)],radius=4,fill=ink)
    return im
statusbar((10,17,40,255)).save(OUT+'sb_dark.png'); statusbar((255,255,255,255)).save(OUT+'sb_light.png')
# 3 · scheda titolo e chiusura QR
tt=bg.copy(); td=ImageDraw.Draw(tt)
td.rounded_rectangle([CW//2-70,640,CW//2+70,780],radius=38,fill=(255,255,255))
td.rounded_rectangle([CW//2-34,676,CW//2+34,744],radius=12,outline=(29,69,212),width=8); td.line([CW//2-20,712,CW//2-4,728,CW//2+24,692],fill=(29,69,212),width=10,joint='curve')
td.text((CW//2,880),"Attendance",font=FD('Bold',120),fill=(255,255,255),anchor='mt'); td.text((CW//2,1030),"Guida rapida",font=F('SemiBold',54),fill=(150,178,255),anchor='mt'); td.text((CW//2,1160),"Dall'installazione al file Excel.",font=F('Medium',44),fill=(214,222,245),anchor='mt')
tt.save(OUT+'title.png')
qr=Image.open(QR).convert('RGB'); sc=CW/qr.size[0]; qr=qr.resize((CW,int(qr.size[1]*sc)),Image.LANCZOS)
sl=Image.new('RGB',(CW,CH),'#f2f4f9'); sl.paste(qr,(0,(CH-qr.size[1])//2)); sl.save(OUT+'qrslide.png')
# 4 · sottotitoli
def wrap(text,font,maxw,dd):
    lines=[]; cur=''
    for w in text.split():
        t=(cur+' '+w).strip()
        if dd.textlength(t,font=font)<=maxw: cur=t
        else: lines.append(cur); cur=w
    if cur: lines.append(cur)
    return lines
def caption(i,text):
    im=Image.new('RGBA',(CW,CH),(0,0,0,0)); dd=ImageDraw.Draw(im); sc_=script[i]
    if sc_['step']:
        dd.text((CW//2,38),sc_['kicker'],font=F('Bold',28),fill=(150,178,255,255),anchor='mm')
        gap=34; x0=CW//2-(NS-1)*gap//2
        for j in range(NS):
            x=x0+j*gap; col=(255,255,255,255) if j<sc_['step'] else (255,255,255,70); dd.ellipse([x-8,82-8,x+8,82+8],fill=col)
    if text:
        f=FD('Bold',52); lines=wrap(text,f,CW-90,dd)
        if len(lines)>3: f=FD('Bold',46); lines=wrap(text,f,CW-90,dd)
        y=122 if sc_['step'] else 150
        for ln in lines: dd.text((CW//2,y),ln,font=f,fill=(255,255,255,255),anchor='mt'); y+=f.size+8
    return im
os.makedirs(OUT+'cap',exist_ok=True); ev=[]; n=0
for i,sc_ in enumerate(script):
    base=marks[i]+0.35
    for j,(t,a,b) in enumerate(sc_['subs']):
        fn=OUT+f'cap/c{n:03d}.png'; caption(i,t).save(fn); n+=1
        nxt=(sc_['subs'][j+1][1] if j+1<len(sc_['subs']) else None)
        st=base+a-0.04; en=base+b+0.35 if nxt is None else base+nxt-0.04
        ev.append((st,en,fn))
blank=OUT+'cap/blank.png'; Image.new('RGBA',(CW,CH),(0,0,0,0)).save(blank)
LAST=NSC-1; total=marks[LAST]+dur[LAST]+1.4
lst=''; t=0.0
for st,en,fn in ev:
    if st>t+0.001: lst+=f"file '{blank}'\nduration {st-t:.3f}\n"
    lst+=f"file '{fn}'\nduration {en-max(st,t):.3f}\n"; t=en
if total>t: lst+=f"file '{blank}'\nduration {total-t:.3f}\n"
lst+=f"file '{blank}'\n"; open(OUT+'cap.txt','w').write(lst)
subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',OUT+'cap.txt','-vf','fps=30,format=argb','-c:v','qtrle',OUT+'cap.mov'],check=True)
# 5 · schermata
lst=''
for k,f in enumerate(fr):
    nxt=fr[k+1]['ts'] if k+1<len(fr) else end+6
    lst+=f"file '{W}frames6/{f['file']}'\nduration {max(nxt-f['ts'],0.001):.4f}\n"
lst+=f"file '{W}frames6/{fr[-1]['file']}'\n"; open(OUT+'list.txt','w').write(lst)
subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',OUT+'list.txt','-vf',f'fps=30,scale={SW}:{SH}:flags=lanczos,format=yuv420p','-c:v','libx264','-crf','12','-preset','fast',OUT+'screen.mp4'],check=True)
# 6 · montaggio
cam0=marks[1]; cam1=marks['cam_end']
inputs=['-loop','1','-t',f'{total:.2f}','-i',OUT+'bg.png','-i',OUT+'screen.mp4','-loop','1','-t',f'{total:.2f}','-i',OUT+'frame.png','-i',OUT+'cap.mov',
        '-loop','1','-t',f'{total:.2f}','-i',OUT+'title.png','-loop','1','-t',f'{total:.2f}','-i',OUT+'qrslide.png',
        '-loop','1','-t',f'{total:.2f}','-i',OUT+'sb_dark.png','-loop','1','-t',f'{total:.2f}','-i',OUT+'sb_light.png']
for i in range(NSC): inputs+=['-i',AUD+f's{i}.mp3']       # da indice 8
t_end=2.3
fc=f"[0:v][1:v]overlay={SX}:{SY}:eof_action=pass[a];"
fc+=f"[a][6:v]overlay=0:0:enable='not(between(t,{cam0:.2f},{cam1:.2f}))'[a2];[a2][7:v]overlay=0:0:enable='between(t,{cam0:.2f},{cam1:.2f})'[a3];"
fc+=f"[a3][2:v]overlay=0:0[b];[b][3:v]overlay=0:0:eof_action=pass[c];"
fc+=f"[4:v]format=rgba,fade=t=out:st={t_end-0.5:.2f}:d=0.6:alpha=1[ttl];[c][ttl]overlay=0:0[d1];"
fc+=f"[5:v]format=rgba,fade=t=in:st={marks[LAST]:.2f}:d=0.5:alpha=1[qr];[d1][qr]overlay=0:0[v];"
for i in range(NSC):
    ms=int((marks[i]+0.35)*1000); fc+=f"[{8+i}:a]adelay={ms}|{ms}[au{i}];"
fc+=''.join(f'[au{i}]' for i in range(NSC))+f"amix=inputs={NSC}:normalize=0,afade=t=out:st={total-0.6:.2f}:d=0.6[aout]"
cmd=['ffmpeg','-y','-v','error']+inputs+['-filter_complex',fc,'-map','[v]','-map','[aout]','-t',f'{total:.2f}','-r','30','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',OUT+'Attendance-Guida.mp4']
subprocess.run(cmd,check=True); print('ok',total)
