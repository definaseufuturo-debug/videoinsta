#!/usr/bin/env python3
"""Gera as produções da série FILHOS + livro de colorir: roteiro (script.json) + spec de cenas -> src/anim.js (motor pipeline/familia_engine.js).
Uso: python3 pipeline/familia_gen.py  (cria/atualiza producoes/<slug>/ de todos os vídeos da lista)"""
import json, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def F(who, x, pose='idle', at=None, **k): return dict(t='fig', who=who, x=x, pose=pose, at=at, **k)
def P(k, x, y, at=None, s=1, **kw): return dict(t='prop', k=k, x=x, y=y, at=at, s=s, **kw)
def L(text, x, y, at=None, size=50, c='GOLD'): return dict(t='lab', text=text, x=x, y=y, at=at, size=size, c=c)
def BB(text, x, y, tx, ty, at=None, w=640, h=150, size=44): return dict(t='bub', text=text, x=x, y=y, tx=tx, ty=ty, at=at, w=w, h=h, size=size)
COL = {'GOLD': 'GOLD', 'RED': 'RED', 'CHALK': 'CHALK', 'BLUE': 'BLUE', 'GREEN': 'GREEN', 'PINK': 'PINK'}
def sc(head=None, els=None, lines=None, cta=None, dim=None, hc=None, hs=None):
    d = dict(els=els or []);
    if head: d['head'] = head
    if lines: d['lines'] = [dict(t=a, y=b, s=c, c=e) for a, b, c, e in lines]
    if cta: d['cta'] = cta
    if dim: d['dim'] = dim
    if hc: d['hc'] = hc
    if hs: d['hs'] = hs
    return d
def cta(l1, l2, word, anchor, ws=90, s2=None): return dict(l1=l1, l2=l2, word=word, anchor=anchor, ws=ws, **({'s2': s2} if s2 else {}))
def tail(quem, word, extra="Começa hoje."): return f"Marca agora {quem} que precisa ver isso. E comenta: {word}. {extra} E segue o perfil para mais."

V = []
def add(slug, data, texts, scenes, voice_note=""): V.append(dict(slug=slug, date=data, texts=texts, scenes=scenes, ref=voice_note))

# 1 Mãe de Moisés (26/12)
add('cristao-2026-12-26-mae-de-moises', '2026-12-26', [
 "A mãe de Moisés teve pouco tempo com ele. E mesmo assim, o menino cresceu num palácio sem esquecer quem era. O que será que ela plantou?",
 "Êxodo dois, dois a quatro: ela o escondeu por três meses. Quando não deu mais, colocou o menino num cesto no rio, e a irmã ficou vigiando de longe.",
 "A filha do Faraó o encontrou, e a irmã perguntou se chamava uma mulher hebreia para criar. Foi a própria mãe. Êxodo dois, nove: toma este menino e cria-mo. Ela criou o filho dentro do palácio.",
 "Moisés cresceu e escolheu ficar com o povo de Deus, Hebreus onze, vinte e quatro. Quem ensinou isso a ele? Provavelmente a mãe, nos poucos anos que teve. Hoje você pode: um, ensinar uma verdade por dia; dois, orar com ele; três, contar quem ele é para Deus.",
 "O tempo com os filhos passa rápido. Cada dia que você planta, ele leva para o palácio, para a escola, para o mundo.",
 tail("aquela mãe ou aquele pai", "eu vou")], [
 sc(lines=[("A MÃE DE MOISÉS", 190, 80, 'CHALK'), ("TEVE POUCO TEMPO", 300, 92, 'GOLD')], els=[F('mom', 250, at='mae'), F('kid', 560, at='menino', s=1.3), P('castle', 860, 1340, 'palacio', 1.2), L("O QUE ELA PLANTOU?", 540, 1450, 'plantou', 58, 'RED'), L("POUCO TEMPO", 540, 1530, 'tempo', 46, 'GOLD')]),
 sc(head="ÊXODO 2:2-4", els=[F('mom', 250, 'hold', 'escondeu'), P('basket', 700, 1000, 'cesto', 1.2), F('kid', 930, at='irma', s=1.2), L("ESCONDEU 3 MESES", 540, 1450, 'escondeu', 54), L("A IRMÃ VIGIANDO", 540, 1530, 'irma', 50, 'CHALK')]),
 sc(head="ÊXODO 2:9", els=[F('mom', 200, at='farao', c='GOLD'), F('mom', 560, 'hug', 'propria'), F('baby', 860, at='toma'), P('heart', 560, 640, 'propria'), L("A PRÓPRIA MÃE", 540, 1450, 'propria', 56), L("TOMA ESTE MENINO E CRIA-MO", 540, 1530, 'toma', 42, 'CHALK')]),
 sc(head="HEBREUS 11:24-25", els=[P('castle', 160, 1340, 'cresceu', 0.8), F('man', 560, 'walk', 'povo'), F('kid', 800, at='povo', s=1.3), F('kid', 940, at='povo', s=1.2), P('heart', 560, 660, 'mae'), L("1  UMA VERDADE POR DIA", 540, 1450, 'verdade', 46), L("2  ORAR JUNTOS", 540, 1520, 'orar', 46, 'CHALK'), L("3  CONTAR QUEM ELE É PARA DEUS", 540, 1590, 'contar', 40)]),
 sc(head="CADA DIA PLANTA", els=[F('mom', 220, at='tempo'), F('kid', 700, at='tempo', s=1.0, hide='planta'), F('kid', 700, at='planta', s=1.5, hide='escola'), F('kid', 700, 'up', 'escola', s=2.1, exit='mundo'), P('heart', 220, 800, 'planta', 0.9), L("O QUE VOCÊ PLANTA, ELE LEVA", 540, 1450, 'planta', 50)], dim='mundo'),
 sc(cta=cta("MARCA UMA MÃE", "OU UM PAI", "EU VOU", 'vou'))])

