# "Gerew" diyaloğunun oyun planı: kelimelere oturan vuruşlar (oyun.py kanalları) ve çekim listesi.
# Zamanlar blender/ev-diyalog.json'daki kelime hizasından gelir (araclar/ev-diyalog-zaman.py). Jestler kelimeden ~0,18 sn önce
# başlar ki el kelimeyle birlikte varsın. govde = (öne eğim, karşıya dönüş, karşıya yan eğim) derece; bas = (aşağı, karşıya, yana).
# kas/gul = (sol, sağ). Olaylar: vurR/vurL (göğse vurma), kahkaha (süre, güç), salla / evet (süre, derece), savurR, gozkirp, kirp.
ON = 0.18

def plan(D):
    K = {sid: liste for sid, liste in D['kelime'].items()}
    def k(sid, n): return K[sid][n][1]              # n. kelimenin başı
    def ks(sid, n): return K[sid][n][2]             # sonu
    EL = D['el']
    F, N = [], []
    f = lambda t, **d: F.append((round(t, 3), d)); n = lambda t, **d: N.append((round(t, 3), d))

    # ── 1 · Ferzende: "Nesrîn, ez sond dixwim: çaya min ji ya te xweştir e." ──
    f(0.00, goz='masa', govde=(2, 0, 0), gul=0.2)
    f(0.10, goz='karsi', kas=(0.5, 0.5), gogus=0.5, govde=(-3, 5, 0))                         # nefes alır, ona döner (hazırlık)
    f(k('f1', 0) - ON, govde=(7, 14, 3), bas=(2, 4, -3), elL='sun', gul=0.35, gogus=0.0)       # "Nesrîn," yakın eli ona açılır
    f(k('f1', 1) - ON, elR='gogus', elL='dinlen', bas=(3, 2, 6), kas=(0.9, 0.9), gozac=0.3, govde=(3, 10, 0), gogus=0.3)   # "ez sond dixwim"
    f(k('f1', 2), vurR=1); f(k('f1', 3) + 0.06, vurR=1)
    f(k('f1', 4) - ON, elR='parmak', govde=(10, 15, 0), bas=(5, 5, 0), kas=(0.3, 0.6), gozac=0.0, gogus=0.0)                # "çaya min"
    f(k('f1', 8) - ON - 0.04, elL='isaret', elR='dinlen', bas=(4, 8, -2), govde=(12, 16, 0), kas=(0.5, 0.5))                 # "…ya TE"
    f(k('f1', 9) - ON, elR='ac', elL='ac', govde=(-8, 8, 0), gogus=1.0, bas=(-7, 3, 5), kas=(1, 1), gul=0.8, gozac=-0.45, omuz=(0.7, 0.7))   # "xweştir e."
    f(ks('f1', 10) + 0.1, omuz=(0, 0), gul=0.55, gozac=0.0, gogus=0.3)
    # Nesrîn gülerken: mahcup sırıtma → "ben mi?!"
    f(4.40, elR='dinlen', bas=(0, 6, 3), kas=(0.4, 0.4), gul=0.5, govde=(-2, 8, 0))
    f(4.52, elL='dinlen')
    f(k('n2', 3) - 0.05, kas=(0.9, 0.9), gozac=0.5, govde=(-4, 8, 0), bas=(-3, 6, 0), agiz=0.15, gul=0.25)
    f(k('n2', 4) - 0.1, elR='gogus')
    f(k('n2', 5), bas=(-2, 6, 4), agiz=0.28, gul=0.15)
    f(k('n2', 8) + 0.25, salla=(0.6, 4.0))
    f(ks('n2', 8) - 0.05, agiz=0.0, kas=(-0.5, -0.5), gul=0.12, elR='dinlen', govde=(2, 10, 0), gogus=0.5, gozac=0.0)
    # ── 3 · Ferzende: "Baş e. Sibê ez çayê çêdikim, tu jî vedixwî." ──
    f(k('f3', 0) - ON, elR='sakin', bas=(6, 4, 0), govde=(3, 10, 0), gogus=0.0)
    f(k('f3', 0) + 0.02, kirp=1.0, evet=(0.35, 4.0))
    f(k('f3', 2) - ON, elR='parmak', kas=(0.7, 0.7), bas=(2, 6, 0), govde=(6, 12, 0), gul=0.3)                               # "Sibê"
    f(k('f3', 3) - ON + 0.02, elR='gogus', bas=(3, 3, 5)); f(k('f3', 3) + 0.03, vurR=1)                                      # "ez"
    f(k('f3', 5) - ON, elR='sun', gul=0.45, kas=(0.4, 0.4), bas=(2, 6, 0))                                                   # "çêdikim"
    f(k('f3', 6) - ON, elL='isaret', elR='dinlen', govde=(9, 14, 0), bas=(5, 8, -3), kas=(0.9, 0.2), gul=(0.7, 0.3))         # "TU jî vedixwî"
    f(k('f3', 8) + 0.02, evet=(0.4, 5.0))
    f(ks('f3', 8) + 0.1, elL='dinlen', govde=(-2, 8, 0), gul=0.6, gogus=0.6, kas=(0.5, 0.5), bas=(-2, 5, 0))
    f(k('n4', 0) - 0.15, kas=(0.6, 0.6), gozac=0.2, bas=(-2, 6, 0), gogus=0.2)
    f(k('n4', 1) + 0.15, gul=0.7, kas=(0.9, 0.9), govde=(4, 12, 0))
    # ── 5 · "Gerew!" + el sıkışma (sağ eli el sıkışma sistemi alır) ──
    f(EL['uzan'] - 0.1, govde=(3, 6, 0), gul=0.85, kas=(0.8, 0.8), bas=(2, 4, 0), gozac=0.2)
    f(EL['temas'] + 0.25, evet=(0.45, 4.0), kahkaha=(1.1, 0.55))
    f(EL['temas'] + 1.3, gul=0.7, kas=(0.4, 0.4))

    # ── Nesrîn ──
    n(0.00, goz='masa', gul=0.1, govde=(0, 3, 0))
    n(k('f1', 0) + 0.06, goz='karsi', kas=(0.4, 0.4))                                                                         # adını duyar
    n(k('f1', 2) - 0.03, bas=(-3, -2, -6), kas=(0.9, 0.1), gul=(0.35, 0.05), govde=(-3, 4, 0))                                # "sond": kuşkulu
    n(k('f1', 4) + 0.05, bas=(-4, -4, -8), gul=(0.5, 0.1), kas=(0.7, 0.2), govde=(-6, 5, -2), omuz=(0.25, 0.25))            # geri çekilir, "hadi canım"
    n(k('f1', 6) - 0.05, salla=(0.6, 3.5))
    n(k('f1', 9) + 0.0, goz='yukari', kas=(0.8, 0.8)); n(k('f1', 9) + 0.5, goz='karsi', gul=0.7, gogus=0.6)                   # göz devirir
    # 2 · "Ha ha ha… Ya te? Tu avê jî dişewitînî!"
    n(k('n2', 0) - 0.08, kahkaha=(ks('n2', 2) - k('n2', 0) + 0.1, 1.0), elL='gogus', govde=(-9, 2, 0), bas=(-10, 0, 4), gul=1.0, gozac=-0.8, gogus=0.0, omuz=(0, 0))
    n(k('n2', 3) - 0.14, govde=(8, 10, 0), bas=(2, 5, -4), gozac=0.3, kas=(0.9, 0.9), gul=0.6)                                  # "Ya te?"
    n(k('n2', 4) - ON, elR='isaret'); n(k('n2', 4) + 0.15, elL='dinlen')
    n(k('n2', 5) - ON, elR='savur', govde=(3, 6, 0), bas=(0, 4, 5), gul=0.75, kas=(0.6, 0.6), gozac=0.0)                       # "Tu avê jî…"
    n(k('n2', 6) - 0.02, savurR=0.5)
    n(k('n2', 8) + 0.05, salla=(0.75, 5.0))
    n(ks('n2', 8) - 0.1, elR='dinlen', govde=(-2, 5, 0), gul=0.6, bas=(-2, 3, -4))
    n(k('f3', 0) + 0.05, kas=(0.5, 0.2), gul=(0.5, 0.3), bas=(-2, 2, -6))
    n(k('f3', 4) + 0.1, evet=(0.6, 4.0), kas=(0.8, 0.8))                                                                       # "öyle mi?" der gibi baş sallar
    n(k('f3', 7), gul=0.7, kahkaha=(0.45, 0.35))
    # 4 · "Em gerew girêdin?"
    n(k('n4', 0) - 0.4, govde=(8, 10, 3), bas=(3, 6, -6), gul=(0.7, 0.2), kas=(0.9, 0.2), gozac=-0.2)                          # sinsi sinsi yaklaşır
    n(k('n4', 1) - ON, elR='teklif')
    n(k('n4', 2), kas=(0.9, 0.9), gozac=0.1)
    n(EL['uzan'] - 0.05, gul=0.8, govde=(3, 6, 0), bas=(1, 4, -2))
    n(EL['temas'] + 0.3, kahkaha=(1.0, 0.6), evet=(0.4, 3.0))
    n(EL['temas'] + 1.25, gozkirp='L', gul=0.75)
    # çekimler: (başlangıç, kamera, ileri itme m)
    cekim = [(0.0, 'ikili', 0.10), (k('n2', 0) - 0.22, 'kadin', 0.04), (k('n2', 8) + 0.3, 'erkek', 0.05),
             (k('n4', 0) - 0.5, 'kadin', 0.06), (EL['uzan'] - 0.08, 'el', 0.08)]
    return dict(ferzende=F, nesrin=N, cekim=cekim, vurgu_yakin=k('f1', 9))

