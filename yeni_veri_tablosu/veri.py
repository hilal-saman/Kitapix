
import pandas as pd
import numpy as np
from sqlalchemy import create_engine

df_siparisler = pd.read_excel('ecom_order_data.xlsx')
df_scraping = pd.read_excel('urunler_scraping.xlsx', header=None)

scraping_secili = df_scraping[[26, 3, 38, 4, 40, 39, 42, 32, 20, 19, 11, 16, 22]].copy()

scraping_secili.columns = [
    'Barkod',
    'Urun',
    'AnaKategori',
    'AltKategori_Ham',
    'Yayinevi',
    'Yazar',
    'GorselLink',
    'FavoriSayisi',
    'Fiyat',
    'IndırımliFiyat',
    'YayinTarihi',
    'Dil',
    'KapakTuru'
]

scraping_secili = scraping_secili[
    scraping_secili['AnaKategori'] != 'Ergonomik Ürünler'
].copy()

scraping_secili.loc[
    scraping_secili['AnaKategori'] == 'E-Kitap',
    'KapakTuru'
] = 'E-Kitap'

scraping_secili.loc[
    scraping_secili['AnaKategori'] == 'Elektronik',
    'KapakTuru'
] = None

scraping_secili['StokMiktari'] = np.random.randint(0, 100, size=len(scraping_secili))

scraping_secili['YayinTarihi'] = pd.to_datetime(scraping_secili['YayinTarihi'], errors='coerce')

siparisler_secili = df_siparisler[['OrderId', 'Barcode', 'ReviewCount', 'TotalRating']].copy()

siparisler_secili.rename(
    columns={
        'Barcode': 'Barkod',
        'OrderId': 'SiparisNo',
        'ReviewCount': 'DegerlendirmeSayisi',
        'TotalRating': 'ToplamPuan'
    },
    inplace=True
)

def alt_kategori_bul(ham_veri):
    if pd.isna(ham_veri):
        return ham_veri

    parcalar = str(ham_veri).split('/')

    if len(parcalar) >= 2:
        hedef = parcalar[-2]
        return hedef.replace('-', ' ')
    else:
        return ham_veri

scraping_secili['AltKategori'] = scraping_secili['AltKategori_Ham'].apply(alt_kategori_bul)

scraping_secili.drop('AltKategori_Ham', axis=1, inplace=True)

siparisler_secili['Barkod'] = siparisler_secili['Barkod'].astype(str)
scraping_secili['Barkod'] = scraping_secili['Barkod'].astype(str)

scraping_secili = scraping_secili.drop_duplicates(subset=['Barkod'], keep='first')

df_final = pd.merge(siparisler_secili, scraping_secili, on='Barkod', how='inner')

df_final['Fiyat'] = pd.to_numeric(
    df_final['Fiyat'].astype(str).str.replace(',', '.', regex=False),
    errors='coerce'
)

df_final = df_final.dropna(subset=['Fiyat'])

df_final['IndırımliFiyat'] = pd.to_numeric(
    df_final['IndırımliFiyat'].astype(str).str.replace(',', '.', regex=False),
    errors='coerce'
)

df_final['IndirimdeMi'] = (
    df_final['Fiyat'].notna()
    & df_final['IndırımliFiyat'].notna()
    & (df_final['IndırımliFiyat'] > 0)
    & (df_final['IndırımliFiyat'] < df_final['Fiyat'])
).astype(int)

print(f"Eşleşme tamamlandı! Oluşan yeni tablonun satır sayısı: {len(df_final)}")

engine = create_engine(
    'mssql+pyodbc://@localhost/UrunOneriDB?driver=ODBC+Driver+17+for+SQL+Server&Trusted_Connection=yes'
)

df_final.to_sql('UrunScraping', con=engine, if_exists='replace', index=False)