# 2 Orar antes de dormir (27/12)
add('cristao-2026-12-27-orar-antes-de-dormir', '2026-12-27', [
 "Como o seu filho dorme todas as noites? Com o celular na mão, ou com uma oração no coração?",
 "Deuteronômio seis, sete, diz: ensina teus filhos ao deitar e ao levantar. A hora de dormir é um dos momentos em que a criança mais se abre. Silêncio, luz baixa, e você por perto.",
 "O Salmo quatro, oito diz: em paz me deitarei e dormirei, porque só tu, Senhor, me fazes habitar em segurança. Ensine seu filho a dormir assim: confiando, e não com medo da escuridão.",
 "Como fazer? Três passos. Um: desligue as telas dez minutos antes de dormir. Dois: agradeça com ele por uma coisa do dia. Três: termine com uma oração curta, de mãos dadas.",
 "Daqui a alguns anos ele não vai lembrar do que você comprou. Vai lembrar da sua voz orando no escuro, e vai levar isso para a vida toda.",
 tail("aquele pai ou aquela mãe", "amém")], [
 sc(lines=[("COMO SEU FILHO", 190, 84, 'CHALK'), ("DORME À NOITE?", 300, 96, 'GOLD')], els=[P('bed', 540, 1300, 'dorme'), P('moon', 840, 560, 'noites'), P('phone', 220, 1000, 'celular', 0.9), P('heart', 830, 800, 'coracao', 0.9), L("CELULAR?", 220, 1230, 'celular', 44, 'BLUE'), L("OU ORAÇÃO?", 830, 1000, 'oracao', 44)]),
 sc(head="DEUTERONÔMIO 6:7", els=[P('moon', 200, 480, 'deitar'), P('sun', 880, 480, 'levantar'), L("AO DEITAR", 200, 590, 'deitar', 38, 'BLUE'), L("AO LEVANTAR", 880, 590, 'levantar', 38), F('mom', 300, 'hold', 'silencio'), F('kid', 600, at='silencio', s=1.3), P('candle', 840, 1340, 'luz', 1.2)]),
 sc(head="SALMO 4:8", els=[P('bed', 540, 1300, 'paz'), P('star', 300, 520, 'paz'), P('star', 780, 480, 'seguranca', 0.7), P('heart', 540, 720, 'seguranca'), L("EM PAZ ME DEITAREI", 540, 1450, 'paz', 52), L("SEM MEDO DA ESCURIDÃO", 540, 1530, 'escuridao', 46, 'BLUE')]),
 sc(head="3 PASSOS ANTES DE DORMIR", hs=56, els=[P('phone', 200, 880, 'desligue', 0.9), P('cross', 200, 880, 'telas', 0.9), F('dad', 440, at='agradeca', p2='kneel', p2at='oracao'), F('kid', 780, at='agradeca', s=1.3, p2='kneel', p2at='oracao'), P('heart', 600, 760, 'agradeca'), L("1  SEM TELAS", 540, 1450, 'telas', 48), L("2  AGRADECER", 540, 1520, 'agradeca', 48, 'CHALK'), L("3  ORAÇÃO CURTA", 540, 1590, 'oracao', 48)]),
 sc(head="O QUE ELE VAI LEVAR", els=[F('kid', 720, at='anos', s=1.3, hide='voz'), F('kid', 720, 'idle', 'voz', s=2.0), F('mom', 260, 'kneel', 'voz'), P('candle', 470, 1340, 'voz', 1.1), P('heart', 260, 800, 'escuro', 0.9), L("A SUA VOZ ORANDO", 540, 1450, 'voz', 54)], dim='vida'),
 sc(cta=cta("MARCA UM PAI", "OU UMA MÃE", "AMÉM", 'amem'))])

