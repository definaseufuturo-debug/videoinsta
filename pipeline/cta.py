#!/usr/bin/env python3
"""Acrescenta no FINAL do vídeo um cartão de CTA de 3 s: SEGUE / COMENTA / COMPARTILHA.
Uso: python3 pipeline/cta.py <entrada.mp4> <saida.mp4> <perfil>
perfil: mindloop (@mindloop_u) | cristao (@e_cosdafe) | jesusislove (JesusIsLove)
Rode como ÚLTIMO passo, depois do build (e depois de qualquer mixagem), antes de copiar para videos/."""
import sys, subprocess, tempfile, os
from PIL import Image, ImageDraw, ImageFont
PERFIS = {
    "mindloop":    dict(handle="@mindloop_u", bg=(10, 10, 14), fg=(255, 255, 255), ac=(230, 40, 40)),
    "cristao":     dict(handle="@e_cosdafe", bg=(13, 59, 92), fg=(255, 244, 220), ac=(143, 200, 230)),
    "jesusislove": dict(handle="@JesusIsLove", bg=(10, 10, 14), fg=(255, 255, 255), ac=(230, 40, 40)),
}
DUR = 3.0
DUR_LIVRO = 4.0
CAPA_LIVRO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "livro-colorir-capa.jpg")
def fonte(sz):
    for p in ("/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()
def cartao(perfil, path):
    P = PERFIS[perfil]; W, H = 1080, 1920
    im = Image.new("RGB", (W, H), P["bg"]); d = ImageDraw.Draw(im)
    def c(txt, y, sz, col):
        f = fonte(sz); w = d.textlength(txt, font=f); d.text(((W - w) / 2, y), txt, font=f, fill=col)
    c("GOSTOU?", 520, 110, P["fg"])
    c("SEGUE " + P["handle"], 700, 84, P["ac"])
    c("COMENTA", 900, 110, P["fg"])
    c("COMPARTILHA", 1060, 110, P["fg"])
    c("com quem precisa ver isso", 1240, 54, P["fg"])
    im.save(path)
def cartao_livro(path):
    """Cartão final do @e_cosdafe: livro de colorir (desde 25/12/2026, pedido do Jonas). Link na bio."""
    W, H = 1080, 1920; roxo = (92, 32, 128)
    im = Image.new("RGB", (W, H), roxo); d = ImageDraw.Draw(im)
    def c(txt, y, sz, col):
        f = fonte(sz); w = d.textlength(txt, font=f); d.text(((W - w) / 2, y), txt, font=f, fill=col)
    c("SEU FILHO NÃO", 110, 96, (255, 255, 255)); c("SAI DA TELA?", 225, 112, (255, 214, 90))
    capa = Image.open(CAPA_LIVRO).convert("RGB"); capa = capa.resize((W, int(capa.height * W / capa.width)))
    im.paste(capa, (0, 390))
    y = 390 + capa.height + 50
    c("Troque a tela por uma história", y, 50, (255, 255, 255)); c("da Bíblia para colorir", y + 66, 62, (255, 214, 90))
    d.rounded_rectangle((120, y + 190, 960, y + 320), radius=65, fill=(255, 214, 90))
    c("CLIQUE NO LINK DA BIO", y + 220, 58, roxo)
    im.save(path)
def main():
    so_livro = sys.argv[1] == "--so-livro"
    if so_livro: sys.argv.pop(1)
    ent, sai, perfil = sys.argv[1:4]
    livro = perfil == "cristao"
    tmp = tempfile.mkdtemp(); png = os.path.join(tmp, "cta.png"); cartao(perfil, png)
    pl = os.path.join(tmp, "livro.png")
    if livro: cartao_livro(pl)
    if livro:
        fps = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", ent]).decode().strip()
        ins = ["-i", ent]
        if not so_livro: ins += ["-loop", "1", "-t", str(DUR), "-i", png]
        ins += ["-loop", "1", "-t", str(DUR_LIVRO), "-i", pl]
        n = 2 if so_livro else 3
        parts = ["[0:v]format=yuv420p[v0]"]; cat = "[v0][0:a]"
        for k in range(1, n):
            parts.append("[%d:v]fps=%s,format=yuv420p,fade=t=in:st=0:d=0.25[c%d]" % (k, fps, k)); cat += "[c%d][%d:a]" % (k, n + k - 1)
        sil = []
        for k in range(1, n):
            dur = DUR_LIVRO if k == n - 1 else DUR
            sil += ["-f", "lavfi", "-t", str(dur), "-i", "anullsrc=r=44100:cl=stereo"]
        # entradas: 0 vídeo, 1..n-1 imagens, n..2n-2 silêncios
        fc = ";".join(parts) + ";" + cat + "concat=n=%d:v=1:a=1[v][a]" % n
        fc = fc.replace("[%d:a]" % n, "[%d:a]" % n)
        subprocess.run(["ffmpeg", "-v", "error", "-y"] + ins + sil + ["-filter_complex", fc, "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-ar", "44100",
            "-movflags", "+faststart", sai], check=True)
        print("ok", sai); return
    fps = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", ent]).decode().strip()
    fc = ("[1:v]fps={f},format=yuv420p,fade=t=in:st=0:d=0.25[cv];[2:a]anull[ca];"
          "[0:v]format=yuv420p[v0];[v0][0:a][cv][ca]concat=n=2:v=1:a=1[v][a]").format(f=fps)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-loop", "1", "-t", str(DUR), "-i", png,
        "-f", "lavfi", "-t", str(DUR), "-i", "anullsrc=r=44100:cl=stereo", "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-ar", "44100",
        "-movflags", "+faststart", sai], check=True)
    print("ok", sai)
if __name__ == "__main__":
    main()
