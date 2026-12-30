"""Compara as tomadas do ElevenLabs: transcrição (pronúncia), altura e variação da voz, ruído de fundo e pausas."""
import sys,glob,os,subprocess,numpy as np
from faster_whisper import WhisperModel
SR=16000
m=WhisperModel('medium',device='cpu',compute_type='int8',cpu_threads=4)
for f in sorted(glob.glob(sys.argv[1]+'/*.mp3')):
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
    segs,_=m.transcribe(x,language='pt',beam_size=5); segs=list(segs)
    # f0 por autocorrelação
    N=640;f0=[];rm=[]
    for i in range(0,len(x)-N*2,160):
        w=x[i:i+N*2]*np.hanning(N*2);r=np.sqrt(np.mean(w**2));rm.append(r)
        if r<0.02: continue
        a=np.fft.irfft(np.abs(np.fft.rfft(w,4096))**2)[:N];lo,hi=SR//420,SR//120;k=lo+np.argmax(a[lo:hi])
        if a[k]/a[0]>0.5:f0.append(SR/k)
    f0=np.array(f0);rm=np.array(rm);st=12*np.log2(f0/np.median(f0))
    print(f"\n{os.path.basename(f)} {len(x)/SR:.1f}s f0={np.median(f0):.0f}Hz variação(p10-p90)={np.percentile(st,90)-np.percentile(st,10):.1f}st piso={20*np.log10(np.percentile(rm,3)+1e-9):.0f}dB fala={20*np.log10(np.percentile(rm,80)):.0f}dB pico={np.abs(x).max():.2f} conf={np.mean([s.avg_logprob for s in segs]):.3f}")
    print(' '.join(s.text.strip() for s in segs))