# 3 Noé (28/12)
add('cristao-2026-12-28-historia-de-noe', '2026-12-28', [
 "Seu filho já pediu a história de Noé? Você sabe contar sem assustar, do jeito que ele entende? São só três passos.",
 "Passo um: comece pelo cuidado de Deus. Noé obedeceu e construiu a arca, e Deus fechou a porta, Gênesis sete, dezesseis. Conte que Deus protegeu Noé, a família e os animais.",
 "Passo dois: deixe ele participar. Pergunte: que animais você levaria? Como será que era lá dentro? Gênesis oito, onze: a pomba voltou com um ramo de oliveira. Peça para ele imitar a pomba.",
 "Passo três: termine com a promessa. Gênesis nove, treze: Deus colocou o arco-íris como sinal. Toda vez que ele vir um arco-íris, vai lembrar: Deus cumpre o que promete.",
 "Histórias da Bíblia viram memória quando são contadas com carinho, com voz, com gesto e com a criança no colo.",
 tail("aquele pai ou aquela mãe", "eu quero")], [
 sc(lines=[("COMO CONTAR A", 190, 84, 'CHALK'), ("HISTÓRIA DE NOÉ", 300, 96, 'GOLD')], els=[P('ark', 540, 1000, 'noe', 1.4), F('mom', 200, 'hold', 'contar'), F('kid', 880, at='filho', s=1.3), L("3 PASSOS", 540, 1450, 'passos', 64)]),
 sc(head="PASSO 1: O CUIDADO DE DEUS", hs=54, els=[P('ark', 560, 920, 'arca', 1.3), P('heart', 560, 560, 'cuidado'), F('man', 190, 'hold', 'noe'), L("GÊNESIS 7:16: DEUS FECHOU A PORTA", 540, 1450, 'porta', 40), L("DEUS PROTEGEU", 540, 1530, 'animais', 56, 'CHALK')]),
 sc(head="PASSO 2: DEIXE PARTICIPAR", hs=54, els=[F('mom', 220, 'hold', 'participar'), F('kid', 760, at='participar', s=1.3, p2='wave', p2at='imitar'), BB("QUE ANIMAIS VOCÊ LEVARIA?", 540, 560, 760, 880, 'animais', 760, 150), P('dove', 520, 800, 'pomba', 1.3), L("GÊNESIS 8:11", 540, 1450, 'pomba', 50), L("IMITE A POMBA", 540, 1530, 'imitar', 52, 'CHALK')]),
 sc(head="PASSO 3: A PROMESSA", els=[P('rainbow', 540, 980, 'arco', 1.3), F('dad', 250, 'hold', 'promessa'), F('kid', 830, at='promessa', s=1.3), L("GÊNESIS 9:13", 540, 1450, 'sinal', 50), L("DEUS CUMPRE O QUE PROMETE", 540, 1530, 'cumpre', 46, 'CHALK')]),
 sc(head="UMA HISTÓRIA VIRA MEMÓRIA", hs=52, els=[P('book', 540, 800, 'historias', 1.0), F('mom', 400, 'hug', 'carinho'), F('kid', 660, at='colo', s=1.0), P('heart', 540, 560, 'carinho'), L("COM A CRIANÇA NO COLO", 540, 1450, 'colo', 54)]),
 sc(cta=cta("MARCA UM PAI", "OU UMA MÃE", "EU QUERO", 'quero'))])

# 4 Pequeninos (29/12)
add('cristao-2026-12-29-deixai-vir-os-pequeninos', '2026-12-29', [
 "Os discípulos mandaram as crianças embora. E Jesus se indignou com eles. E hoje, o que está impedindo o seu filho de chegar a Jesus?",
 "Marcos dez, treze a dezesseis: trouxeram crianças a Jesus, e os discípulos repreenderam. Jesus se indignou e disse: deixai vir a mim os meninos, não os impeçais, porque dos tais é o reino de Deus.",
 "E depois ele tomou as crianças nos braços, pôs as mãos sobre elas e as abençoou. Jesus parou o que estava fazendo para abraçar crianças. Para ele, criança nunca foi interrupção.",
 "E nós? Três atitudes. Um: pare o que está fazendo quando seu filho perguntar de Deus. Dois: conte uma história da Bíblia por semana, do jeito dele. Três: abençoe seu filho em voz alta, com a mão na cabeça dele.",
 "Criança não precisa de um sermão. Precisa de colo, de história e de alguém que não a mande embora. Foi assim que Jesus fez.",
 tail("aquele pai ou aquela mãe", "eu vou")], [
 sc(lines=[("DEIXAI VIR A MIM", 190, 84, 'CHALK'), ("OS PEQUENINOS", 300, 96, 'GOLD')], els=[F('man', 220, 'point', 'discipulos'), F('man', 440, 'point', 'discipulos', c='GOLD'), F('kid', 700, 'wave', 'criancas', s=1.2), F('jesus', 900, 'hug', 'indignou', dir=-1), L("EMBORA!", 330, 760, 'embora', 62, 'RED'), L("JESUS SE INDIGNOU", 540, 1450, 'indignou', 52, 'RED'), L("O QUE IMPEDE O SEU FILHO?", 540, 1530, 'impedindo', 46)]),
 sc(head="MARCOS 10:13-16", els=[F('kid', 190, at='trouxeram', s=1.2), F('kid', 320, at='trouxeram', s=1.1), F('man', 520, 'point', 'repreenderam'), F('jesus', 860, 'hug', 'deixai', dir=-1), BB('"DEIXAI VIR A MIM OS MENINOS"', 640, 620, 860, 940, 'deixai', 820, 150, 40), L("DOS TAIS É O REINO DE DEUS", 540, 1450, 'reino', 46)]),
 sc(head="MARCOS 10:16", els=[F('jesus', 540, 'hug', 'tomou'), F('kid', 330, at='tomou', s=1.2), F('kid', 760, at='tomou', s=1.1), P('heart', 540, 700, 'abencoou'), P('star', 540, 480, 'abencoou', 0.9), L("ELE ABENÇOOU", 540, 1450, 'abencoou', 56), L("CRIANÇA NUNCA FOI INTERRUPÇÃO", 540, 1530, 'interrupcao', 40, 'CHALK')]),
 sc(head="E NÓS? 3 ATITUDES", els=[F('dad', 270, 'hold', 'pare'), F('kid', 640, at='pare', s=1.3), P('book', 460, 960, 'conte', 0.7), P('heart', 270, 700, 'abencoe', 0.9), L("1  PARE E ESCUTE", 540, 1450, 'pare', 48), L("2  CONTE UMA HISTÓRIA", 540, 1520, 'conte', 48, 'CHALK'), L("3  ABENÇOE EM VOZ ALTA", 540, 1590, 'abencoe', 48)]),
 sc(head="O QUE UM FILHO PRECISA", hs=54, els=[F('jesus', 380, 'hug', 'colo'), F('kid', 700, at='colo', s=1.1), F('kid', 850, at='colo', s=1.0), P('heart', 540, 620, 'historia'), L("COLO, HISTÓRIA, ATENÇÃO", 540, 1450, 'historia', 50), L("SEM SERMÃO", 540, 1530, 'sermao', 50, 'CHALK')]),
 sc(cta=cta("MARCA UM PAI", "OU UMA MÃE", "EU VOU", 'vou'))])

