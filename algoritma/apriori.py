from itertools import combinations
from fastapi import FastAPI, Request, HTTPException
from contextlib import asynccontextmanager
import random
import pandas as pd
from sqlalchemy import create_engine
from pydantic import BaseModel
from typing import List

def apriori_uretim(veri_listesi, min_sup, max_k):
    toplam_sepet = len(veri_listesi)
    tum_kumeler = []
    urun_frekanslari = {}
    urun_sayi = {}
    k = 1

    for sepet in veri_listesi:
        for urun in sepet:
            if urun in urun_sayi:
                urun_sayi[urun] += 1
            else:
                urun_sayi[urun] = 1

    for key, value in urun_sayi.items():
        if value/toplam_sepet >= min_sup:
            kume = frozenset([key])
            tum_kumeler.append(kume)
            urun_frekanslari[kume] = value

    urun_sayi.clear()

    while tum_kumeler != [] and k < max_k:
        k += 1
        gecerli_adaylar = []
        basarililar_liste = []
        adaylar = []

        for kumeler in tum_kumeler:
            sirali = sorted(kumeler)
            basarililar_liste.append(sirali)

        for i in range(len(basarililar_liste)):
            for j in range(i + 1, len(basarililar_liste)):
                if basarililar_liste[i][:-1] == basarililar_liste[j][:-1]:
                    adaylar.append(frozenset(basarililar_liste[i] + [basarililar_liste[j][-1]]))

        hizli_arama_kume = set(tum_kumeler)
        aday_sozlugu = {}

        for kume in adaylar:
            kombinasyon_budama = list(map(frozenset, combinations(kume, k-1)))
            bayrak = True
            for k_kume in kombinasyon_budama:
                if k_kume not in hizli_arama_kume:
                    bayrak = False
                    break
            if bayrak:
                gecerli_adaylar.append(kume)

        for kume in gecerli_adaylar:
            aday_sozlugu[kume] = 0

        for sepet in veri_listesi:
            if len(sepet) < k:
                continue
            sepet_kombinasyon = combinations(sepet, k)
            for kombinasyon in sepet_kombinasyon:
                kombinasyon_kume = frozenset(kombinasyon)
                if kombinasyon_kume in aday_sozlugu:
                    aday_sozlugu[kombinasyon_kume] += 1

        yeni_kumeler = []
        for key, value in aday_sozlugu.items():
            if value/toplam_sepet >= min_sup:
                yeni_kumeler.append(key)
                urun_frekanslari[key] = value

        tum_kumeler = yeni_kumeler
        aday_sozlugu.clear()

    return urun_frekanslari