def test_plani():
    """Poz denetimi: her 2 sn'de bir jest takımı (duran karelerle bakılır: t = 2k + 1,8)."""
    F, N = [], []
    takim = [('dinlen', 'dinlen', 'dinlen', 'dinlen'), ('gogus', 'sun', 'isaret', 'gogus'), ('parmak', 'isaret', 'savur', 'ac'),
             ('ac', 'ac', 'teklif', 'dinlen'), ('sakin', 'dinlen', 'agiz', 'dinlen'), ('sun', 'gogus', 'sun', 'sakin')]
    for i, (eR, eL, kR, kL) in enumerate(takim):
        F.append((2.0 * i, dict(elR=eR, elL=eL, govde=(0, 6, 0) if i % 2 == 0 else (8, 12, 0), kas=(0.8, 0.2) if i % 2 else (0, 0), gul=0.2 + 0.1 * i)))
        N.append((2.0 * i, dict(elR=kR, elL=kL, govde=(0, 6, 0) if i % 2 == 0 else (-5, 4, 0), omuz=(0.8, 0.8) if i == 3 else (0, 0), gogus=1.0 if i == 2 else 0.0)))
    return dict(ferzende=F, nesrin=N, cekim=[(0.0, 'ikili', 0.0)], vurgu_yakin=99.0)