# 5 Samuel (30/12)
add('cristao-2026-12-30-samuel-ouviu-deus', '2026-12-30', [
 "Samuel era só um menino quando ouviu a voz de Deus. Será que o seu filho conseguiria ouvir, no meio de tanto barulho?",
 "Primeiro Samuel três: de noite, Samuel ouviu alguém chamar. Correu até o sacerdote Eli. Eli disse: não chamei, volta a dormir. Aconteceu três vezes.",
 "Na terceira vez, Eli entendeu e ensinou o menino a responder: Fala, Senhor, que o teu servo ouve. Alguém mais velho ensinou a criança a ouvir Deus. Esse alguém pode ser você.",
 "Três passos. Um: ensine seu filho que Deus fala, principalmente na Bíblia. Dois: reserve um momento de silêncio, sem tela, para ele ouvir. Três: ensine a oração do Samuel: fala, Senhor, que eu ouço.",
 "O barulho do mundo é grande. Mas uma criança que aprendeu a ouvir a Deus em casa carrega essa voz para onde for.",
 tail("aquele pai ou aquela mãe", "eu vou")], [
 sc(lines=[("SAMUEL OUVIU DEUS", 190, 84, 'CHALK'), ("AINDA MENINO", 300, 96, 'GOLD')], els=[F('sam', 540, at='menino', s=1.6), P('moon', 820, 540, 'voz'), P('phone', 200, 960, 'barulho', 0.9), L("TANTO BARULHO", 540, 1450, 'barulho', 58, 'RED')]),
 sc(head="1 SAMUEL 3", els=[P('bed', 230, 1300, 'noite'), P('moon', 200, 520, 'noite'), F('sam', 420, 'walk', 'correu', s=1.5), F('elder', 800, 'point', 'sacerdote', dir=-1), BB('"NÃO CHAMEI, VOLTA A DORMIR"', 590, 640, 800, 920, 'chamei', 760, 150, 38), L("3 VEZES", 540, 1450, 'vezes', 70)]),
 sc(head="1 SAMUEL 3:9", els=[F('elder', 800, 'point', 'eli', dir=-1), F('sam', 330, at='terceira', s=1.5), BB('"FALA, SENHOR, QUE O TEU SERVO OUVE"', 540, 560, 360, 930, 'fala', 900, 170, 38), P('heart', 560, 780, 'voce', 0.9), L("VOCÊ PODE SER ESSE ALGUÉM", 540, 1450, 'voce', 50)]),
 sc(head="3 PASSOS PARA OUVIR", els=[P('book', 260, 760, 'biblia', 0.9), P('phone', 800, 880, 'tela', 0.8), P('cross', 800, 880, 'tela', 0.8), F('dad', 400, 'hold', 'silencio'), F('kid', 660, at='silencio', s=1.3), L("1  DEUS FALA NA BÍBLIA", 540, 1450, 'biblia', 44), L("2  SILÊNCIO, SEM TELA", 540, 1520, 'silencio', 44, 'CHALK'), L("3  \"FALA, SENHOR, QUE EU OUÇO\"", 540, 1590, 'samuel', 40)]),
 sc(head="A VOZ QUE ELE CARREGA", els=[P('cloud', 220, 520, 'barulho', 0.9), P('cloud', 860, 560, 'barulho', 0.9), F('kid', 540, 'idle', 'crianca', s=1.5, exit='onde'), P('heart', 540, 700, 'voz'), L("ELE CARREGA ESSA VOZ", 540, 1450, 'voz', 52)]),
 sc(cta=cta("MARCA UM PAI", "OU UMA MÃE", "EU VOU", 'vou'))])

