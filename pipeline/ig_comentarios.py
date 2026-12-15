#!/usr/bin/env python3
"""Roda no GitHub Actions (cron). Lê os comentários dos posts recentes da @mindloop_u e, quando o comentário
tem uma palavra-chave de ig/palavras.json, responde em público e manda o material por mensagem privada (private reply).
Estado em ig/respondidos.json (comentário -> resultado). Resultado do dia em ig/comentarios_log.json.
Env: IG_TOKEN_MINDLOOP ou IG_TOKEN_SISTEMA."""
import json, os, re, sys, time, unicodedata, urllib.request, urllib.parse, urllib.error
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
REPO_RAW = "https://raw.githubusercontent.com/definaseufuturo-debug/videoinsta/main/"
IG_API, FB_API = "https://graph.instagram.com/v26.0", "https://graph.facebook.com/v26.0"
CONTA = "mindloop"
cfg = json.loads((ROOT / "ig/contas.json").read_text())[CONTA]
token = os.environ.get("IG_TOKEN_MINDLOOP", "") or os.environ.get("IG_TOKEN_SISTEMA", "") or os.environ.get("IG_TOKEN_CRISTAO", "")
palavras = {k.upper(): v for k, v in json.loads((ROOT / "ig/palavras.json").read_text()).items() if not k.startswith("_")}
est_f = ROOT / "ig/respondidos.json"; estado = json.loads(est_f.read_text()) if est_f.exists() else {"respondidos": {}}
resp = estado["respondidos"]
log = {"quando": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "novos": 0, "erros": []}
API = IG_API

def call(method, path, body=None, host=None, **params):
    params["access_token"] = token
    url = f"{host or API}/{path}"
    if method == "GET": url += "?" + urllib.parse.urlencode(params); data = None
    elif body is not None: data = json.dumps(body).encode(); url += "?" + urllib.parse.urlencode(params)
    else: data = urllib.parse.urlencode(params).encode()
    req = urllib.request.Request(url, data=data, method=method)
    if body is not None: req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return json.loads(r.read())
    except urllib.error.HTTPError as e: raise RuntimeError(f"HTTP {e.code}: {e.read().decode(errors='ignore')[:300]}")

def norm(s): return re.sub(r"[^A-Z0-9 ]", " ", unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().upper())

if not token: log["erros"].append("sem token"); uid = None
else:
    try: uid = call("GET", "me", fields="user_id,username")["user_id"]
    except RuntimeError:
        API = FB_API; uid = cfg["ig_id"]
log["host"] = API.split("/")[2]
if token:
    try:
        medias = call("GET", f"{uid}/media", fields="id,timestamp", limit=12).get("data", [])
    except Exception as e: medias = []; log["erros"].append("media: " + str(e)[:250])
    for m in medias:
        try: coms = call("GET", f"{m['id']}/comments", fields="id,text,username,timestamp", limit=50).get("data", [])
        except Exception as e: log["erros"].append(f"comments {m['id']}: " + str(e)[:250]); continue
        for c in coms:
            if c["id"] in resp or c.get("username") == cfg["usuario"]: continue
            palavras_do = [p for p in palavras if re.search(r"\b" + re.escape(p) + r"\b", norm(c.get("text", "")))]
            if not palavras_do: continue
            p = palavras_do[0]; it = palavras[p]; link = REPO_RAW + it["material"]
            r = {"palavra": p, "usuario": c.get("username"), "em": log["quando"]}
            try:
                call("POST", f"{c['id']}/replies", message="Te mandei no direct! 📩 Se não chegar, segue a @mindloop_u e comenta de novo.")
                r["publico"] = "ok"
            except Exception as e: r["publico"] = "erro: " + str(e)[:200]; log["erros"].append(r["publico"])
            texto = it["direct"].replace("{link}", link)
            try:
                call("POST", f"{uid}/messages", body={"recipient": {"comment_id": c["id"]}, "message": {"text": texto}})
                r["direct"] = "ok"
            except Exception as e:
                r["direct"] = "erro: " + str(e)[:250]; log["erros"].append("direct: " + str(e)[:250])
                if r["publico"] == "ok" or True:
                    try: call("POST", f"{c['id']}/replies", message=f"Material aqui: {link}"); r["fallback_link_publico"] = "ok"
                    except Exception as e2: r["fallback_link_publico"] = "erro: " + str(e2)[:150]
            resp[c["id"]] = r; log["novos"] += 1
est_f.write_text(json.dumps(estado, ensure_ascii=False, indent=1))
(ROOT / "ig/comentarios_log.json").write_text(json.dumps(log, ensure_ascii=False, indent=1))
print(json.dumps(log, ensure_ascii=False))