@asynccontextmanager
async def lifespan(app: FastAPI):
    engine = create_engine('mssql+pyodbc://@localhost/UrunOneriDB?driver=ODBC+Driver+17+for+SQL+Server&Trusted_Connection=yes')
    sorgu = "SELECT Barkod,SiparisNo, Urun, AnaKategori, AltKategori, Yayinevi, Yazar, GorselLink, FavoriSayisi, Fiyat, IndırımliFiyat, YayinTarihi, StokMiktari, IndirimdeMi, Dil, KapakTuru, DegerlendirmeSayisi, ToplamPuan FROM UrunScraping"
    df = pd.read_sql(sorgu, engine)

    urun_dict = {}

    df_unique_urunler = df.drop_duplicates(subset=['Barkod'], keep='first')

    for index, row in df_unique_urunler.iterrows():
        urun_adi = str(row['Urun']).strip()
        if urun_adi not in urun_dict:
            urun_dict[urun_adi] = []
        
        urun_dict[urun_adi].append({
            'AnaKategori': row['AnaKategori'],
            'AltKategori': row['AltKategori'],
            'Yayinevi': row['Yayinevi'],
            'Yazar': row['Yazar'],
            'GorselLink': row['GorselLink'],
            'Fiyat': row['Fiyat'],
            'FavCount': row['FavoriSayisi'],
            'IndirimliFiyat': row['IndırımliFiyat'],
            'YayinTarihi': row['YayinTarihi'].isoformat() if pd.notna(row['YayinTarihi']) else None,
            'YeniMi': (pd.notna(row['YayinTarihi'])and row['YayinTarihi'].year >= 2022),
            'StokMiktari': row['StokMiktari'],
            'IndirimdeMi': int(row['IndirimdeMi']) if pd.notna(row['IndirimdeMi']) else 0,
            'Barkod': str(row['Barkod']),
            'Dil': row['Dil'],
            'KapakTuru': row['KapakTuru'],
            'DegerlendirmeSayisi': int(row['DegerlendirmeSayisi']) if pd.notna(row['DegerlendirmeSayisi']) else 0,
            'ToplamPuan': float(row['ToplamPuan']) if pd.notna(row['ToplamPuan']) else None
        })

    barkod_dict = {}

    for urun_adi, versiyonlar in urun_dict.items():
        for versiyon in versiyonlar:
            barkod = versiyon.get('Barkod')

            if barkod and barkod.lower() != 'nan':
                barkod_dict[barkod] = {
                    **versiyon,
                    'Urun': urun_adi
                }

    sepet_gruplari = df.groupby('SiparisNo')['Urun'].apply(list)
    kategori_gruplari = df.groupby('SiparisNo')['AnaKategori'].apply(list)
    veri_tabani = []
    sepetler_kategori = []
    
    for urunler_listesi in sepet_gruplari:
        temiz_liste = [str(urun).strip() for urun in urunler_listesi]
        veri_tabani.append(set(temiz_liste))
    
    gercek_toplam_satislar = {}
    for sepet in veri_tabani:
        for urun in sepet:
            gercek_toplam_satislar[urun] = gercek_toplam_satislar.get(urun, 0) + 1

    app.state.gercek_satis_sayilari = gercek_toplam_satislar
    app.state.engine = engine
    app.state.urun_dict = urun_dict
    app.state.barkod_dict = barkod_dict

    for kategoriler_listesi in kategori_gruplari:
        temiz_kategoriler = [str(kategori).strip() for kategori in kategoriler_listesi]
        sepetler_kategori.append(set(temiz_kategoriler))

    random.seed(1)
    random.shuffle(veri_tabani)

    train_data = veri_tabani

    app.state.urun_frekanslari = apriori_uretim(train_data, 0.0002, 3)
    app.state.kategori_frekanslari = apriori_uretim(sepetler_kategori, 0.0002, 3)

    yield

app = FastAPI(lifespan=lifespan)

def favori_sayilarini_guncelle(urunler, alan="fav_count"):

    if not urunler:
        return urunler

    sorgu = """
        SELECT Barkod, COUNT(*) AS YeniFavoriSayisi
        FROM Favoriler
        GROUP BY Barkod
    """

    df_favoriler = pd.read_sql(sorgu, app.state.engine)

    yeni_favoriler = dict(zip(
        df_favoriler['Barkod'].astype(str),
        df_favoriler['YeniFavoriSayisi']
    ))

    for urun in urunler:
        barkod = str(urun.get('Barkod'))

        eski_favori = urun.get(alan, 0)

        if pd.isna(eski_favori):
            eski_favori = 0

        yeni_favori = yeni_favoriler.get(barkod, 0)

        urun[alan] = int(eski_favori) + int(yeni_favori)

    return urunler

class SepetIstegi(BaseModel):
    urunler: List[str]
    mode: str