# 6 Ana (31/12)
add('cristao-2026-12-31-ana-orou-pelo-filho', '2026-12-31', [
 "Antes de ensinar o filho a orar, uma mãe orou por ele durante anos. Você já orou pelo seu filho, falando o nome dele?",
 "Primeiro Samuel um: Ana chorava diante do Senhor, pedindo um filho. Fez uma promessa e orou tanto que o sacerdote achou que ela estava embriagada.",
 "Deus ouviu. E quando o menino nasceu, Ana disse: por este menino orava eu. Primeiro Samuel um, vinte e sete. Ela nunca esqueceu quem pediu esse filho.",
 "Como orar pelo seu filho? Um: ore o nome dele em voz alta. Dois: ore pelo caráter dele, não só pelas notas. Três: ore enquanto ele dorme, com a mão perto dele.",
 "Em todo começo de ano, uma oração de pai ou de mãe é o melhor presente. Ele pode nem entender hoje. Mas um dia vai saber que foi orado.",
 tail("aquela mãe ou aquele pai", "amém")], [
 sc(lines=[("ANA ORAVA", 190, 90, 'CHALK'), ("POR UM FILHO", 300, 96, 'GOLD')], els=[F('mom', 540, 'kneel', 'mae', mood='sad'), P('heart', 540, 800, 'anos', 1.1), P('star', 220, 560, 'nome', 0.8), L("ORAR PELO NOME", 540, 1450, 'nome', 56)]),
 sc(head="1 SAMUEL 1:10-14", els=[F('mom', 330, 'kneel', 'chorava', mood='sad'), F('elder', 800, 'point', 'sacerdote', dir=-1), BB("SERÁ QUE ELA BEBEU?", 700, 640, 800, 900, 'embriagada', 640, 140, 42), L("ORAVA COM TANTA FORÇA", 540, 1450, 'orou', 50)]),
 sc(head="1 SAMUEL 1:27", els=[P('heart', 540, 520, 'ouviu', 1.1), F('mom', 400, 'hug', 'nasceu'), F('baby', 660, at='nasceu'), BB('"POR ESTE MENINO ORAVA EU"', 540, 700, 450, 940, 'orava', 860, 150, 40), L("ELA NUNCA ESQUECEU", 540, 1450, 'esqueceu', 54)]),
 sc(head="3 JEITOS DE ORAR", els=[F('dad', 300, 'kneel', 'nome'), F('kid', 700, at='nome', s=1.3, hide='dorme'), P('bed', 700, 1300, 'dorme'), P('heart', 300, 800, 'caratar' if False else 'carater', 0.9), L("1  O NOME DELE", 540, 1450, 'nome', 48), L("2  O CARÁTER, NÃO SÓ AS NOTAS", 540, 1520, 'carater', 42, 'CHALK'), L("3  ENQUANTO ELE DORME", 540, 1590, 'dorme', 46)]),
 sc(head="COMEÇO DE ANO", els=[P('star', 540, 540, 'ano', 1.3), F('mom', 280, 'kneel', 'oracao'), F('kid', 780, at='presente', s=1.1), P('gift', 540, 1000, 'presente', 1.0), P('heart', 280, 820, 'oracao', 0.9), L("ELE VAI SABER QUE FOI ORADO", 540, 1450, 'orado', 48)]),
 sc(cta=cta("MARCA UMA MÃE", "OU UM PAI", "AMÉM", 'amem'))])

# 7 Pães e peixes (01/01)
add('cristao-2027-01-01-menino-dos-paes', '2027-01-01', [
 "Um menino entregou o seu lanche, e Jesus alimentou mais de cinco mil pessoas. Será que o seu filho também pode ser usado por Deus agora, sem esperar crescer?",
 "João seis, nove: um rapaz tinha cinco pães de cevada e dois peixinhos. Os discípulos olharam e disseram: que é isto para tantos?",
 "Mas Jesus pegou o pouco que o menino deu, agradeceu, e alimentou cinco mil homens, fora mulheres e crianças. E ainda sobraram doze cestos.",
 "Como ensinar isso ao seu filho? Três passos. Um: diga que ele tem valor para Deus agora. Dois: dê a ele uma tarefa pequena de servir, como ajudar alguém. Três: elogie quando ele der o que tem.",
 "Para Deus, o pouco de uma criança nunca é pouco. Quando um filho aprende a dar, aprende que Deus usa quem entrega.",
 tail("aquele pai ou aquela mãe", "eu vou")], [
 sc(lines=[("O MENINO QUE", 190, 84, 'CHALK'), ("DEU O LANCHE", 300, 96, 'GOLD')], els=[F('sam', 540, 'hold', 'menino', s=1.6), P('bread', 340, 940, 'lanche', 1.2), P('fish', 740, 940, 'lanche', 1.2), L("5.000 PESSOAS", 540, 1450, 'mil', 66), L("SEM ESPERAR CRESCER", 540, 1530, 'crescer', 48, 'CHALK')]),
 sc(head="JOÃO 6:9", els=[F('sam', 230, at='rapaz', s=1.5), P('bread', 380, 780, 'paes', 0.9), P('bread', 520, 780, 'paes', 0.9), P('bread', 660, 780, 'paes', 0.9), P('bread', 450, 880, 'paes', 0.9), P('bread', 590, 880, 'paes', 0.9), P('fish', 440, 1000, 'peixinhos', 1.0), P('fish', 640, 1000, 'peixinhos', 1.0), F('man', 880, 'point', 'discipulos', dir=-1), BB("QUE É ISTO PARA TANTOS?", 700, 560, 850, 860, 'tantos', 700, 140, 40), L("5 PÃES + 2 PEIXES", 540, 1450, 'paes', 54)]),
 sc(head="JOÃO 6:11-13", els=[F('jesus', 260, 'hold', 'jesus'), P('bread', 600, 900, 'agradeceu', 1.5), P('star', 600, 560, 'agradeceu', 0.9), F('kid', 800, at='alimentou', s=1.2), F('kid', 940, at='alimentou', s=1.1), L("SOBRARAM 12 CESTOS", 540, 1450, 'doze', 58)]),
 sc(head="3 PASSOS COM O SEU FILHO", hs=54, els=[F('dad', 300, 'hold', 'valor'), F('kid', 660, at='valor', s=1.3), P('heart', 480, 660, 'valor'), P('bread', 880, 1000, 'tarefa', 0.8), L("1  ELE TEM VALOR PARA DEUS", 540, 1450, 'valor', 44), L("2  UMA TAREFA PEQUENA DE SERVIR", 540, 1520, 'tarefa', 40, 'CHALK'), L("3  ELOGIE QUANDO ELE DER", 540, 1590, 'elogie', 44)]),
 sc(head="O POUCO NUNCA É POUCO", hs=54, els=[F('kid', 540, 'up', 'dar', s=1.7), P('star', 540, 520, 'pouco', 1.1), P('heart', 280, 700, 'entrega', 0.9), P('bread', 800, 900, 'entrega', 0.9), L("DEUS USA QUEM ENTREGA", 540, 1450, 'entrega', 52)]),
 sc(cta=cta("MARCA UM PAI", "OU UMA MÃE", "EU VOU", 'vou'))])

