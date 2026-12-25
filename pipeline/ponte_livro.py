#!/usr/bin/env python3
"""Encaixa NO MEIO do vídeo o bloco do livro de colorir (experimento de 25/12/2026, pedido do Jonas):
ponte falada ("E se o seu filho passa muito tempo na tela...") + cartão do livro + "Agora, voltando ao debate".
Uso: python3 pipeline/ponte_livro.py <entrada.mp4> <saida.mp4> <t_corte_s> [cortar_final_s]
 t_corte_s: instante (em s) onde o bloco entra (ex.: fim da cena dos dois lados).
 tempo: variável PONTE_TEMPO (padrão 0.91 = ritmo do speed 0.91; use 1.0 se a narração está em 1.0).
 Argumento 5 "assunto": volta com "Agora, voltando ao assunto" (ponte-livro-3.wav) em vez de "ao debate".
 cortar_final_s: remove esse tempo do final (use 4 se o vídeo já tem o cartão final do livro)."""
import sys, os, subprocess, tempfile
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cta import cartao_livro, fonte
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
def dur(f): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode())
def volta(path, l2="AO DEBATE"):
    im = Image.new("RGB", (1080, 1920), (31, 61, 48)); d = ImageDraw.Draw(im)
    for i, (t, sz, col) in enumerate([("VOLTANDO", 120, (243, 240, 228)), (l2, 120, (255, 211, 107))]):
        f = fonte(sz); w = d.textlength(t, font=f); d.text(((1080 - w) / 2, 780 + i * 150), t, font=f, fill=col)
    im.save(path)
def main():
    ent, sai, tc = sys.argv[1], sys.argv[2], float(sys.argv[3]); cut = float(sys.argv[4]) if len(sys.argv) > 4 else 0
    tmp = tempfile.mkdtemp(); p1 = os.path.join(tmp, "livro.png"); p2 = os.path.join(tmp, "volta.png"); cartao_livro(p1); assunto = len(sys.argv) > 5 and sys.argv[5] == "assunto"; volta(p2, "AO ASSUNTO" if assunto else "AO DEBATE")
    a1 = os.path.join(tmp, "a1.wav"); a2 = os.path.join(tmp, "a2.wav")
    for src, dst in (("ponte-livro-1.wav", a1), ("ponte-livro-3.wav" if assunto else "ponte-livro-2.wav", a2)):  # mesmo ritmo da narração
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(A, src), "-af", "atempo=%s,loudnorm=I=-16:TP=-1.5,aresample=44100" % os.environ.get("PONTE_TEMPO", "0.91"), "-ac", "2", dst], check=True)
    d1, d2 = dur(a1) + 0.35, dur(a2) + 0.45
    total = dur(ent) - cut
    fps = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", ent]).decode().strip()
    fc = (f"[0:v]trim=0:{tc},setpts=PTS-STARTPTS,format=yuv420p[v0];[0:a]atrim=0:{tc},asetpts=PTS-STARTPTS[a0];"
          f"[1:v]fps={fps},format=yuv420p,fade=t=in:st=0:d=0.25[v1];[2:a]apad=pad_dur={d1},atrim=0:{d1}[a1];"
          f"[3:v]fps={fps},format=yuv420p,fade=t=in:st=0:d=0.2[v2];[4:a]apad=pad_dur={d2},atrim=0:{d2}[a2];"
          f"[0:v]trim={tc}:{total},setpts=PTS-STARTPTS,format=yuv420p[v3];[0:a]atrim={tc}:{total},asetpts=PTS-STARTPTS[a3];"
          "[v0][a0][v1][a1][v2][a2][v3][a3]concat=n=4:v=1:a=1[v][a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-loop", "1", "-t", str(d1), "-i", p1, "-i", a1, "-loop", "1", "-t", str(d2), "-i", p2, "-i", a2,
        "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-movflags", "+faststart", sai], check=True)
    print("ok", sai, round(dur(sai), 1), "s")
if __name__ == "__main__":
    main()