@app.post("/urun_oneri")
def apriori(istek: SepetIstegi, request: Request):

    kara_liste = ["hediye paketi"]

    temiz_urunler = [
        urun.strip() for urun in istek.urunler 
        if not any(yasakli in urun.strip().lower() for yasakli in kara_liste)
    ]

    sepet_kume = frozenset(temiz_urunler)
    sepet_kategorileri = set()
    ana_kategoriler = set()
    sepet_yayinevleri = set()

    for urun in sepet_kume:
        if urun in request.app.state.urun_dict:
            for versiyon in request.app.state.urun_dict[urun]:
                if pd.notna(versiyon['AnaKategori']):
                    sepet_kategorileri.add(versiyon['AnaKategori'])
                    ana_kategoriler.add(versiyon['AnaKategori'])
                if pd.notna(versiyon['AltKategori']):
                    sepet_kategorileri.add(versiyon['AltKategori'])
                if pd.notna(versiyon['Yayinevi']):
                    sepet_yayinevleri.add(versiyon['Yayinevi'])

    if istek.mode == "urun_adi":
        aday_urunler = {}

        for kume, kume_frekansi in request.app.state.urun_frekanslari.items():
            kesisim = sepet_kume.intersection(kume)
            
            if len(kesisim) > 0 and len(kesisim) < len(kume):
                oneri_urunler = kume.difference(sepet_kume)
                if len(oneri_urunler) == 0:
                    continue
                
                kesisim_kume = frozenset(kesisim)
                kesisim_frekansi = request.app.state.urun_frekanslari.get(kesisim_kume, 1)
                confidence_skoru = kume_frekansi / kesisim_frekansi 

                for oneri in oneri_urunler:
                    if any(yasakli in oneri.lower() for yasakli in kara_liste):
                        continue

                    if oneri not in aday_urunler:
                        aday_urunler[oneri] = {
                            "apriori_skoru": confidence_skoru, 
                            "ozellik_skoru": 0, 
                            "toplam_skor": 0
                        }
                    else:
                        aday_urunler[oneri]["apriori_skoru"] = max(aday_urunler[oneri]["apriori_skoru"], confidence_skoru)

        for urun, skorlar in aday_urunler.items():
            max_ozellik_puani = 0
            
            if urun in request.app.state.urun_dict:
                for versiyon in request.app.state.urun_dict[urun]:
                    guncel_puan = 0
                    if pd.notna(versiyon['AnaKategori']) and versiyon['AnaKategori'] in sepet_kategorileri:
                        guncel_puan += 0.3
                    if pd.notna(versiyon['AltKategori']) and versiyon['AltKategori'] in sepet_kategorileri:
                        guncel_puan += 0.5
                    if pd.notna(versiyon['Yayinevi']) and versiyon['Yayinevi'] in sepet_yayinevleri:
                        guncel_puan += 0.2
                    
                    if guncel_puan > max_ozellik_puani:
                        max_ozellik_puani = guncel_puan
            
            skorlar["ozellik_skoru"] = max_ozellik_puani
            skorlar["toplam_skor"] = skorlar["apriori_skoru"] + max_ozellik_puani

        if len(aday_urunler) < 15:
            for urun_adi, versiyonlar in request.app.state.urun_dict.items():
                if urun_adi in sepet_kume:
                    continue 
                
                if any(yasakli in urun_adi.lower() for yasakli in kara_liste):
                    continue
                
                max_ozellik_puani = 0
                for versiyon in versiyonlar:
                    guncel_puan = 0
                    if pd.notna(versiyon['AnaKategori']) and versiyon['AnaKategori'] in sepet_kategorileri:
                        guncel_puan += 0.3
                    if pd.notna(versiyon['AltKategori']) and versiyon['AltKategori'] in sepet_kategorileri:
                        guncel_puan += 0.5
                    if pd.notna(versiyon['Yayinevi']) and versiyon['Yayinevi'] in sepet_yayinevleri:
                        guncel_puan += 0.2
                    
                    if guncel_puan > max_ozellik_puani:
                        max_ozellik_puani = guncel_puan
                
                if max_ozellik_puani > 0:
                    if urun_adi not in aday_urunler:
                        aday_urunler[urun_adi] = {
                            "apriori_skoru": 0.0,
                            "ozellik_skoru": max_ozellik_puani,
                            "toplam_skor": max_ozellik_puani * 0.3
                        }

        sirali_oneriler = sorted(
            [
                {
                    "urun": k, 
                    "frekans": request.app.state.urun_frekanslari.get(frozenset([k]), 0), 
                    **v
                } 
                for k, v in aday_urunler.items()
            ],
            key=lambda x: (x["toplam_skor"], x["frekans"]),
            reverse=True
        )

        sirali_oneriler = [item for item in sirali_oneriler if item["frekans"] > 0]

        onerilen_urunler = []

        for item in sirali_oneriler[:15]:
            urun_adi = item["urun"]
            
            urun_kume = frozenset([urun_adi])
            frekans = request.app.state.urun_frekanslari.get(urun_kume, 0)
            
            kategori = "Belirtilmemiş"
            yazar = ""
            gorsel = ""
            fiyat = None
            yayinevi = ""
            fav_count = 0

            if urun_adi in request.app.state.urun_dict:
                versiyonlar = request.app.state.urun_dict[urun_adi]

                versiyon = next(
                    (v for v in versiyonlar if v.get('StokMiktari', 0) > 0),
                    versiyonlar[0]
                )
                if pd.notna(versiyon['AnaKategori']): kategori = versiyon['AnaKategori']
                if pd.notna(versiyon['Yazar']): yazar = versiyon['Yazar']
                if pd.notna(versiyon['GorselLink']): gorsel = versiyon['GorselLink']
                if pd.notna(versiyon['Yayinevi']): yayinevi = versiyon['Yayinevi']
               
                if pd.notna(versiyon['FavCount']):
                    try:
                        fav_count = int(float(versiyon['FavCount']))
                    except (ValueError, TypeError):
                        fav_count = 0

                if pd.notna(versiyon['Fiyat']): 
                    try:
                        fiyat_metni = str(versiyon['Fiyat']).replace(',', '.').strip().lower()
                        
                        if fiyat_metni != "" and fiyat_metni != "nan":
                            fiyat = float(fiyat_metni)
                    except ValueError:
                        fiyat = None

            indirimli_fiyat = None
            indirimli_fiyat_degeri = versiyon.get('IndirimliFiyat')

            if pd.notna(indirimli_fiyat_degeri):
                try:
                    fiyat_metni = str(indirimli_fiyat_degeri).replace(',', '.').strip()

                    if fiyat_metni and fiyat_metni.lower() != "nan":
                        indirimli_fiyat = float(fiyat_metni)
                except (ValueError, TypeError):
                    indirimli_fiyat = None

            yayin_tarihi = versiyon.get('YayinTarihi')

            onerilen_urunler.append({
                "urun": urun_adi,
                "yazar": yazar,
                "fiyat": fiyat,
                "gorsel_link": gorsel,
                "yayinevi": yayinevi,
                "skor": round(item["toplam_skor"], 4),
                "kategori": kategori,
                "frekans": frekans,
                "fav_count": fav_count,
                "IndirimliFiyat": indirimli_fiyat,
                "YayinTarihi": yayin_tarihi,
                "YeniMi": versiyon.get("YeniMi", False),
                "StokMiktari": versiyon.get('StokMiktari', 0),
                "Dil": versiyon.get('Dil') if pd.notna(versiyon.get('Dil')) else None,
                "KapakTuru": versiyon.get('KapakTuru') if pd.notna(versiyon.get('KapakTuru')) else None,
                "DegerlendirmeSayisi": versiyon.get('DegerlendirmeSayisi', 0),
                "ToplamPuan": versiyon.get('ToplamPuan'),
                "IndirimdeMi": int(versiyon.get('IndirimdeMi', 0)) if pd.notna(versiyon.get('IndirimdeMi')) else 0,
                "Barkod": versiyon.get('Barkod'),
            })
        
        return favori_sayilarini_guncelle(onerilen_urunler)

    elif istek.mode == "kategori":
        aday_kategoriler = {}
        aday_kitaplar = {}

        for kume, kume_frekansi in request.app.state.kategori_frekanslari.items():
            kesisim = ana_kategoriler.intersection(kume)
            
            if len(kesisim) > 0 and len(kesisim) < len(kume):
                oneri_kategoriler = kume.difference(ana_kategoriler)
                if len(oneri_kategoriler) == 0:
                    continue
                
                kesisim_kume = frozenset(kesisim)
                kesisim_frekansi = request.app.state.kategori_frekanslari.get(kesisim_kume, 1)
                confidence_skoru = kume_frekansi / kesisim_frekansi 
                
                esik_deger = 0.05

                if confidence_skoru < esik_deger:
                    continue

                for oneri in oneri_kategoriler:
                    if oneri not in aday_kategoriler:
                        aday_kategoriler[oneri] = {
                            "apriori_skoru": confidence_skoru, 
                        }
                    else:
                        aday_kategoriler[oneri]["apriori_skoru"] = max(aday_kategoriler[oneri]["apriori_skoru"], confidence_skoru)

        for kategori in ana_kategoriler:
            if kategori not in aday_kategoriler:
                aday_kategoriler[kategori] = {
                    "apriori_skoru": 0.15
                }

        for urun_adi, versiyonlar in request.app.state.urun_dict.items():
            if urun_adi in sepet_kume:
                continue 
        
            if any(yasakli in urun_adi.lower() for yasakli in kara_liste):
                continue
            
            urun_kume = frozenset([urun_adi])
            urun_frekansi = request.app.state.urun_frekanslari.get(urun_kume, 0)

            if urun_frekansi == 0:
                continue

            for kategori in aday_kategoriler:
                for versiyon in versiyonlar:
                    if pd.notna(versiyon['AnaKategori']) and versiyon['AnaKategori'] == kategori:
                        kategori_puani = aday_kategoriler[kategori]["apriori_skoru"]
                        if urun_adi not in aday_kitaplar:
                            aday_kitaplar[urun_adi] = {
                                "toplam_skor" : kategori_puani,
                                "urun_frekansi": urun_frekansi,
                                "kategori": kategori  
                            }
                        else: 
                            if kategori_puani > aday_kitaplar[urun_adi]["toplam_skor"]:
                                aday_kitaplar[urun_adi]["toplam_skor"] = kategori_puani
                                aday_kitaplar[urun_adi]["kategori"] = kategori

        sirali_oneriler = sorted(
            [{"urun": k, **v} for k, v in aday_kitaplar.items()],
            key=lambda x: (x["toplam_skor"], x["urun_frekansi"]),
            reverse=True
        )

        sirali_aday_kategoriler = sorted(aday_kategoriler.keys(), key=lambda k: aday_kategoriler[k]["apriori_skoru"], reverse=True)
        sirali_aday_kategoriler = sirali_aday_kategoriler[:3]
        
        kategori_kitaplari = {k: [] for k in sirali_aday_kategoriler}
        eklenen_urunler = set()

        for item in sirali_oneriler:
            urun_adi = item["urun"]
            
            if urun_adi in eklenen_urunler:
                continue
            if urun_adi not in request.app.state.urun_dict:
                continue

            versiyonlar = request.app.state.urun_dict[urun_adi]

            sirali_versiyonlar = sorted(
                versiyonlar,
                key=lambda v: v.get('StokMiktari', 0) > 0,
                reverse=True
            )

            for versiyon in sirali_versiyonlar:
                kategori = versiyon['AnaKategori']
                if kategori in kategori_kitaplari:
                    
                    yazar = ""
                    gorsel = ""
                    fiyat = None
                    yayinevi = ""
                    fav_count = 0
                    
                    if pd.notna(versiyon['Yazar']): yazar = versiyon['Yazar']
                    if pd.notna(versiyon['GorselLink']): gorsel = versiyon['GorselLink']
                    if pd.notna(versiyon['Yayinevi']): yayinevi = versiyon['Yayinevi']
                    
                    if pd.notna(versiyon['FavCount']):
                        try:
                            fav_count = int(float(versiyon['FavCount']))
                        except(ValueError, TypeError):
                            fav_count = 0

                    if pd.notna(versiyon['Fiyat']): 
                        try:
                            fiyat_metni = str(versiyon['Fiyat']).replace(',', '.').strip().lower()
                            if fiyat_metni != "" and fiyat_metni != "nan":
                                fiyat = float(fiyat_metni)
                        except ValueError:
                            fiyat = None

                    indirimli_fiyat = None
                    indirimli_fiyat_degeri = versiyon.get('IndirimliFiyat')

                    if pd.notna(indirimli_fiyat_degeri):
                        try:
                            fiyat_metni = str(indirimli_fiyat_degeri).replace(',', '.').strip()

                            if fiyat_metni and fiyat_metni.lower() != "nan":
                                indirimli_fiyat = float(fiyat_metni)
                        except (ValueError, TypeError):
                            indirimli_fiyat = None

                    yayin_tarihi = versiyon.get('YayinTarihi')

                    kategori_kitaplari[kategori].append({
                        "urun": urun_adi,
                        "yazar": yazar,
                        "fiyat": fiyat,
                        "gorsel_link": gorsel,
                        "yayinevi": yayinevi,
                        "skor": round(aday_kategoriler[kategori]["apriori_skoru"], 4),
                        "frekans": item["urun_frekansi"],
                        "kategori": kategori,
                        'fav_count': fav_count,
                        "IndirimliFiyat": indirimli_fiyat,
                        "YayinTarihi": yayin_tarihi,
                        "YeniMi": versiyon.get("YeniMi", False),
                        "StokMiktari": versiyon.get('StokMiktari', 0),
                        "Dil": versiyon.get('Dil') if pd.notna(versiyon.get('Dil')) else None,
                        "KapakTuru": versiyon.get('KapakTuru') if pd.notna(versiyon.get('KapakTuru')) else None,
                        "DegerlendirmeSayisi": versiyon.get('DegerlendirmeSayisi', 0),
                        "ToplamPuan": versiyon.get('ToplamPuan'),
                        "IndirimdeMi": int(versiyon.get('IndirimdeMi', 0)) if pd.notna(versiyon.get('IndirimdeMi')) else 0,
                        "Barkod": versiyon.get('Barkod'),
                    })
                    
                    eklenen_urunler.add(urun_adi)
                    break 

        onerilen_urunler = []
        genel_limit = 15

        while len(onerilen_urunler) < genel_limit:
            bu_turda_eklenen_oldu_mu = False
            
            for kategori in sirali_aday_kategoriler:
                if len(kategori_kitaplari[kategori]) > 0:
                    onerilen_urunler.append(kategori_kitaplari[kategori].pop(0))
                    bu_turda_eklenen_oldu_mu = True

                if len(onerilen_urunler) == genel_limit:
                    break
            
            if not bu_turda_eklenen_oldu_mu:
                break
            
        onerilen_urunler.sort(key=lambda x: (x["skor"], x["kategori"], x["frekans"]), reverse=True)

    return favori_sayilarini_guncelle(onerilen_urunler)