# 8 Herança (02/01)
add('cristao-2027-01-02-filhos-sao-heranca', '2027-01-02', [
 "Seu filho não é um peso. A Bíblia diz que ele é uma herança do Senhor. Será que você tem tratado ele assim?",
 "Salmo cento e vinte e sete, três: herança do Senhor são os filhos, e o fruto do ventre o seu galardão. Galardão quer dizer recompensa. Deus chama o seu filho de presente.",
 "E o versículo quatro diz: como flechas na mão do valente, assim são os filhos. Flecha não se joga ao acaso: alguém a segura, a molda e a aponta para um alvo.",
 "Como apontar essa flecha? Três passos. Um: mostre a ele quem Deus é pela sua vida. Dois: ensine uma verdade da Bíblia por semana. Três: ore pelo futuro dele, para onde ele vai.",
 "No fim, a flecha sai da sua mão. O que você puser nela hoje é o que ela leva para longe.",
 tail("aquele pai ou aquela mãe", "amém")], [
 sc(lines=[("FILHO NÃO É PESO", 190, 84, 'CHALK'), ("É HERANÇA", 300, 100, 'GOLD')], els=[F('kid', 540, at='filho', s=1.6), P('gift', 540, 860, 'heranca', 1.0), P('heart', 800, 720, 'tratado', 0.9), L("HERANÇA DO SENHOR", 540, 1450, 'heranca', 60)]),
 sc(head="SALMO 127:3", els=[P('gift', 280, 880, 'heranca', 1.1), P('star', 800, 700, 'galardao', 1.0), F('kid', 540, at='presente', s=1.5), P('heart', 540, 620, 'presente', 0.9), L("GALARDÃO = RECOMPENSA", 540, 1450, 'recompensa', 52)]),
 sc(head="SALMO 127:4", els=[P('arrow', 420, 720, 'flechas', 1.2), F('dad', 230, 'hold', 'valente'), P('target', 860, 640, 'alvo', 1.3), L("FLECHA NÃO SE JOGA AO ACASO", 540, 1450, 'acaso', 42), L("ALGUÉM APONTA PARA UM ALVO", 540, 1530, 'aponta', 44, 'CHALK')]),
 sc(head="COMO APONTAR A FLECHA", hs=54, els=[F('dad', 280, 'hold', 'mostre'), F('kid', 680, at='mostre', s=1.3), P('arrow', 540, 640, 'mostre', 0.9), L("1  MOSTRE QUEM DEUS É PELA SUA VIDA", 540, 1450, 'mostre', 38), L("2  UMA VERDADE POR SEMANA", 540, 1520, 'ensine', 42, 'CHALK'), L("3  ORE PELO FUTURO DELE", 540, 1590, 'futuro', 44)]),
 sc(head="A FLECHA SAI DA SUA MÃO", hs=52, els=[F('dad', 230, 'hold', 'flecha'), P('arrow', 540, 800, 'flecha', 1.2), P('target', 890, 720, 'longe', 1.0), L("O QUE VOCÊ PÕE NELA, ELA LEVA", 540, 1450, 'puser', 44)]),
 sc(cta=cta("MARCA UM PAI", "OU UMA MÃE", "AMÉM", 'amem'))])

# 9 Avós (03/01)
add('cristao-2027-01-03-avos-que-ensinam', '2027-01-03', [
 "Vó, vô: seu neto ainda vai lembrar da sua voz contando uma história. E tem uma história que só você pode contar.",
 "Segunda Timóteo um, cinco: a fé de Timóteo habitou primeiro na avó Lóide. Uma avó que viveu a fé de verdade, e a fé passou de geração em geração.",
 "Deuteronômio quatro, nove: faze-as saber a teus filhos e aos filhos de teus filhos. A Bíblia manda os avós participarem. Os netos precisam das suas histórias.",
 "O que fazer? Três passos. Um: conte como Deus agiu na sua vida. Dois: ore com seus netos, mesmo por telefone. Três: dê de presente uma Bíblia ou um livro para colorir e sente com ele.",
 "O que você viveu com Deus é uma herança que nenhum dinheiro paga. Conta. Eles vão guardar.",
 "Marca agora aquele avô ou aquela avó que precisa ver isso. E comenta: amém. Manda hoje. E segue o perfil para mais."], [
 sc(lines=[("VÓ, VÔ:", 190, 100, 'CHALK'), ("SUA VOZ FICA", 300, 96, 'GOLD')], els=[F('avo', 250, at='vo'), F('avoh', 470, at='vo', occ=1), F('kid', 780, at='neto', s=1.3), P('heart', 540, 680, 'voz', 1.0), L("SÓ VOCÊ PODE CONTAR", 540, 1450, 'pode', 56)]),
 sc(head="2 TIMÓTEO 1:5", els=[F('avo', 250, at='avo'), F('mom', 540, at='fe'), F('kid', 830, at='timoteo', s=1.4), P('heart', 400, 640, 'geracao', 0.9), P('heart', 690, 640, 'geracao', 0.9), L("DE GERAÇÃO EM GERAÇÃO", 540, 1450, 'geracao', 52)]),
 sc(head="DEUTERONÔMIO 4:9", els=[F('avoh', 250, 'hold', 'filhos'), F('dad', 540, at='filhos'), F('kid', 830, at='netos', s=1.3), P('book', 540, 760, 'historias', 0.8), L("OS NETOS PRECISAM DAS SUAS HISTÓRIAS", 540, 1450, 'netos', 42)]),
 sc(head="3 JEITOS DE ENSINAR", els=[F('avo', 300, 'hug', 'conte'), F('kid', 660, at='conte', s=1.2), P('phone', 860, 900, 'telefone', 0.8), P('gift', 540, 760, 'presente', 1.0), L("1  CONTE COMO DEUS AGIU", 540, 1450, 'conte', 46), L("2  ORE COM ELES, ATÉ POR TELEFONE", 540, 1520, 'ore', 40, 'CHALK'), L("3  DÊ UM LIVRO E SENTE COM ELE", 540, 1590, 'presente', 42)]),
 sc(head="HERANÇA QUE DINHEIRO NÃO PAGA", hs=50, els=[P('coin', 220, 700, 'dinheiro', 1.0), P('cross', 220, 700, 'dinheiro', 0.9), P('heart', 540, 660, 'heranca', 1.0), F('avoh', 400, 'hug', 'conta'), F('kid', 680, at='guardar', s=1.2), L("ELES VÃO GUARDAR", 540, 1450, 'guardar', 56)]),
 sc(cta=cta("MARCA UM AVÔ", "OU UMA AVÓ", "AMÉM", 'amem'))])

# 10 Debate Pv 22:6 (04/01)
add('cristao-2027-01-04-instrui-o-menino', '2027-01-04', [
 "Instrui o menino no caminho em que deve andar. Isso é uma promessa de que o filho nunca vai se desviar? Sim ou não?",
 "Quem diz sim, lê Provérbios vinte e dois, seis: ainda quando for velho, não se desviará dele. Para esse lado, quem planta a Palavra cedo colhe filhos fiéis.",
 "Quem diz não, lembra que Provérbios é sabedoria, regra geral, não garantia. E que cada filho tem a sua própria escolha, como o filho pródigo em Lucas quinze. Bons pais também tiveram filhos que se afastaram.",
 "O detalhe: o pai da parábola não desistiu. Lucas quinze, vinte: quando o filho ainda estava longe, o pai o viu e correu ao seu encontro. Quem ora e espera não perde a esperança.",
 "Os dois lados concordam: o seu papel é plantar e orar. A decisão final é de Deus e do seu filho. Plante sem desistir.",
 "E você: é promessa? Sim ou não? Marca aquele irmão que vai discordar. Comenta com o versículo. E segue o perfil para mais."], [
 sc(lines=[("É PROMESSA?", 190, 100, 'GOLD'), ("PROVÉRBIOS 22:6", 300, 76, 'CHALK')], els=[F('dad', 300, 'hold', 'instrui'), F('kid', 640, at='instrui', s=1.3), P('book', 470, 960, 'instrui', 0.7), L("SIM OU NÃO?", 540, 1450, 'sim', 80)]),
 sc(head="LADO SIM: PROVÉRBIOS 22:6", hs=54, els=[F('kid', 230, at='sim', s=1.0, hide='velho'), F('man', 560, 'idle', 'velho'), P('tree', 880, 1340, 'planta', 1.0), L("QUEM PLANTA CEDO, COLHE", 540, 1450, 'planta', 50)]),
 sc(head="LADO NÃO: SABEDORIA, NÃO GARANTIA", hs=44, hc='RED', els=[F('dad', 250, 'idle', 'bons', mood='sad'), F('kid', 800, 'walk', 'prodigo', s=1.3, exit='prodigo'), P('cross', 540, 700, 'garantia', 1.0), L("CADA FILHO ESCOLHE", 540, 1450, 'escolha', 54, 'RED'), L("LUCAS 15", 540, 1530, 'prodigo', 50, 'CHALK')]),
 sc(head="O DETALHE: LUCAS 15:20", hs=56, els=[F('kid', 900, 'walk', 'longe', s=1.3, dir=-1), F('dad', 300, 'up', 'correu'), P('heart', 300, 700, 'correu', 1.0), L("ELE CORREU AO ENCONTRO", 540, 1450, 'correu', 52), L("QUEM ORA E ESPERA", 540, 1530, 'esperanca', 46, 'CHALK')]),
 sc(head="OS DOIS LADOS CONCORDAM", hs=52, els=[P('tree', 280, 1340, 'plantar', 1.0), F('dad', 650, 'kneel', 'orar'), P('heart', 650, 800, 'decisao', 1.0), L("PLANTE SEM DESISTIR", 540, 1450, 'desistir', 58)]),
 sc(cta=cta("SIM OU NÃO?", "MARCA QUEM DISCORDA", "SIM OU NÃO", 'versiculo', 80, 62))])