class KategoriIstegi(BaseModel):
    kategori: str

@app.post("/kategori_urunleri")
def kategori_urunleri_getir(istek: KategoriIstegi, request: Request):
    
    aranan = istek.kategori.strip()
    
    bulunan_urunler = []
    
    for urun_adi, versiyonlar in request.app.state.urun_dict.items():
        for versiyon in versiyonlar:
            
            db_ana = str(versiyon['AnaKategori']).strip() if pd.notna(versiyon['AnaKategori']) else ""
            
            if aranan == db_ana:
                fiyat = None
                if pd.notna(versiyon['Fiyat']): 
                    try:
                        fiyat_metni = str(versiyon['Fiyat']).replace(',', '.').strip().lower()
                        if fiyat_metni != "" and fiyat_metni != "nan":
                            fiyat = float(fiyat_metni)
                    except ValueError:
                        fiyat = None
                        
                fav_count = 0
                if pd.notna(versiyon['FavCount']):
                    try:
                        fav_count = int(float(versiyon['FavCount']))
                    except:
                        fav_count = 0
                
                urun_kume = frozenset([urun_adi])
                gercek_frekans = request.app.state.gercek_satis_sayilari.get(urun_adi, 0)

                indirimli_fiyat = None

                indirimli_fiyat_degeri = versiyon.get('IndirimliFiyat')

                if pd.notna(indirimli_fiyat_degeri):
                    try:
                        fiyat_metni = str(indirimli_fiyat_degeri).replace(',', '.').strip()
                        if fiyat_metni and fiyat_metni.lower() != "nan":
                            indirimli_fiyat = float(fiyat_metni)
                    except (ValueError, TypeError):
                        indirimli_fiyat = None

                yayin_tarihi = versiyon.get('YayinTarihi')
                        
                bulunan_urunler.append({
                    "urun": urun_adi,
                    "yazar": versiyon['Yazar'] if pd.notna(versiyon['Yazar']) else "",
                    "fiyat": fiyat,
                    "gorsel_link": versiyon['GorselLink'] if pd.notna(versiyon['GorselLink']) else "",
                    "yayinevi": versiyon['Yayinevi'] if pd.notna(versiyon['Yayinevi']) else "",
                    "kategori": versiyon['AnaKategori'],
                    "fav_count": fav_count,
                    "frekans": gercek_frekans,
                    "IndirimliFiyat": indirimli_fiyat,
                    "YayinTarihi": yayin_tarihi,
                    "YeniMi": versiyon.get("YeniMi", False),
                    "StokMiktari": versiyon.get('StokMiktari', 0),
                    "Dil": versiyon.get('Dil') if pd.notna(versiyon.get('Dil')) else None,
                    "KapakTuru": versiyon.get('KapakTuru') if pd.notna(versiyon.get('KapakTuru')) else None,
                    "DegerlendirmeSayisi": versiyon.get('DegerlendirmeSayisi', 0),
                    "ToplamPuan": versiyon.get('ToplamPuan'),
                    "IndirimdeMi": int(versiyon.get('IndirimdeMi', 0)) if pd.notna(versiyon.get('IndirimdeMi')) else 0,
                    "Barkod": versiyon.get('Barkod'),
                })
                
    bulunan_urunler.sort(key=lambda x: x["frekans"], reverse=True)

    return favori_sayilarini_guncelle(bulunan_urunler)