# 11 Volta às aulas (05/01)
add('cristao-2027-01-05-primeira-licao-do-ano', '2027-01-05', [
 "A mochila está pronta, o caderno também. Mas o seu filho já levou a primeira lição do ano? A que vale mais que qualquer nota.",
 "Provérbios um, sete: o temor do Senhor é o princípio do conhecimento. Antes da matemática e do português, a Bíblia coloca a primeira lição: respeitar a Deus.",
 "E Lucas dois, cinquenta e dois diz que Jesus crescia em sabedoria, em estatura e em graça. Mente, corpo e coração. Uma boa escola cuida da mente, e a fé se aprende em casa.",
 "Três passos para a volta às aulas. Um: ore com ele antes de sair de casa. Dois: escreva um versículo no bilhete da lancheira. Três: pergunte à noite: onde você viu Deus hoje?",
 "Ele vai esquecer muita coisa da escola. Mas não vai esquecer o bilhete na lancheira e a sua oração na porta.",
 tail("aquele pai ou aquela mãe", "eu vou")], [
 sc(lines=[("A PRIMEIRA LIÇÃO", 190, 84, 'CHALK'), ("DO ANO", 300, 100, 'GOLD')], els=[P('backpack', 270, 1100, 'mochila', 1.6), P('book', 800, 1100, 'caderno', 0.9, open=False), F('kid', 540, at='filho', s=1.4), L("VALE MAIS QUE QUALQUER NOTA", 540, 1450, 'nota', 46)]),
 sc(head="PROVÉRBIOS 1:7", els=[P('book', 540, 800, 'temor', 1.2), P('star', 540, 520, 'conhecimento', 1.0), F('kid', 540, at='primeira', s=1.4), L("ANTES DA MATEMÁTICA", 540, 1450, 'matematica', 50, 'CHALK'), L("RESPEITAR A DEUS", 540, 1530, 'respeitar', 56)]),
 sc(head="LUCAS 2:52", els=[F('kid', 540, at='crescia', s=1.7), L("MENTE", 540, 560, 'mente', 56, 'BLUE'), L("CORPO", 250, 900, 'corpo', 52, 'GREEN'), L("CORAÇÃO", 830, 900, 'coracao', 52, 'RED'), P('heart', 830, 780, 'coracao', 0.8), P('house', 900, 1340, 'casa', 1.0), L("A FÉ SE APRENDE EM CASA", 540, 1450, 'casa', 50)]),
 sc(head="3 PASSOS NA VOLTA ÀS AULAS", hs=50, els=[F('mom', 260, 'kneel', 'ore'), F('kid', 560, 'kneel', 'ore', s=1.3), P('note', 860, 860, 'bilhete', 1.0), BB("ONDE VOCÊ VIU DEUS HOJE?", 540, 620, 540, 900, 'pergunte', 760, 140, 40), L("1  ORE ANTES DE SAIR", 540, 1450, 'ore', 46), L("2  VERSÍCULO NO BILHETE", 540, 1520, 'bilhete', 46, 'CHALK'), L("3  ONDE VIU DEUS HOJE?", 540, 1590, 'pergunte', 46)]),
 sc(head="O QUE FICA", els=[P('note', 280, 820, 'bilhete', 1.2), F('mom', 700, 'hug', 'oracao'), F('kid', 900, at='oracao', s=1.2, dir=-1), P('heart', 700, 620, 'oracao', 1.0), L("A SUA ORAÇÃO NA PORTA", 540, 1450, 'porta', 52)]),
 sc(cta=cta("MARCA UM PAI", "OU UMA MÃE", "EU VOU", 'vou'))])

def main():
    eng = open(os.path.join(R, 'pipeline/familia_engine.js')).read()
    base = json.load(open(os.path.join(R, 'producoes/cristao-2026-12-26-ensinar-filhos/narration/script.json')))
    only = sys.argv[1:]
    for v in V:
        if only and v['slug'] not in only: continue
        d = os.path.join(R, 'producoes', v['slug']); os.makedirs(d + '/narration', exist_ok=True); os.makedirs(d + '/src', exist_ok=True)
        s = {k: base[k] for k in ('voice', 'speed', 'lang', 'say', 'fish', 'tailAfterLastClip', 'keywords')}
        s['_comment'] = "Série FILHOS + livro de colorir (25/12/2026). Versículos de memória (ARC), conferir em biblehub.com. Sem promessa de resultado. Ponte do livro entra após o clip 3 (pipeline/ponte_livro.py)."
        s['clips'] = [{"id": f"c{i+1}", "scene": i + 1, "minStart": 0.3 if i == 0 else 0, "gapAfterPrev": 0 if i == 0 else 0.45, "text": t} for i, t in enumerate(v['texts'])]
        json.dump(s, open(d + '/narration/script.json', 'w'), ensure_ascii=False, indent=1)
        spec = json.dumps({'scenes': v['scenes']}, ensure_ascii=False)
        for c in COL: spec = spec.replace(f'"{c}"', f"COLOR_{c}")  # cores viram constantes JS
        spec = spec.replace('COLOR_', '')
        # constantes de cor sem aspas: GOLD, RED... (chaves 'c' dos labels e das linhas)
        open(d + '/src/anim.js', 'w').write(eng.replace('__SPEC__', spec))
        for f in ('render.js', 'requirements.txt'):
            pass
        print('ok', v['slug'])
if __name__ == '__main__': main()