class AramaIstegi(BaseModel):
    terim: str

def turkce_kucuk_harf(metin):
    return str(metin).replace("I", "ı").replace("İ", "i").lower()

@app.post("/arama")
def arama_yap(istek: AramaIstegi, request: Request):
    aranan = turkce_kucuk_harf(istek.terim.strip())
    bulunan_urunler = []

    if not aranan or len(aranan) < 3:
        return []

    for urun_adi, versiyonlar in request.app.state.urun_dict.items():
        for versiyon in versiyonlar:
            
            db_ana = str(versiyon['AnaKategori']).strip() if pd.notna(versiyon['AnaKategori']) else ""
            if not db_ana or db_ana == "nan":
                continue

            urun_adi_kucuk = turkce_kucuk_harf(urun_adi)
            yazar_kucuk = turkce_kucuk_harf(versiyon['Yazar']).strip() if pd.notna(versiyon['Yazar']) else ""
            yayinevi_kucuk = turkce_kucuk_harf(versiyon['Yayinevi']).strip() if pd.notna(versiyon['Yayinevi']) else ""

            if aranan in urun_adi_kucuk or aranan in yazar_kucuk or aranan in yayinevi_kucuk:
                
                fiyat = None
                if pd.notna(versiyon['Fiyat']): 
                    try:
                        fiyat_metni = str(versiyon['Fiyat']).replace(',', '.').strip().lower()
                        if fiyat_metni != "" and fiyat_metni != "nan":
                            fiyat = float(fiyat_metni)
                    except ValueError:
                        fiyat = None
                        
                fav_count = 0
                if pd.notna(versiyon['FavCount']):
                    try:
                        fav_count = int(float(versiyon['FavCount']))
                    except:
                        fav_count = 0

                yayin_tarihi = None
                tarih_degeri = versiyon.get('YayinTarihi')
                
                indirimli_fiyat = versiyon.get('IndirimliFiyat')

                if pd.notna(indirimli_fiyat):
                    try:
                        indirimli_fiyat = float(indirimli_fiyat)
                    except (ValueError, TypeError):
                        indirimli_fiyat = None
                else:
                    indirimli_fiyat = None


                if pd.notna(tarih_degeri):
                    try:
                        yayin_tarihi = pd.to_datetime(tarih_degeri).isoformat()
                    except (ValueError, TypeError):
                        yayin_tarihi = None

                gercek_frekans = request.app.state.gercek_satis_sayilari.get(urun_adi, 0)

                bulunan_urunler.append({
                    "urun": urun_adi,
                    "yazar": versiyon['Yazar'] if pd.notna(versiyon['Yazar']) else "",
                    "fiyat": fiyat,
                    "gorsel_link": versiyon['GorselLink'] if pd.notna(versiyon['GorselLink']) else "",
                    "yayinevi": versiyon['Yayinevi'] if pd.notna(versiyon['Yayinevi']) else "",
                    "kategori": versiyon['AnaKategori'],
                    "fav_count": fav_count,
                    "IndirimliFiyat": indirimli_fiyat,
                    "YayinTarihi": yayin_tarihi,
                    "YeniMi": versiyon.get("YeniMi", False),
                    "StokMiktari": versiyon.get('StokMiktari', 0),
                    "Dil": versiyon.get('Dil') if pd.notna(versiyon.get('Dil')) else None,
                    "KapakTuru": versiyon.get('KapakTuru') if pd.notna(versiyon.get('KapakTuru')) else None,
                    "DegerlendirmeSayisi": versiyon.get('DegerlendirmeSayisi', 0),
                    "ToplamPuan": versiyon.get('ToplamPuan'),
                    "IndirimdeMi": int(versiyon.get('IndirimdeMi', 0)) if pd.notna(versiyon.get('IndirimdeMi')) else 0,
                    "Barkod": versiyon.get('Barkod'),
                    "fav_count": fav_count
                })

    favori_sayilarini_guncelle(bulunan_urunler)
                
    bulunan_urunler.sort(key=lambda x: x["fav_count"], reverse=True)

    return bulunan_urunler


@app.get("/api/tum_urunler")
def tum_urunleri_getir(request: Request):
    tum_liste = []

    for urun_adi, versiyonlar in request.app.state.urun_dict.items():
        for v in versiyonlar:

            db_ana = str(v.get('AnaKategori', '')).strip()
            if not db_ana or db_ana.lower() == "nan":
                continue

            fiyat = None
            if pd.notna(v.get('Fiyat')):
                try:
                    fiyat_metni = str(v['Fiyat']).replace(',', '.').strip().lower()
                    if fiyat_metni != "" and fiyat_metni != "nan":
                        fiyat = float(fiyat_metni)
                except (ValueError, TypeError):
                    fiyat = None

            fav_count = 0
            if pd.notna(v.get('FavCount')):
                try:
                    fav_count = int(float(v['FavCount']))
                except (ValueError, TypeError):
                    fav_count = 0

            yazar = str(v['Yazar']).strip() if pd.notna(v.get('Yazar')) else ""
            yayinevi = str(v['Yayinevi']).strip() if pd.notna(v.get('Yayinevi')) else ""
            gorsel = str(v['GorselLink']).strip() if pd.notna(v.get('GorselLink')) else ""

            if yazar.lower() == "nan":
                yazar = ""
            if yayinevi.lower() == "nan":
                yayinevi = ""
            if gorsel.lower() == "nan":
                gorsel = ""

            indirimli_fiyat = None

            if pd.notna(v.get('IndirimliFiyat')):
                try:
                    fiyat_metni = str(v['IndirimliFiyat']).replace(',', '.').strip()

                    if fiyat_metni and fiyat_metni.lower() != "nan":
                        indirimli_fiyat = float(fiyat_metni)

                except (ValueError, TypeError):
                    indirimli_fiyat = None

            yayin_tarihi = v.get('YayinTarihi')

            gercek_frekans = request.app.state.gercek_satis_sayilari.get(urun_adi, 0)

            tum_liste.append({
                "urun": urun_adi,
                "Barkod": v.get('Barkod'),
                "yazar": yazar,
                "yayinevi": yayinevi,
                "kategori": db_ana,
                "gorsel_link": gorsel,
                "fiyat": fiyat,
                "fav_count": fav_count,
                "IndirimliFiyat": indirimli_fiyat,
                "frekans": gercek_frekans,
                "YayinTarihi": yayin_tarihi,
                "YeniMi": v.get("YeniMi", False),
                "StokMiktari": v.get('StokMiktari', 0),
                "Dil": v.get('Dil') if pd.notna(v.get('Dil')) else None,
                "KapakTuru": v.get('KapakTuru') if pd.notna(v.get('KapakTuru')) else None,
                "DegerlendirmeSayisi": v.get('DegerlendirmeSayisi', 0),
                "ToplamPuan": v.get('ToplamPuan'),
                "IndirimdeMi": int(v.get('IndirimdeMi', 0)) if pd.notna(v.get('IndirimdeMi')) else 0,
            })

    return favori_sayilarini_guncelle(tum_liste)

@app.get("/urun_detay/{barkod}")
def urun_detay(barkod: str):

    urun = app.state.barkod_dict.get(barkod)

    if not urun:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı.")

    formatlar = []
    gorulen_kapaklar = set()

    for diger_urun in app.state.urun_dict.get(urun.get('Urun'), []):

        if (
            diger_urun.get('Yazar') == urun.get('Yazar')
            and diger_urun.get('Yayinevi') == urun.get('Yayinevi')
            and pd.notna(diger_urun.get('KapakTuru'))
            and diger_urun.get('KapakTuru')
            and diger_urun.get('KapakTuru') not in gorulen_kapaklar
        ):
            formatlar.append({
                'Barkod': diger_urun.get('Barkod'),
                'KapakTuru': diger_urun.get('KapakTuru'),
                'Fiyat': diger_urun.get('Fiyat'),
                'IndirimliFiyat': diger_urun.get('IndirimliFiyat'),
                'GorselLink': diger_urun.get('GorselLink'),
                'StokMiktari': diger_urun.get('StokMiktari')
            })

            gorulen_kapaklar.add(diger_urun.get('KapakTuru'))

    temiz_urun = {
        key: value if pd.notna(value) else None
        for key, value in urun.items()
    }

    temiz_formatlar = [
        {
            key: value if pd.notna(value) else None
            for key, value in format.items()
        }
        for format in formatlar
    ]

    return {
        **temiz_urun,
        "Formatlar": temiz_formatlar
    }

@app.get("/yazarin_kitaplari/{barkod}")
def yazarin_kitaplari(barkod: str):

    urun = app.state.barkod_dict.get(barkod)

    if not urun:
        raise HTTPException(
            status_code=404,
            detail="Ürün bulunamadı."
        )

    yazar = urun.get('Yazar')

    if pd.isna(yazar) or not yazar:
        return []

    kitaplar = []
    eklenen_eserler = set()

    for urun_adi, versiyonlar in app.state.urun_dict.items():

        if urun_adi == urun.get('Urun'):
            continue

        for versiyon in versiyonlar:

            if versiyon.get('Yazar') != yazar:
                continue

            if versiyon.get('AnaKategori') not in ['Kitap', 'E-Kitap']:
                continue

            if urun_adi in eklenen_eserler:
                continue

            kitap = {
                "Urun": urun_adi,
                **versiyon
            }

            temiz_kitap = {
                key: value if pd.notna(value) else None
                for key, value in kitap.items()
            }

            kitaplar.append(temiz_kitap)
            eklenen_eserler.add(urun_adi)

    return favori_sayilarini_guncelle(kitaplar[:15], "FavCount")