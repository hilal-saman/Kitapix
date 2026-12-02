/* DOM ELEMANLARI */

const aramaKutusu = document.getElementById('searchInput');
const aramaBtn = document.getElementById('searchBtn');
const kategoriBtn = document.querySelector('.mobile-category-btn');
const kategoriListe = document.querySelector('#categoryList');
const sepetButonu = document.getElementById('cartBtn');
const logoBtn = document.querySelector('.logo');
const anaSayfa = document.getElementById('homeView');
const sepetSayfası = document.getElementById('cartView');
const kategoriSayfası = document.getElementById('categoryView');
const aiGrid = document.getElementById('aiProductGrid');
const tabUrun = document.getElementById('btnTabProduct');
const tabKategori = document.getElementById('btnTabCategory');
const aiGeriBtn = document.getElementById('prevAiBtn');
const aiIleriBtn = document.getElementById('nextAiBtn');
const aramaListesi = document.getElementById('liveSearchResults');
const aramaSayfasi = document.getElementById('searchView');

const kategoriLinkleri = document.querySelectorAll('#categoryList li');
const registerForm = document.getElementById('form-register');
const passwordWarning = document.getElementById('password-warning');
const loginForm = document.getElementById('form-login');
const registerPasswordInput = document.getElementById('registerPagePassword');
const ruleLength = document.getElementById('rule-length');
const ruleLetter = document.getElementById('rule-letter');
const ruleNumber = document.getElementById('rule-number');

const inputAlanlari = [
    { id: 'reg-ad', errId: 'err-ad' },
    { id: 'reg-soyad', errId: 'err-soyad' },
    { id: 'reg-email', errId: 'err-email' },
    { id: 'registerPagePassword', errId: 'err-sifre' }
];

const bsTabs = document.querySelectorAll('.bestseller-tabs li');
const bsTrack = document.getElementById('bestsellerTrack');
const bsPrev = document.getElementById('bsPrevBtn');
const bsNext = document.getElementById('bsNextBtn');

const authMenuBtn = document.getElementById('authMenuBtn');
const authDropdown = document.getElementById('authDropdown');
const sortSelect = document.getElementById('sortSelect');
const searchSortSelect = document.getElementById('searchSortSelect');
const searchBrandSearchInput = document.getElementById('searchBrandSearchInput');
const searchAuthorSearchInput = document.getElementById('searchAuthorSearchInput');
const searchPriceBtn = document.getElementById('searchPriceFilterBtn');

const formForgotStep1 = document.getElementById('form-forgot-step1');
const formForgotStep2 = document.getElementById('form-forgot-step2');
const formForgotStep3 = document.getElementById('form-forgot-step3');
const forgotPasswordInput = document.getElementById('forgot-new-pass');
const ruleForgotLength = document.getElementById('rule-forgot-length');
const ruleForgotLetter = document.getElementById('rule-forgot-letter');
const ruleForgotNumber = document.getElementById('rule-forgot-number');

/* GLOBAL DEĞİŞKENLER VE UYGULAMA DURUMU */

let tumUrunlerListesi = [];
let kategoriUrunListesi = [];
let gosterilecekListe = [];

let aktifOneriModu = "urun_adi";
let sonOneriImzasi = "";

const filterState = {
    yayinevi: [],
    yazar: [],
    minPrice: 0,
    maxPrice: Infinity
};

let aktifSayfa = 1;
const urunBasina = 12;

let aiGuncelAdim = 0;
let aiMaxAdim = 0;

let aktifSlide = 0;
let otomatikDonme;

let bsGuncelAdim = 0;
let bsMaxAdim = 0;
let bsOtomatikDonme;
let resizeZamanlayici;

let geciciEmail = "";
let geciciKod = "";

let oncekiListeHash = null;
let oncekiListeScroll = 0;

/* ORTAK YARDIMCI FONKSİYONLAR */

function bildirimGoster(mesaj) {
    let toast = document.getElementById('toastNotification');
    
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toastNotification';
        toast.className = 'toast-notification';
        document.body.appendChild(toast);
    }

    toast.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width:20px;height:20px; flex-shrink:0;">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
        <div class="toast-text">${mesaj}</div>
    `;

    toast.classList.add('show');

    if (window.toastTimeout) {
        clearTimeout(window.toastTimeout);
    }

    window.toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

window.togglePassword = function(inputId) {
    const passwordInput = document.getElementById(inputId);
    const toggleIcon = passwordInput.nextElementSibling;

    const eyeOpen = `
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width:20px; height:20px;">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        </svg>`;

    const eyeClosed = `
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width:20px; height:20px;">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.223 6.223A10.477 10.477 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.223 6.223 3 3m3.223 3.223 3.223 3.223m0 0 3.223 3.223m0 0 3.223 3.223M19.5 19.5 3 3" />
        </svg>`;

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.innerHTML = eyeClosed;
    } else {
        passwordInput.type = 'password';
        toggleIcon.innerHTML = eyeOpen; 
    }
};

/* ÜRÜN DETAY SAYFASI */

function urunDetayinaGit(barkod) {
    if (!barkod) {
        console.error("Ürünün barkod bilgisi bulunamadı.");
        return;
    }

    const hash = window.location.hash.replace('#', '');

    if (hash.startsWith('kategori-') || hash.startsWith('arama-')) {
        oncekiListeHash = hash;
        oncekiListeScroll = window.scrollY;
    }

    window.location.hash = `urun-${encodeURIComponent(barkod)}`;
}

async function urunDetayiniGetir(barkod) {

    const detayAlan = document.getElementById('productDetailContent');

    detayAlan.innerHTML = 'Ürün detayları yükleniyor...';

    try {
        const response = await fetch(
            `http://localhost:5005/api/urun_detay/${encodeURIComponent(barkod)}`
        );

        if (!response.ok) {
            throw new Error('Ürün detayları alınamadı.');
        }

        const urun = await response.json();

        const normalFiyat = Number(urun.fiyat);
        const indirimliFiyat = Number(urun.indirimliFiyat);

        const indirimVar =
            Number(urun.indirimdeMi) === 1 &&
            urun.indirimliFiyat != null &&
            urun.indirimliFiyat !== '' &&
            Number.isFinite(indirimliFiyat) &&
            indirimliFiyat > 0 &&
            Number.isFinite(normalFiyat) &&
            normalFiyat > indirimliFiyat;

        const fiyatFormatla = fiyat =>
            fiyat.toFixed(2).replace('.', ',') + ' TL';

        const sepeteEkleFiyati = indirimVar
            ? indirimliFiyat
            : normalFiyat;

        let fiyatHTML = '';

        if (indirimVar) {
            fiyatHTML = `
                <div class="product-price-wrapper">
                    <span class="product-old-price">
                        ${fiyatFormatla(normalFiyat)}
                    </span>
                    <span class="product-discount-price">
                        ${fiyatFormatla(indirimliFiyat)}
                    </span>
                </div>`;
        } else {
            fiyatHTML = `
                <span class="product-price">
                    ${Number.isFinite(normalFiyat) && urun.fiyat != null
                        ? fiyatFormatla(normalFiyat)
                        : 'Fiyat Yok'}
                </span>`;
        }

        const stoktaVar = Number(urun.stokMiktari) > 0;

        const stokHTML = stoktaVar
            ? `
                <button
                    class="add-to-cart-btn"
                    onclick="sepeteEkle(this)"
                    data-barkod="${urun.barkod}"
                    data-urun="${urun.urun}"
                    data-fiyat="${sepeteEkleFiyati}"
                    data-gorsel="${urun.gorselLink || 'resimyok.jpg'}"
                    data-kategori="${urun.anaKategori || ''}">
                    Sepete Ekle
                </button>
            `
            : `
                <div class="out-of-stock">
                    Stokta Yok
                </div>
            `;

        const yeniLabel = urun.yeniMi === true
            ? '<span class="new-product-label">Yeni</span>'
            : '';

        console.log('Gelen ürün detayları:', urun);

        const ozellikler = [
            { baslik: 'Dil', deger: urun.dil },
            {
                baslik: 'Yayın Yılı',
                deger: urun.yayinTarihi
                    ? new Date(urun.yayinTarihi).getFullYear()
                    : null
            },
            { baslik: 'Barkod', deger: urun.barkod }
        ];

        const ozelliklerHTML = ozellikler
            .filter(ozellik => ozellik.deger)
            .map(ozellik => `
                <div class="detail-feature">
                    <span>${ozellik.baslik}</span>
                    <strong>${ozellik.deger}</strong>
                </div>
            `).join('');

        detayAlan.innerHTML = `
            <div class="product-detail">

                <div class="product-detail-image">
                    ${yeniLabel}
                    <img
                        src="${urun.gorselLink || 'resimyok.jpg'}"
                        alt="${urun.urun || 'Ürün'}">
                </div>

                <div class="product-detail-info">

                    <div class="detail-title-row">
                        <h1>${urun.urun || ''}</h1>
                        <div id="detailFavoriteArea"></div>
                    </div>

                    ${urun.yazar ? `<p>Yazar: ${urun.yazar}</p>` : ''}

                    ${urun.yayinevi ? `<p>${urun.yayinevi}</p>` : ''}

                    <p id="detailFavoriteCount" data-barkod="${urun.barkod}" hidden></p>

                    <button type="button" id="detailRatingLink" hidden></button>

                    ${fiyatHTML}

                    <div id="detailFormats"></div>

                    ${stokHTML}

                    ${ozelliklerHTML
                        ? `
                            <div class="detail-features">
                                <h4>Öne Çıkan Bilgiler</h4>

                                <div class="detail-features-grid">
                                    ${ozelliklerHTML}
                                </div>
                            </div>
                        `
                        : ''}

                </div>

            </div>

            <div id="authorBooksSection"></div>

            <div id="reviewSection"></div>
        `;

    const formatlar = urun.formatlar || [];
    const formatAlani = document.getElementById('detailFormats');

    if (formatlar.length > 0) {
        formatAlani.innerHTML = `
            <h4>Tüm Formatlar (${formatlar.length} Adet)</h4>
            <div class="detail-format-list"></div>
        `;

        const formatListesi =
            formatAlani.querySelector('.detail-format-list');

        formatlar.forEach(format => {
            const buton = document.createElement('button');

            buton.className = 'detail-format-option';

            if (format.kapakTuru === urun.kapakTuru) {
                buton.classList.add('active');
            }

            const gorsel = document.createElement('img');
            gorsel.src = format.gorselLink || 'resimyok.jpg';
            gorsel.alt = format.kapakTuru || '';

            const metin = document.createElement('span');
            metin.textContent = format.kapakTuru;

            buton.append(gorsel, metin);

            buton.onclick = () => {
                urunDetayinaGit(format.barkod);
            };

            formatListesi.appendChild(buton);
        });
    }

    await degerlendirmeleriGetir(barkod);

    if (
        urun.yazar &&
        ['Kitap', 'E-Kitap'].includes(urun.anaKategori)
    ) {
        await yazarinKitaplariniGetir(barkod);
    }
    
    } catch (error) {
        console.error('Ürün detay hatası:', error);
        detayAlan.innerHTML = 'Ürün detayları yüklenirken bir hata oluştu.';
    }
}

/* YAZARIN DİĞER KİTAPLARI */

async function yazarinKitaplariniGetir(barkod) {
    const alan = document.getElementById('authorBooksSection');

    if (!alan) return;

    try {
        const response = await fetch(
            `http://localhost:5005/api/yazarin_kitaplari/${encodeURIComponent(barkod)}`
        );

        if (!response.ok) {
            throw new Error('Kitaplar alınamadı.');
        }

        const kitaplar = await response.json();

        if (kitaplar.length === 0) return;

        alan.innerHTML = `
            <h2>Yazarın Diğer Kitapları</h2>

            <div class="author-slider">
                <button class="nav-btn author-prev">❮</button>

                <div class="author-books-track"></div>

                <button class="nav-btn author-next">❯</button>
            </div>
        `;

        const track = alan.querySelector('.author-books-track');

        kitaplar.forEach(item => {
            const kart = document.createElement('div');

            kart.className = 'product-card';

            kart.innerHTML = `
                <div class="card-image-wrapper" style="position: relative;">

                    <button type="button"
                        class="card-favorite-btn"
                        aria-label="Favorilere ekle"
                        disabled>
                        ♡
                    </button>

                    <img class="product-image">
                </div>

                <div class="card-content">
                    <h3 class="product-title"></h3>
                    <span class="product-author"></span>
                    <span class="product-publisher"></span>

                    <div class="card-bottom">
                        <span class="product-price"></span>
                    </div>
                </div>
            `;

            kart.querySelector('.product-image').src =
                item.gorselLink || 'resimyok.jpg';

            kart.querySelector('.product-title').textContent =
                item.urun || '';

            kart.querySelector('.product-author').textContent =
                item.yazar || '';

            kart.querySelector('.product-publisher').textContent =
                item.yayinevi || '';

            const normalFiyat = Number(item.fiyat);
            const indirimliFiyat = Number(item.indirimliFiyat);

            const indirimVar =
                Number(item.indirimdeMi) === 1 &&
                item.indirimliFiyat != null &&
                indirimliFiyat > 0 &&
                normalFiyat > indirimliFiyat;

            const fiyatFormatla = fiyat =>
                fiyat.toFixed(2).replace('.', ',') + ' TL';

            let fiyatHTML = '';

            if (indirimVar) {
                fiyatHTML = `
                    <div class="product-price-wrapper">
                        <span class="product-old-price">
                            ${fiyatFormatla(normalFiyat)}
                        </span>

                        <span class="product-discount-price">
                            ${fiyatFormatla(indirimliFiyat)}
                        </span>
                    </div>
                `;
            } else {
                fiyatHTML = `
                    <span class="product-price">
                        ${item.fiyat != null
                            ? fiyatFormatla(normalFiyat)
                            : 'Fiyat Yok'}
                    </span>
                `;
            }

            const sepeteEkleFiyati = indirimVar
                ? indirimliFiyat
                : normalFiyat;

            const stoktaVar = Number(item.stokMiktari) > 0;

            let stokHTML = '';

            if (stoktaVar) {
                stokHTML = `
                    <button class="add-to-cart-btn"
                        onclick="event.stopPropagation(); sepeteEkle(this)"
                        data-barkod="${item.barkod}"
                        data-urun="${item.urun}"
                        data-fiyat="${sepeteEkleFiyati}"
                        data-gorsel="${item.gorselLink || 'resimyok.jpg'}"
                        data-kategori="${item.anaKategori || ''}">

                        <svg xmlns="http://www.w3.org/2000/svg"
                            fill="none" viewBox="0 0 24 24"
                            stroke-width="2" stroke="currentColor">
                            <path stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M2.25 3h1.386l3.864 11.25h11.218L21 6H4
                                M7.5 14.25a3 3 0 0 0-3 3h15.75
                                M6 20.25h.008m12.75 0h.008" />
                        </svg>

                    </button>
                `;
            } else {
                stokHTML = `
                    <div class="out-of-stock">Stokta Yok</div>
                `;
            }

            kart.querySelector('.card-bottom').innerHTML = `
                ${fiyatHTML}
                ${stokHTML}
            `;

            kart.onclick = () => {
                urunDetayinaGit(item.barkod);
            };

            const favoriButonu = kart.querySelector('.card-favorite-btn');

            favoriButonu.dataset.barkod = item.barkod;

            track.appendChild(kart);
        });

        kartFavorileriniHazirla(track);

        function kitaplariKaydir(yon) {
            const ilkKart = track.querySelector('.product-card');
            if (!ilkKart) return;

            const gap = parseFloat(getComputedStyle(track).gap) || 0;
            const kaydirmaMiktari = ilkKart.offsetWidth + gap;

            track.scrollBy({
                left: yon * kaydirmaMiktari,
                behavior: 'smooth'
            });
        }

        alan.querySelector('.author-prev').onclick = () => {
            kitaplariKaydir(-1);
        };

        alan.querySelector('.author-next').onclick = () => {
            kitaplariKaydir(1);
        };

    } catch (error) {
        console.error('Yazarın kitapları hatası:', error);
    }
}

/* DEĞERLENDİRME VE YORUM İŞLEMLERİ */

async function degerlendirmeleriGetir(barkod) {
    const alan = document.getElementById('reviewSection');

    if (!alan) return;

    try {
        const response = await fetch(
            `http://localhost:5005/api/degerlendirme/${encodeURIComponent(barkod)}`
        );

        if (!response.ok) {
            throw new Error('Değerlendirmeler alınamadı.');
        }

        const sonuc = await response.json();

        if (!alan.isConnected) return;

        const favoriAlani = document.getElementById('detailFavoriteCount');
        favoriAlani.textContent =
            `${sonuc.favoriSayisi.toLocaleString('tr-TR')} kişi favoriledi`;
        favoriAlani.hidden = false;

        const puanButonu = document.getElementById('detailRatingLink');

        if (sonuc.degerlendirmeSayisi > 0) {
            const puan = sonuc.ortalamaPuan.toFixed(1).replace('.', ',');

            const yildiz = document.createElement('span');
            yildiz.className = 'detail-rating-star';
            yildiz.textContent = '★';
            yildiz.setAttribute('aria-hidden', 'true');

            puanButonu.replaceChildren(
                yildiz,
                `${puan} / 10 · ${sonuc.degerlendirmeSayisi} değerlendirme`
            );
        } else {
            puanButonu.textContent = 'Henüz değerlendirme yok';
        }

        puanButonu.hidden = false;
        puanButonu.onclick = () => {
            alan.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };

        const doluYildiz = Math.round(sonuc.ortalamaPuan);

        const yildizHTML =
            '★'.repeat(doluYildiz) +
            '☆'.repeat(10 - doluYildiz);

        const yorumlar = (sonuc.yorumlar || []).filter(
            item => item.yorum && item.yorum.trim() !== ''
        );

        const puanVar = sonuc.degerlendirmeSayisi > 0;

        alan.innerHTML = `
            <h2>Değerlendirme ve Yorumlar</h2>

            <div class="review-summary">
                <div class="review-summary-info">
                    ${puanVar ? `
                        <div class="review-score">
                            ${sonuc.ortalamaPuan.toFixed(1).replace('.', ',')}
                            <span>/ 10</span>
                        </div>
                        <div class="review-stars" aria-hidden="true">
                            ${yildizHTML}
                        </div>
                    ` : ''}

                    <div class="review-count">
                        ${sonuc.degerlendirmeSayisi} değerlendirme ·
                        ${yorumlar.length} yorum
                    </div>
                </div>

                <button type="button"
                        id="reviewToggleBtn"
                        aria-expanded="false"
                        aria-controls="reviewFormArea">
                    Değerlendirme Yap
                </button>
            </div>

            <div id="reviewFormArea" hidden></div>
            <div id="reviewList"></div>
        `;

        const yorumAlani = document.getElementById('reviewList');

        if (yorumlar.length === 0) {
            yorumAlani.innerHTML = '<p class="review-empty">Henüz yorum yok.</p>';
        }

        const formAlani = document.getElementById('reviewFormArea');
        const formButonu = document.getElementById('reviewToggleBtn');

        formButonu.onclick = () => {
            if (!localStorage.getItem('kitapix_token')) {
                bildirimGoster('Değerlendirme yapmak için giriş yapınız.');
                window.location.hash = 'giris';
                return;
            }

            formAlani.hidden = !formAlani.hidden;

            formButonu.setAttribute('aria-expanded', String(!formAlani.hidden));
            formButonu.textContent = formAlani.hidden
                ? 'Değerlendirme Yap'
                : 'Kapat';
        };

        yorumlar.forEach(item => {
            const yorumKart = document.createElement('div');

            yorumKart.className = 'review-card';

            yorumKart.innerHTML = `
                <div class="review-avatar"></div>

                <div class="review-content">
                    <div class="review-header">
                        <strong class="review-name"></strong>
                        <span class="review-date"></span>
                    </div>

                    <div class="review-stars"></div>

                    <p class="review-text"></p>
                </div>
            `;

            yorumKart.querySelector('.review-avatar').textContent =
                (item.ad?.charAt(0) || '') +
                (item.soyad?.charAt(0) || '');

            yorumKart.querySelector('.review-name').textContent =
                `${item.ad || ''} ${item.soyad?.charAt(0) || ''}.`;

            yorumKart.querySelector('.review-date').textContent =
                new Date(item.tarih).toLocaleDateString('tr-TR');

            yorumKart.querySelector('.review-stars').textContent =
                '★'.repeat(item.puan) +
                '☆'.repeat(10 - item.puan);

            yorumKart.querySelector('.review-text').textContent =
                item.yorum;

            yorumAlani.appendChild(yorumKart);
        });

        degerlendirmeFormunuHazirla(barkod);

        await detayFavorisiniHazirla(barkod);

    } catch (error) {
        console.error('Değerlendirme hatası:', error);
    }
}

function degerlendirmeFormunuHazirla(barkod) {
    const alan = document.getElementById('reviewFormArea');
    const token = localStorage.getItem('kitapix_token');

    if (!alan) return;

    if (!token) {
        alan.innerHTML = `
            <p>
                Değerlendirme yapmak için
                <a href="#giris">giriş yapınız.</a>
            </p>
        `;
        return;
    }

    alan.innerHTML = `
        <form id="reviewForm">
            <h3>Değerlendirme Yap</h3>

            <div class="rating-options">
                <button type="button" data-puan="0">0</button>

                ${Array.from({ length: 10 }, (_, i) => `
                    <button type="button" data-puan="${i + 1}">
                        ☆
                    </button>
                `).join('')}
            </div>

            <p id="selectedRating" aria-live="polite">0 ile 10 arasında bir puan seçin.</p>

            <textarea
                id="reviewComment"
                maxlength="1000"
                placeholder="Ürün hakkındaki düşüncelerinizi yazın (isteğe bağlı)">
            </textarea>

            <button type="submit" class="review-submit-btn">
                Değerlendirmeyi Gönder
            </button>

            <p id="reviewMessage"></p>
        </form>
    `;

    let secilenPuan = null;

    const form = document.getElementById('reviewForm');
    const puanButonlari = alan.querySelectorAll('[data-puan]');

    puanButonlari.forEach(buton => {
        buton.onclick = () => {
            secilenPuan = Number(buton.dataset.puan);

            puanButonlari.forEach(b => {
                const puan = Number(b.dataset.puan);

                if (puan > 0) {
                    b.textContent = puan <= secilenPuan ? '★' : '☆';
                }

                b.classList.toggle('active', puan === secilenPuan);
            });

                document.getElementById('selectedRating').textContent =
                    `Seçtiğiniz puan: ${secilenPuan} / 10`;
        };
    });

    form.onsubmit = async (event) => {
        event.preventDefault();

        if (secilenPuan === null) {
            bildirimGoster('Lütfen bir puan seçiniz.');
            return;
        }

        const yorum = document.getElementById('reviewComment').value.trim();

        const mesajAlani = document.getElementById('reviewMessage');
        const gonderButonu = form.querySelector('.review-submit-btn');

        gonderButonu.disabled = true;

        try {
            const response = await fetch(
                'http://localhost:5005/api/degerlendirme',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        Barkod: barkod,
                        Puan: secilenPuan,
                        Yorum: yorum
                    })
                }
            );

            const sonuc = await response.json().catch(() => ({}));

            if (!response.ok) {
                mesajAlani.textContent =
                    sonuc.mesaj || 'Değerlendirme kaydedilemedi.';
                return;
            }

            bildirimGoster('Değerlendirmeniz kaydedildi.');

            if (alan.isConnected) {
                await degerlendirmeleriGetir(barkod);
            }

        } catch (error) {
            mesajAlani.textContent = 'Sunucuya bağlanılamadı.';
        } finally {
            gonderButonu.disabled = false;
        }
    };
}

/* FAVORİ İŞLEMLERİ */

async function favorileriGetir() {
    const token = localStorage.getItem('kitapix_token');

    if (!token) return [];

    const response = await fetch(
        'http://localhost:5005/api/favoriler',
        {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        }
    );

    if (!response.ok) {
        throw new Error('Favoriler alınamadı.');
    }

    return await response.json();
}

async function favoriSayisiniGuncelle(barkod) {
    try {
        const response = await fetch(
            `http://localhost:5005/api/degerlendirme/${encodeURIComponent(barkod)}`
        );

        if (!response.ok) return;

        const sonuc = await response.json();
        const favoriSayisi = sonuc.favoriSayisi;

        const listeler = [
            tumUrunlerListesi,
            kategoriUrunListesi,
            gosterilecekListe
        ];

        listeler.forEach(liste => {
            liste.forEach(item => {
                if (item.barkod === barkod) {
                    item.fav_count = favoriSayisi;
                }
            });
        });

        const favoriButonlari = document.querySelectorAll('.card-favorite-btn');

        favoriButonlari.forEach(buton => {
            if (buton.dataset.barkod !== barkod) return;

            const kart = buton.closest('.product-card');

            if (!kart) return;

            const statsAlani = kart.querySelector(
                '.product-stats, .product-stats-empty'
            );

            if (statsAlani) {
                let favoriRozeti = statsAlani.querySelector('.fav-badge');

                if (favoriSayisi > 0) {
                    if (!favoriRozeti) {
                        favoriRozeti = document.createElement('span');
                        favoriRozeti.className = 'stat-badge fav-badge';
                        statsAlani.appendChild(favoriRozeti);
                    }

                    favoriRozeti.textContent = `❤ ${favoriSayisi} favori`;
                } else if (favoriRozeti) {
                    favoriRozeti.remove();
                }

                statsAlani.className = statsAlani.children.length > 0
                    ? 'product-stats'
                    : 'product-stats-empty';
            }

            const favoriAlani = kart.querySelector(
                '.favorite-section, .favorite-section-empty'
            );

            if (favoriAlani) {
                favoriAlani.className = favoriSayisi > 0
                    ? 'favorite-section'
                    : 'favorite-section-empty';

                favoriAlani.innerHTML = favoriSayisi > 0
                    ? `<span class="heart-icon">❤</span>
                    <span class="fav-text">${favoriSayisi} kişi favoriledi!</span>`
                    : '';
            }
        });

        const detayAlani = document.getElementById('detailFavoriteCount');

        if (detayAlani && detayAlani.dataset.barkod === barkod) {
            detayAlani.textContent =
                `${favoriSayisi.toLocaleString('tr-TR')} kişi favoriledi`;
        }

    } catch (error) {
        console.error('Favori sayısı güncellenemedi:', error);
    }
}

async function favoriDegistir(barkod, favorideMi) {
    const token = localStorage.getItem('kitapix_token');

    if (!token) {
        bildirimGoster('Favorilere eklemek için giriş yapınız.');
        return false;
    }

    try {
        let response;

        if (favorideMi) {
            response = await fetch(
                `http://localhost:5005/api/favoriler/${encodeURIComponent(barkod)}`,
                {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
        } else {
            response = await fetch(
                'http://localhost:5005/api/favoriler',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        Barkod: barkod
                    })
                }
            );
        }

        if (!response.ok) {
            throw new Error('Favori işlemi başarısız.');
        }

        bildirimGoster(
            favorideMi
                ? 'Ürün favorilerden çıkarıldı.'
                : 'Ürün favorilere eklendi.'
        );

        document.querySelectorAll('.card-favorite-btn').forEach(buton => {
            if (buton.dataset.barkod === barkod) {
                buton.classList.toggle('active', !favorideMi);
                buton.textContent = !favorideMi ? '♥' : '♡';
            }
        });

        await favoriSayisiniGuncelle(barkod);

        return true;

    } catch (error) {
        console.error('Favori hatası:', error);
        bildirimGoster('Favori işlemi gerçekleştirilemedi.');
        return false;
    }
}

async function detayFavorisiniHazirla(barkod) {
    const alan = document.getElementById('detailFavoriteArea');

    if (!alan) return;

    let favorideMi = false;

    try {
        const favoriler = await favorileriGetir();

        favorideMi = favoriler.includes(barkod);

    } catch (error) {
        console.error('Favori listesi hatası:', error);
        return;
    }

    alan.innerHTML = `
        <button class="detail-favorite-btn" type="button">
            ${favorideMi ? '♥' : '♡'}
        </button>
    `;

    const buton = alan.querySelector('.detail-favorite-btn');

    buton.classList.toggle('active', favorideMi);

    buton.onclick = async () => {
        buton.disabled = true;

        try {
            const basarili = await favoriDegistir(barkod, favorideMi);

            if (basarili) {
                favorideMi = !favorideMi;

                buton.textContent = favorideMi ? '♥' : '♡';

                buton.classList.toggle('active', favorideMi);
            }

                    } finally {
                        buton.disabled = false;
                    }
                };
            }

async function kartFavorileriniHazirla(grid) {
    const butonlar = grid.querySelectorAll('.card-favorite-btn');

    try {
        const favoriler = await favorileriGetir();

        butonlar.forEach(buton => {
            const barkod = buton.dataset.barkod;

            let favorideMi = favoriler.includes(barkod);

            buton.textContent = favorideMi ? '♥' : '♡';
            buton.classList.toggle('active', favorideMi);
            buton.disabled = false;

            buton.onclick = async (event) => {
                event.stopPropagation();

                buton.disabled = true;

                try {
                    favorideMi = buton.classList.contains('active');

                    const basarili = await favoriDegistir(
                        barkod, favorideMi
                    );

                    if (basarili) {
                        favorideMi = !favorideMi;

                        buton.textContent = favorideMi ? '♥' : '♡';

                        buton.classList.toggle('active', favorideMi);
                    }
                } finally {
                    buton.disabled = false;
                }
            };
        });

    } catch (error) {
        console.error('Kart favorileri yüklenemedi:', error);
    }
}

async function favorileriEkranaBas() {
    const grid = document.getElementById('favoriteProductGrid');

    if (!grid) return;

    grid.innerHTML = '<p>Favoriler yükleniyor...</p>';

    try {
        const favoriler = await favorileriGetir();

        if (favoriler.length === 0) {
            grid.innerHTML = '<p>Henüz favori ürününüz bulunmuyor.</p>';
            return;
        }

        if (tumUrunlerListesi.length === 0) {
            return;
        }

        const favoriUrunler = favoriler
            .map(barkod =>
                tumUrunlerListesi.find(u => u.barkod === barkod)
            )
            .filter(urun => urun != null);

        grid.innerHTML = '';

        favoriUrunler.forEach(item => {
            const kart = document.createElement('div');

            kart.className = 'product-card';

            const gorsel = item.gorsel_link || 'resimyok.jpg';

            const normalFiyat = Number(item.fiyat);
            const indirimliFiyat = Number(item.indirimliFiyat);

            const indirimVar =
                Number(item.indirimdeMi) === 1 &&
                item.indirimliFiyat != null &&
                Number.isFinite(indirimliFiyat) &&
                indirimliFiyat > 0 &&
                Number.isFinite(normalFiyat) &&
                normalFiyat > indirimliFiyat;

            const fiyatFormatla = fiyat =>
                fiyat.toFixed(2).replace('.', ',') + ' TL';

            const sepeteEkleFiyati = indirimVar
                ? indirimliFiyat
                : normalFiyat;

            const stoktaVar = Number(item.stokMiktari) > 0;

            let fiyatHTML = '';

            if (indirimVar) {
                fiyatHTML = `
                    <div class="product-price-wrapper">
                        <span class="product-old-price">
                            ${fiyatFormatla(normalFiyat)}
                        </span>
                        <span class="product-discount-price">
                            ${fiyatFormatla(indirimliFiyat)}
                        </span>
                    </div>
                `;
            } else {
                fiyatHTML = `
                    <span class="product-price">
                        ${item.fiyat != null && Number.isFinite(normalFiyat)
                            ? fiyatFormatla(normalFiyat)
                            : 'Fiyat Yok'}
                    </span>
                `;
            }

            const yeniLabel = item.yeniMi === true
            ? '<span class="new-product-label">Yeni</span>'
            : '';

            const ebookLabel = item.kategori === 'E-Kitap'
            ? '<span class="ebook-label">e-Kitap</span>'
            : '';

            let statsHTML = '';

            if (
                (item.frekans && item.frekans > 0) ||
                (item.fav_count && item.fav_count > 0)
            ) {
                statsHTML += '<div class="product-stats">';

                if (item.frekans && item.frekans > 0) {
                    statsHTML += `
                        <span class="stat-badge sales-badge">
                            🔥 ${item.frekans} kişi aldı
                        </span>`;
                }

                if (item.fav_count && item.fav_count > 0) {
                    statsHTML += `
                        <span class="stat-badge fav-badge">
                            ❤ ${item.fav_count} favori
                        </span>`;
                }

                statsHTML += '</div>';
            } else {
                statsHTML = '<div class="product-stats-empty"></div>';
            }

            kart.innerHTML = `

                ${yeniLabel}

                <div class="card-image-wrapper" style="position: relative;">

                ${ebookLabel}

                    <button type="button"
                        class="card-favorite-btn active"
                        aria-label="Favorilerden çıkar">
                        ♥
                    </button>

                    <img class="product-image">
                </div>

                <div class="card-content">

                    ${statsHTML}

                    <h3 class="product-title"></h3>

                    <span class="product-author"></span>

                    <div class="product-meta">
                        <span class="product-publisher"></span>
                    </div>

                    <div class="card-bottom">
                        ${fiyatHTML}
                    </div>

                </div>
            `;

            kart.querySelector('.product-image').src = gorsel;

            kart.querySelector('.product-title').textContent =
                item.urun || '';

            kart.querySelector('.product-author').textContent =
                item.yazar || '';

            kart.querySelector('.product-publisher').textContent =
                item.yayinevi || '';

            const cardBottom = kart.querySelector('.card-bottom');

            if (stoktaVar && item.fiyat != null && Number.isFinite(sepeteEkleFiyati)) {

                const sepetButonu = document.createElement('button');

                sepetButonu.className = 'add-to-cart-btn';
                sepetButonu.type = 'button';

                sepetButonu.dataset.barkod = item.barkod;
                sepetButonu.dataset.urun = item.urun;
                sepetButonu.dataset.fiyat = sepeteEkleFiyati;
                sepetButonu.dataset.gorsel = gorsel;
                sepetButonu.dataset.kategori = item.kategori || '';

                sepetButonu.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke-width="2"
                        stroke="currentColor">
                        <path stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M2.25 3h1.386l3.864 11.25h11.218L21 6H4
                            M7.5 14.25a3 3 0 0 0-3 3h15.75
                            M6 20.25h.008m12.75 0h.008"/>
                    </svg>
                `;

                sepetButonu.onclick = (event) => {
                    event.stopPropagation();
                    sepeteEkle(sepetButonu);
                };

                cardBottom.appendChild(sepetButonu);

            } else if (!stoktaVar) {
                cardBottom.insertAdjacentHTML(
                    'beforeend',
                    '<div class="out-of-stock">Stokta Yok</div>'
                );
            }

            kart.onclick = () => {
                urunDetayinaGit(item.barkod);
            };

            const favoriButonu = kart.querySelector('.card-favorite-btn');

            favoriButonu.onclick = async (event) => {
                event.stopPropagation();

                favoriButonu.disabled = true;

                try {
                    const basarili = await favoriDegistir(item.barkod, true);

                    if (basarili) {
                        kart.remove();

                        if (grid.children.length === 0) {
                            grid.innerHTML =
                                '<p>Henüz favori ürününüz bulunmuyor.</p>';
                        }
                    }
                } finally {
                    favoriButonu.disabled = false;
                }
            };

            grid.appendChild(kart);
        });

        if (favoriUrunler.length === 0) {
            grid.innerHTML = '<p>Favori ürünleriniz artık mevcut değil.</p>';
        }

    } catch (error) {
        console.error('Favoriler yüklenemedi:', error);
        grid.innerHTML = '<p>Favoriler yüklenirken hata oluştu.</p>';
    }
}

/* SİPARİŞLERİM SAYFASI */

async function siparisOnerileriniGetir(satinAlinanUrunAdlari) {
    const urunler = Array.from(satinAlinanUrunAdlari);

    if (urunler.length === 0) return [];

    const response = await fetch('http://localhost:5005/api/urun_oneri', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            urunler: urunler,
            mode: 'urun_adi'
        })
    });

    if (!response.ok) {
        throw new Error(`Sipariş önerileri alınamadı (${response.status}).`);
    }

    return await response.json();
}

async function siparisleriEkranaBas(token) {

    const liste = document.getElementById('orderList');
    liste.textContent = 'Siparişleriniz yükleniyor…';
    
    const oneriBolumu = document.getElementById('orderRecommendations');
    const oneriAlani = document.getElementById('orderRecommendationTrack');

    oneriBolumu.style.display = 'none';
    oneriAlani.replaceChildren();

    try {
        const response = await fetch('http://localhost:5005/api/siparisler', {
            headers: {
                Authorization: `Bearer ${token}`
            },
            cache: 'no-store'
        });

        if (window.location.hash !== '#siparislerim' ||
            localStorage.getItem('kitapix_token') !== token) {
            return;
        }

        if (response.status === 401) {
            bildirimGoster('Siparişlerinizi görmek için tekrar giriş yapınız.');
            window.location.hash = 'giris';
            return;
        }

        if (!response.ok) {
            throw new Error(`Siparişler alınamadı (${response.status}).`);
        }

        const siparisler = await response.json();

        if (window.location.hash !== '#siparislerim' ||
            localStorage.getItem('kitapix_token') !== token) {
            return;
        }

        if (siparisler.length === 0) {
            liste.innerHTML = `
                <div class="orders-empty">
                    <span class="orders-empty-icon" aria-hidden="true">
                        <svg width="32" height="32" viewBox="0 0 24 24"
                            fill="none" stroke="currentColor" stroke-width="1.6"
                            stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 3 3 7.5v9L12 21l9-4.5v-9L12 3Z" />
                            <path d="m3 7.5 9 4.5 9-4.5M12 12v9M7.5 5.25l9 4.5" />
                        </svg>
                    </span>

                    <h3>Henüz siparişiniz bulunmuyor</h3>
                    <p>İlk siparişinizi tamamladığınızda ürünlerinizi burada görebilirsiniz.</p>
                    <a class="orders-empty-link" href="#anasayfa">Alışverişe Başla</a>
                </div>
            `;
            return;
        }

        const para = new Intl.NumberFormat('tr-TR', {
            style: 'currency',
            currency: 'TRY'
        });

        liste.replaceChildren();

        const satinAlinanUrunAdlari = new Set();

for (const siparis of siparisler) {
    const kart = document.createElement('article');
    kart.className = 'order-card';

    kart.innerHTML = `
        <header class="order-card-header">
            <h3></h3>
            <span class="order-date"></span>
        </header>
        <ul class="order-items"></ul>
        <footer class="order-card-footer">
            <span>Sipariş toplamı</span>
            <strong></strong>
        </footer>
    `;

    kart.querySelector('h3').textContent = `Sipariş No: ${siparis.siparisId}`;

    kart.querySelector('.order-date').textContent =
        new Date(siparis.siparisTarihi).toLocaleString('tr-TR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

    const urunListesi = kart.querySelector('.order-items');

    for (const urun of siparis.urunler) {
        satinAlinanUrunAdlari.add(urun.urunAdi);

        const satir = document.createElement('li');
        satir.className = 'order-item';

        satir.innerHTML = `
            <img class="order-item-image" alt="">
            <div class="order-item-info">
                <a class="order-item-name"></a>
                <span class="order-item-detail"></span>
            </div>
            <strong class="order-item-total"></strong>
        `;

        const urunResmi = satir.querySelector('.order-item-image');

        urunResmi.onerror = () => {
            urunResmi.onerror = null;
            urunResmi.src = 'resimyok.jpg';
        };

        urunResmi.src = urun.gorselLink || 'resimyok.jpg';

        const urunBaglantisi = satir.querySelector('.order-item-name');
        urunBaglantisi.textContent = urun.urunAdi;
        urunBaglantisi.href = `#urun-${encodeURIComponent(urun.barkod)}`;

        satir.querySelector('.order-item-detail').textContent =
            `${urun.miktar} adet × ${para.format(urun.birimFiyat)}`;

        satir.querySelector('.order-item-total').textContent =
            para.format(urun.miktar * urun.birimFiyat);

        urunListesi.appendChild(satir);
    }

    kart.querySelector('.order-card-footer strong').textContent =
        para.format(siparis.toplamTutar);

    liste.appendChild(kart);
}

        try {
            const oneriler = await siparisOnerileriniGetir(satinAlinanUrunAdlari);

            if (window.location.hash !== '#siparislerim' ||
                localStorage.getItem('kitapix_token') !== token ||
                oneriler.length === 0) {
                return;
            }

            oneriKartlariniCiz(oneriAlani, oneriler);
            oneriBolumu.style.display = 'block';

            oneriAlani.style.overflowX = 'auto';
            oneriAlani.scrollLeft = 0;

            const geriButonu = document.getElementById('prevOrderRecBtn');
            const ileriButonu = document.getElementById('nextOrderRecBtn');

            geriButonu.onclick = () => oneriSeridiniKaydir(oneriAlani, -1);
            ileriButonu.onclick = () => oneriSeridiniKaydir(oneriAlani, 1);

        } catch (oneriHatasi) {
            console.error('Sipariş önerileri yüklenemedi:', oneriHatasi);
        }

    } catch (hata) {
        console.error('Sipariş listesi hatası:', hata);

        if (window.location.hash === '#siparislerim' &&
            localStorage.getItem('kitapix_token') === token) {
            liste.textContent = 'Siparişleriniz yüklenemedi. Lütfen tekrar deneyin.';
        }
    }
}

/* SİPARİŞ OLUŞTURMA */

async function siparisiTamamla(buton) {
    if (buton.disabled) return;

    const token = localStorage.getItem('kitapix_token');

    if (!token) {
        bildirimGoster('Sipariş oluşturmak için giriş yapınız.');
        return;
    }

    const sepetListesi = document.getElementById('cartItemList');
    const ozetAlani = document.getElementById('cartSummarySection');
    const oneriAlani = document.querySelector('#cartView .apriori-recommendations');
    const eskiButonYazisi = buton.textContent;

    buton.disabled = true;
    buton.textContent = 'Sipariş oluşturuluyor…';
    sepetListesi.inert = true;

    try {
        const response = await fetch('http://localhost:5005/api/siparisler', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            const hata = await response.json().catch(() => null);
            const mesaj = response.status === 401
                ? 'Sipariş oluşturmak için tekrar giriş yapınız.'
                : hata?.mesaj || 'Sipariş oluşturulamadı.';

            bildirimGoster(mesaj);
            return;
        }

        const sonuc = await response.json();

        localStorage.removeItem('kitapSepeti');
        sepetSayaciniGuncelle();

        if (window.location.hash !== '#sepet') return;

        ozetAlani.style.display = 'none';
        if (oneriAlani) oneriAlani.style.display = 'none';

        sepetListesi.innerHTML = `
            <div class="order-success" role="status">
                <span class="order-success-icon" aria-hidden="true">✓</span>
                <h2>Siparişiniz oluşturuldu</h2>
                <p>Sipariş numaranız: <strong></strong></p>
            </div>
        `;

        const mesajAlani = sepetListesi.querySelector('.order-success');
        mesajAlani.querySelector('strong').textContent = sonuc.siparisId;

        setTimeout(() => {
            if (window.location.hash === '#sepet' && mesajAlani.isConnected) {
                sepetiEkranaBas();
            }
        }, 4000);

    } catch (error) {
        console.error('Sipariş sonucu alınamadı:', error);
        bildirimGoster('Sunucudan sipariş sonucu alınamadı.');
    } finally {
        buton.disabled = false;
        buton.textContent = eskiButonYazisi;
        sepetListesi.inert = false;
    }
}

/* SAYFA YÖNLENDİRME */

async function yonlendirici() {
    const hash = window.location.hash.replace('#', '') || 'anasayfa';

    const listeyeGeriDonuldu = oncekiListeHash === hash;

    if (!hash.startsWith('urun-')) {
        oncekiListeHash = null;
    }

    const siparisSayfasi = document.getElementById('ordersView');
    siparisSayfasi.style.display = 'none';

    const favoriSayfasi = document.getElementById('favoritesView');

    if (favoriSayfasi) {
        favoriSayfasi.style.display = 'none';
    }

    const productDetailSayfasi = document.getElementById('productDetailView');

    if (productDetailSayfasi) {
        productDetailSayfasi.style.display = 'none';
    }

    if (!hash.startsWith('arama-')) {
        if (aramaKutusu) aramaKutusu.value = '';
        if (aramaListesi) aramaListesi.style.display = 'none';
    }

    const girisSayfasi = document.getElementById('loginView');
    const kayitSayfasi = document.getElementById('registerView');

    if (hash === 'sepet') {
        anaSayfa.style.display = 'none';
        kategoriSayfası.style.display = 'none';
        if(aramaSayfasi) aramaSayfasi.style.display = 'none';
        if(girisSayfasi) girisSayfasi.style.display = 'none';
        if(kayitSayfasi) kayitSayfasi.style.display = 'none';
        if(document.getElementById('forgotPasswordView')) document.getElementById('forgotPasswordView').style.display = 'none';
        
        sepetSayfası.style.display = 'block';
        sepetiEkranaBas();
    } 
    else if (hash.startsWith('kategori-')) {
        const cat = decodeURIComponent(hash.split('kategori-')[1]);
        anaSayfa.style.display = 'none';
        sepetSayfası.style.display = 'none';
        if(aramaSayfasi) aramaSayfasi.style.display = 'none';
        if(girisSayfasi) girisSayfasi.style.display = 'none';
        if(kayitSayfasi) kayitSayfasi.style.display = 'none';
        if(document.getElementById('forgotPasswordView')) document.getElementById('forgotPasswordView').style.display = 'none';
        
        kategoriSayfası.style.display = 'block';

        if (listeyeGeriDonuldu) {
            sayfayiGoster();

            window.scrollTo({
                top: oncekiListeScroll,
                behavior: 'instant'
            });

            return;
        }
        
        document.getElementById('categoryTitle').innerText = cat;
        const grid = document.getElementById('categoryProductGrid');
        grid.innerHTML = '<p>Yükleniyor...</p>';

        document.getElementById('brandFilterList').innerHTML = '';
        document.getElementById('authorFilterList').innerHTML = '';
        const categoryActiveFilters = document.getElementById('categoryActiveFilters');
        if(categoryActiveFilters) categoryActiveFilters.style.display = 'none';

        filtreHafizasiniTemizle();

        const kategoriSiralama = document.getElementById('sortSelect');

        if (kategoriSiralama) {
            kategoriSiralama.value = 'onerilen';
        }

        try {
            const res = await fetch('http://localhost:5005/api/kategori_urunleri', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ kategori: cat })
            });
            kategoriUrunListesi = await res.json();
            aktifSayfa = 1;
            filtreleriGuncelle();
            urunleriIsle();

        } catch (e) { 
            grid.innerHTML = 'Hata oluştu.'; 
        }
    } 
    else if (hash.startsWith('arama-')) {
        const terim = decodeURIComponent(hash.split('arama-')[1]);
        
        anaSayfa.style.display = 'none';
        sepetSayfası.style.display = 'none';
        kategoriSayfası.style.display = 'none';
        if(girisSayfasi) girisSayfasi.style.display = 'none';
        if(kayitSayfasi) kayitSayfasi.style.display = 'none';
        if(document.getElementById('forgotPasswordView')) document.getElementById('forgotPasswordView').style.display = 'none';
        
        if(aramaSayfasi) aramaSayfasi.style.display = 'block';

        if (listeyeGeriDonuldu) {
            aramaKutusu.value = terim;

            sayfayiGoster();

            window.scrollTo({
                top: oncekiListeScroll,
                behavior: 'instant'
            });

            return;
        }
        
        document.getElementById('searchTitle').innerText = `"${terim}" için arama sonuçları`;
        
        const grid = document.getElementById('searchProductGrid');
        grid.innerHTML = '<p>Sonuçlar aranıyor...</p>';

        document.getElementById('searchBrandFilterList').innerHTML = '';
        document.getElementById('searchAuthorFilterList').innerHTML = '';
        const searchActiveFilters = document.getElementById('searchActiveFilters');
        if(searchActiveFilters) searchActiveFilters.style.display = 'none';

        filtreHafizasiniTemizle();

        const aramaSiralama = document.getElementById('searchSortSelect');

        if (aramaSiralama) {
            aramaSiralama.value = 'onerilen';
        }

        try {
            const res = await fetch('http://localhost:5005/api/arama', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ terim: terim })
            });
            const sonuclar = await res.json();
            
            const grid = document.getElementById('searchProductGrid');
            const sidebar = document.getElementById('searchFilterSidebar');
            const topHeader = document.querySelector('#searchView .content-top-header');
            const emptyState = document.getElementById('searchEmptyState');
            
            if (sonuclar.length === 0) {
                if (grid) grid.style.display = 'none';
                if (sidebar) sidebar.style.display = 'none';
                if (topHeader) topHeader.style.display = 'none';
                if (emptyState) emptyState.style.display = 'flex';
                return;
            }

            if (grid) grid.style.display = ''; 
            if (sidebar) sidebar.style.display = ''; 
            if (topHeader) topHeader.style.display = ''; 
            if (emptyState) emptyState.style.display = 'none';

            kategoriUrunListesi = sonuclar;
            aktifSayfa = 1;
            
            filtreleriGuncelle();
            urunleriIsle();
            
        } catch (e) { 
            const grid = document.getElementById('searchProductGrid');
            if (grid) grid.innerHTML = 'Sunucuyla bağlantı kurulamadı.'; 
        }
    }

    else if (hash.startsWith('urun-')) {

        const barkod = decodeURIComponent(hash.split('urun-')[1]);

        anaSayfa.style.display = 'none';
        sepetSayfası.style.display = 'none';
        kategoriSayfası.style.display = 'none';

        if (aramaSayfasi) aramaSayfasi.style.display = 'none';
        if (girisSayfasi) girisSayfasi.style.display = 'none';
        if (kayitSayfasi) kayitSayfasi.style.display = 'none';

        const sifremiUnuttumSayfasi = document.getElementById('forgotPasswordView');

        if (sifremiUnuttumSayfasi) {
            sifremiUnuttumSayfasi.style.display = 'none';
        }

        if (productDetailSayfasi) {
            productDetailSayfasi.style.display = 'block';

            document.getElementById('productDetailContent').innerHTML =
                'Ürün detayları yükleniyor...';
        }

        urunDetayiniGetir(barkod);
    }

    else if (hash === 'siparislerim') {
        const token = localStorage.getItem('kitapix_token');

        if (!token) {
            window.location.hash = 'giris';
            return;
        }

        anaSayfa.style.display = 'none';
        sepetSayfası.style.display = 'none';
        kategoriSayfası.style.display = 'none';

        if (aramaSayfasi) aramaSayfasi.style.display = 'none';
        if (girisSayfasi) girisSayfasi.style.display = 'none';
        if (kayitSayfasi) kayitSayfasi.style.display = 'none';

        const sifremiUnuttumSayfasi = document.getElementById('forgotPasswordView');
        if (sifremiUnuttumSayfasi) sifremiUnuttumSayfasi.style.display = 'none';

        siparisSayfasi.style.display = 'block';
        await siparisleriEkranaBas(token);
    }

    else if (hash === 'favorilerim') {
        anaSayfa.style.display = 'none';
        sepetSayfası.style.display = 'none';
        kategoriSayfası.style.display = 'none';

        if (aramaSayfasi) aramaSayfasi.style.display = 'none';
        if (girisSayfasi) girisSayfasi.style.display = 'none';
        if (kayitSayfasi) kayitSayfasi.style.display = 'none';

        const sifremiUnuttumSayfasi =
            document.getElementById('forgotPasswordView');

        if (sifremiUnuttumSayfasi) {
            sifremiUnuttumSayfasi.style.display = 'none';
        }

        if (!localStorage.getItem('kitapix_token')) {
            window.location.hash = 'giris';
            return;
        }

        favoriSayfasi.style.display = 'block';

        favorileriEkranaBas();
    }

    else if (hash === 'giris') {
        anaSayfa.style.display = 'none';
        sepetSayfası.style.display = 'none';
        kategoriSayfası.style.display = 'none';
        if(aramaSayfasi) aramaSayfasi.style.display = 'none';
        if(kayitSayfasi) kayitSayfasi.style.display = 'none';
        if(document.getElementById('forgotPasswordView')) document.getElementById('forgotPasswordView').style.display = 'none';
        
        if(girisSayfasi) girisSayfasi.style.display = 'flex';
    }

    else if (hash === 'kayit') {
        anaSayfa.style.display = 'none';
        sepetSayfası.style.display = 'none';
        kategoriSayfası.style.display = 'none';
        if(aramaSayfasi) aramaSayfasi.style.display = 'none';
        if(girisSayfasi) girisSayfasi.style.display = 'none';
        
        if(kayitSayfasi) kayitSayfasi.style.display = 'flex';
    }

    else if (hash === 'sifremi-unuttum') {
        anaSayfa.style.display = 'none';
        sepetSayfası.style.display = 'none';
        kategoriSayfası.style.display = 'none';
        if(aramaSayfasi) aramaSayfasi.style.display = 'none';
        if(girisSayfasi) girisSayfasi.style.display = 'none';
        if(kayitSayfasi) kayitSayfasi.style.display = 'none';
        
        const sifremiUnuttumSayfasi = document.getElementById('forgotPasswordView');
        if(sifremiUnuttumSayfasi) sifremiUnuttumSayfasi.style.display = 'flex';
    }

    else {
        sepetSayfası.style.display = 'none';
        kategoriSayfası.style.display = 'none';
        if(aramaSayfasi) aramaSayfasi.style.display = 'none';
        if(girisSayfasi) girisSayfasi.style.display = 'none';
        if(kayitSayfasi) kayitSayfasi.style.display = 'none';
        
        anaSayfa.style.display = 'block';

        kartFavorileriniHazirla(anaSayfa);
    }
}

/* ARAMA İŞLEMLERİ */

aramaKutusu.addEventListener('input', async () => {
    const terim = aramaKutusu.value.trim().toLocaleLowerCase('tr-TR');

    if (terim.length < 3) {
        aramaListesi.style.display = 'none';
        return;
    }

    try {
        const res = await fetch('http://localhost:5005/api/arama', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ terim: terim })
        });
        
        const sonuclar = await res.json();
        
        aramaListesi.innerHTML = '';

        const gosterilecekSonuclar = sonuclar.slice(0, 15);

        gosterilecekSonuclar.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div style="font-size:14px; font-weight:600;">
                    ${item.urun}
                </div>

                <div style="font-size:12px; color:#666;">
                    ${item.yazar || ''} | ${item.yayinevi || ''}
                    ${item.kategori === 'Kitap' && item.kapakTuru
                        ? ` | ${item.kapakTuru}`
                        : ''}
                </div>
            `;
            
            li.onclick = () => {
                aramaKutusu.value = item.urun;
                aramaListesi.style.display = 'none';
                aramaBtn.click();
            };
            aramaListesi.appendChild(li);
        });

        aramaListesi.style.display = gosterilecekSonuclar.length > 0 ? 'block' : 'none';

    } catch (e) {
        console.error("Canlı arama sırasında hata:", e);
    }
});

aramaBtn.addEventListener('click', function () {
    const terim = aramaKutusu.value.trim().toLocaleLowerCase('tr-TR');
    
    if (!terim || terim.length < 3) return;

    aramaListesi.style.display = 'none';
    
    window.location.hash = 'arama-' + encodeURIComponent(terim);
});

aramaKutusu.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        aramaBtn.click();
    }
});

document.addEventListener('click', function(event) {
    const isClickInsideInput = aramaKutusu.contains(event.target);
    const isClickInsideList = aramaListesi.contains(event.target);

    if (!isClickInsideInput && !isClickInsideList) {
        aramaListesi.style.display = 'none';
    }
});

/* ÜRÜN LİSTELEME, FİLTRELEME VE SIRALAMA */

function sayfayiGoster() {
    
    const hash = window.location.hash.replace('#', '');
    const isSearch = hash.startsWith('arama-');
    
    const gridId = isSearch ? 'searchProductGrid' : 'categoryProductGrid';
    const grid = document.getElementById(gridId);
    
    if (!grid) return;
    grid.innerHTML = '';
    
    if (gosterilecekListe.length === 0) {
        grid.innerHTML = '<div style="width:100%; padding: 60px 20px; text-align:center; color: var(--text-muted); font-size: 15px;">Seçtiğiniz filtrelere uygun ürün bulunamadı. Lütfen filtreleri değiştirerek tekrar deneyin.</div>';
        return;
    }

    const toplamSayfa = Math.ceil(gosterilecekListe.length / urunBasina);
    const baslangic = (aktifSayfa - 1) * urunBasina;
    const sayfaUrunleri = gosterilecekListe.slice(baslangic, baslangic + urunBasina);


    sayfaUrunleri.forEach(item => {
        const gorsel = item.gorsel_link || "resimyok.jpg";

        const ebookLabel = item.kategori === 'E-Kitap'
            ? '<span class="ebook-label">e-Kitap</span>'
            : '';

        const yeniLabel = item.yeniMi === true
            ? '<span class="new-product-label">Yeni</span>'
            : '';

        const normalFiyat = Number(item.fiyat);
        const indirimliFiyat = Number(item.indirimliFiyat);

        const indirimVar =
            Number(item.indirimdeMi) === 1 &&
            item.indirimliFiyat != null &&
            item.indirimliFiyat !== '' &&
            Number.isFinite(indirimliFiyat) &&
            indirimliFiyat > 0 &&
            Number.isFinite(normalFiyat) &&
            normalFiyat > indirimliFiyat;

        const fiyatFormatla = fiyat =>
            fiyat.toFixed(2).replace('.', ',') + ' TL';

        let fiyatHTML = '';

        if (indirimVar) {
            fiyatHTML = `
                <div class="product-price-wrapper">
                    <span class="product-old-price">
                        ${fiyatFormatla(normalFiyat)}
                    </span>
                    <span class="product-discount-price">
                        ${fiyatFormatla(indirimliFiyat)}
                    </span>
                </div>`;
        } else {
            fiyatHTML = `
                <span class="product-price">
                    ${Number.isFinite(normalFiyat) && item.fiyat != null
                        ? fiyatFormatla(normalFiyat)
                        : 'Fiyat Yok'}
                </span>`;
        }

        const sepeteEkleFiyati = indirimVar
            ? indirimliFiyat
            : (Number.isFinite(normalFiyat) ? normalFiyat : 0);

        let statsHTML = '';

        if (
            (item.frekans && item.frekans > 0) ||
            (item.fav_count && item.fav_count > 0)
        ) {
            statsHTML += '<div class="product-stats">';

            if (item.frekans && item.frekans > 0) {
                statsHTML += `
                    <span class="stat-badge sales-badge">
                        🔥 ${item.frekans} kişi aldı
                    </span>`;
            }

            if (item.fav_count && item.fav_count > 0) {
                statsHTML += `
                    <span class="stat-badge fav-badge">
                        ❤ ${item.fav_count} favori
                    </span>`;
            }

            statsHTML += '</div>';
        } else {
            statsHTML = '<div class="product-stats-empty"></div>';
        }

        const kategoriEtiketi =
            isSearch && item.kategori
                ? `<span class="product-category">${item.kategori}</span>`
                : '';

        const kapakEtiketi =
            item.kategori === 'Kitap' && item.kapakTuru
                ? `<span class="product-category product-cover-type">${item.kapakTuru}</span>`
                : '';

        const stokMiktari = Number(item.stokMiktari);

        const stoktaVar =
            Number.isFinite(stokMiktari) && stokMiktari > 0;

        let stokHTML = '';

        if (stoktaVar) {
            stokHTML = `
                <div class="card-bottom">
                    ${fiyatHTML}

                    <button
                        class="add-to-cart-btn"
                        onclick="sepeteEkle(this)"
                        data-barkod="${item.barkod}"
                        data-urun="${item.urun}"
                        data-fiyat="${sepeteEkleFiyati}"
                        data-gorsel="${gorsel}"
                        data-kategori="${item.kategori}">
                        <svg xmlns="http://www.w3.org/2000/svg"
                            fill="none" viewBox="0 0 24 24"
                            stroke-width="2" stroke="currentColor"
                            class="size-6">
                            <path stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                        </svg>
                    </button>
                </div>`;
        } else {
            stokHTML = `
                <div class="card-bottom">
                    <div class="out-of-stock">
                        Stokta Yok
                    </div>
                </div>`;
        }

        grid.insertAdjacentHTML('beforeend', `
            <div class="product-card">
                ${yeniLabel}
                <div class="card-image-wrapper" style="position: relative;">
                    ${ebookLabel}

                    <button type="button"
                        class="card-favorite-btn"
                        aria-label="Favorilere ekle"
                        disabled>
                        ♡
                    </button>
                    <img
                        src="${gorsel}"
                        class="product-image"
                        style="cursor: pointer;"
                        onclick="urunDetayinaGit('${item.barkod}')">
                </div>

                <div class="card-content">
                    ${statsHTML}

                    <h3
                        class="product-title"
                        style="cursor: pointer;"
                        onclick="urunDetayinaGit('${item.barkod}')">
                        ${item.urun}
                    </h3>
                    <span class="product-author">${item.yazar || ''}</span>

                    <div class="product-meta">
                        <span class="product-publisher">
                            ${item.yayinevi || ''}
                        </span>
                        ${kategoriEtiketi}

                        ${kapakEtiketi}
                    </div>
                    ${stokHTML}
                </div>
            </div>
        `);

        const favoriButonu = grid.lastElementChild
            .querySelector('.card-favorite-btn');

        favoriButonu.dataset.barkod = item.barkod;

    });

    kartFavorileriniHazirla(grid);


    if (toplamSayfa > 1) {
        let paginationHTML = '<div class="pagination">';

        paginationHTML += `
        <button onclick="sayfaDegistir('geri')" ${aktifSayfa === 1 ? 'disabled' : ''}>
        ◀
        </button>
        `;

        for (let i = 1; i <= toplamSayfa; i++) {
            if (i === 1 || i === toplamSayfa || (i >= aktifSayfa - 1 && i <= aktifSayfa + 1)) {
                paginationHTML += `
                <button onclick="sayfaDegistir(${i})" class="${i === aktifSayfa ? 'active' : ''}">
                ${i}
                </button>`;
            }
            else if (i === aktifSayfa - 2 || i === aktifSayfa + 2) {
                paginationHTML += `<span>...</span>`;
            }
        }

        paginationHTML += `
        <button onclick="sayfaDegistir('ileri')" ${aktifSayfa === toplamSayfa ? 'disabled' : ''}>
        ▶
        </button>
        `;

        paginationHTML += '</div>';
        grid.insertAdjacentHTML('beforeend', paginationHTML);
    }
    else {
        grid.insertAdjacentHTML('beforeend', '<div style="width: 100%; height: 80px;"></div>');
    }
}

function urunleriIsle() {
    const hash = window.location.hash.replace('#', '');
    const isSearch = hash.startsWith('arama-');
    
    let islenmisListe = [...kategoriUrunListesi];

    if (filterState.yayinevi.length > 0) {
        islenmisListe = islenmisListe.filter(u => filterState.yayinevi.includes(u.yayinevi));
    }

    if (filterState.yazar.length > 0) {
        islenmisListe = islenmisListe.filter(u => filterState.yazar.includes(u.yazar));
    }

    const minInput = document.getElementById(isSearch ? 'searchMinPrice' : 'minPrice').value;
    const maxInput = document.getElementById(isSearch ? 'searchMaxPrice' : 'maxPrice').value;

    filterState.minPrice = minInput !== "" ? parseFloat(minInput) : 0;
    filterState.maxPrice = maxInput !== "" ? parseFloat(maxInput) : Infinity;

    if (filterState.minPrice > filterState.maxPrice && filterState.maxPrice !== Infinity) {
        [filterState.minPrice, filterState.maxPrice] = [filterState.maxPrice, filterState.minPrice];
        
        document.getElementById(isSearch ? 'searchMinPrice' : 'minPrice').value = filterState.minPrice;
        document.getElementById(isSearch ? 'searchMaxPrice' : 'maxPrice').value = filterState.maxPrice;
    }

    islenmisListe = islenmisListe.filter(u => {
        const urunFiyati = parseFloat(u.fiyat) || 0;
        return urunFiyati >= filterState.minPrice && urunFiyati <= filterState.maxPrice;
    });

    const sortElement = isSearch ? document.getElementById('searchSortSelect') : document.getElementById('sortSelect');
    const siralamaTipi = sortElement ? sortElement.value : 'onerilen';
    
    if (siralamaTipi === 'begenilen') {
        islenmisListe.sort((a, b) => (b.fav_count || 0) - (a.fav_count || 0));
    }
    else if (siralamaTipi === 'fiyat-artan') {
        islenmisListe.sort((a, b) => (a.fiyat || 0) - (b.fiyat || 0));
    }
    else if (siralamaTipi === 'fiyat-azalan') {
        islenmisListe.sort((a, b) => (b.fiyat || 0) - (a.fiyat || 0));
    }

    gosterilecekListe = islenmisListe;
    
    const sayacAlan = document.getElementById(isSearch ? 'searchProductCount' : 'categoryProductCount');
    if (sayacAlan) {
        sayacAlan.innerText = `${gosterilecekListe.length} ürün listelenmektedir.`;
    }

    aktifSayfa = 1;
    sayfayiGoster();
    filtreleriGuncelle();
    aktifFiltreleriCiz();
}

function filtreleriGuncelle() {
    
    const seciliYayinevleri = filterState.yayinevi;
    const seciliYazarlar = filterState.yazar;
    const minFiyat = filterState.minPrice;
    const maxFiyat = filterState.maxPrice;

    const yayineviSayilari = {};
    const yazarSayilari = {};
    
    kategoriUrunListesi.forEach(u => {
        const urunFiyati = parseFloat(u.fiyat) || 0;
        const fiyataUygun = urunFiyati >= minFiyat && urunFiyati <= maxFiyat;
        
        const yazaraUygun = seciliYazarlar.length === 0 || seciliYazarlar.includes(u.yazar);
        if (fiyataUygun && yazaraUygun) {
            if(u.yayinevi) yayineviSayilari[u.yayinevi] = (yayineviSayilari[u.yayinevi] || 0) + 1;
        }

        const yayinevineUygun = seciliYayinevleri.length === 0 || seciliYayinevleri.includes(u.yayinevi);
        if (fiyataUygun && yayinevineUygun) {
            if(u.yazar) yazarSayilari[u.yazar] = (yazarSayilari[u.yazar] || 0) + 1;
        }
    });

    seciliYayinevleri.forEach(y => { if (yayineviSayilari[y] === undefined) yayineviSayilari[y] = 0; });
    seciliYazarlar.forEach(y => { if (yazarSayilari[y] === undefined) yazarSayilari[y] = 0; });

    const hash = window.location.hash.replace('#', '');
    const isSearch = hash.startsWith('arama-');

    if (isSearch) {
        updateFilterDOM('searchBrandFilterList', yayineviSayilari, 'yayinevi', seciliYayinevleri);
        updateFilterDOM('searchAuthorFilterList', yazarSayilari, 'yazar', seciliYazarlar);
    } else {
        updateFilterDOM('brandFilterList', yayineviSayilari, 'yayinevi', seciliYayinevleri);
        updateFilterDOM('authorFilterList', yazarSayilari, 'yazar', seciliYazarlar);
    }
}

function updateFilterDOM(containerId, sayilar, type, secililer) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const filterGroup = container.closest('.filter-group');
    
    let entries = Object.entries(sayilar);

    if (entries.length === 0) {
        if (filterGroup) filterGroup.style.display = 'none';
        container.innerHTML = '';
        return;
    }

    if (filterGroup) filterGroup.style.display = '';

    entries = entries.sort((a, b) => {
        const aSeciliMi = secililer.includes(a[0]);
        const bSeciliMi = secililer.includes(b[0]);

        if (aSeciliMi && !bSeciliMi) return -1;
        
        if (!aSeciliMi && bSeciliMi) return 1;

        return b[1] - a[1];
    });

    container.innerHTML = entries.map(([isim, adet], index) => `
        <label class="filter-checkbox-item" style="${index >= 15 ? 'display:none;' : ''}" data-name="${isim.toLowerCase()}">
            <span class="checkbox-label">
                <input type="checkbox" value="${isim}" class="filter-check" data-type="${type}" ${secililer.includes(isim) ? 'checked' : ''}> 
                ${isim} <span class="item-count">(${adet})</span>
            </span>
        </label>
    `).join('');
}

function toggleFilter(tip, deger) {
    const seciliOlanlar = filterState[tip];
    const index = seciliOlanlar.indexOf(deger);

    if (index > -1) {
        seciliOlanlar.splice(index, 1);
    } else {
        seciliOlanlar.push(deger);
    }

    const isSearch = window.location.hash.startsWith('#arama-');
    
    if (tip === 'yayinevi') {
        const inputId = isSearch ? 'searchBrandSearchInput' : 'brandSearchInput';
        const inputEl = document.getElementById(inputId);
        if (inputEl) inputEl.value = '';
    } 
    else if (tip === 'yazar') {

        const inputId = isSearch ? 'searchAuthorSearchInput' : 'authorSearchInput';
        const inputEl = document.getElementById(inputId);
        if (inputEl) inputEl.value = '';
    }

    aktifSayfa = 1;
    urunleriIsle(); 
}

function filtreHafizasiniTemizle() {

    filterState.yayinevi = [];
    filterState.yazar = [];
    filterState.minPrice = 0;
    filterState.maxPrice = Infinity;

    const inputIds = ['minPrice', 'maxPrice', 'searchMinPrice', 'searchMaxPrice'];
    inputIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
}

window.fiyatFiltresiniTemizle = function() {
    filterState.minPrice = 0;
    filterState.maxPrice = Infinity;
    
    const isSearch = window.location.hash.startsWith('#arama-');
    document.getElementById(isSearch ? 'searchMinPrice' : 'minPrice').value = '';
    document.getElementById(isSearch ? 'searchMaxPrice' : 'maxPrice').value = '';
    
    aktifSayfa = 1;
    urunleriIsle();
};

window.tumFiltreleriKaldir = function() {
    filtreHafizasiniTemizle();
    aktifSayfa = 1;
    urunleriIsle();
};

function aktifFiltreleriCiz() {
    const hash = window.location.hash.replace('#', '');
    const isSearch = hash.startsWith('arama-');
    
    const containerId = isSearch ? 'searchActiveFilters' : 'categoryActiveFilters';
    const container = document.getElementById(containerId);
    
    if (!container) return;

    let html = '';
    let filtreVarMi = false;

    filterState.yayinevi.forEach(y => {
        filtreVarMi = true;
        html += `
            <div class="filter-pill">
                <div class="filter-pill-label">
                    <span class="filter-pill-type">Yayınevi</span>
                    <span class="filter-pill-value">${y}</span>
                </div>
                <span class="filter-pill-close" onclick="toggleFilter('yayinevi', '${y.replace(/'/g, "\\'")}')">×</span>
            </div>
        `;
    });

    filterState.yazar.forEach(y => {
        filtreVarMi = true;
        html += `
            <div class="filter-pill">
                <div class="filter-pill-label">
                    <span class="filter-pill-type">Yazar</span>
                    <span class="filter-pill-value">${y}</span>
                </div>
                <span class="filter-pill-close" onclick="toggleFilter('yazar', '${y.replace(/'/g, "\\'")}')">×</span>
            </div>
        `;
    });

    if (filterState.minPrice > 0 || filterState.maxPrice < Infinity) {
        filtreVarMi = true;
        const minStr = filterState.minPrice > 0 ? filterState.minPrice + ' TL' : '0 TL';
        const maxStr = filterState.maxPrice < Infinity ? filterState.maxPrice + ' TL' : 'Üzeri';
        
        html += `
            <div class="filter-pill">
                <div class="filter-pill-label">
                    <span class="filter-pill-type">Fiyat</span>
                    <span class="filter-pill-value">${minStr} - ${maxStr}</span>
                </div>
                <span class="filter-pill-close" onclick="fiyatFiltresiniTemizle()">×</span>
            </div>
        `;
    }

    if (filtreVarMi) {
        html += `<button class="clear-all-btn" onclick="tumFiltreleriKaldir()">Tümünü Kaldır <span>×</span></button>`;
        container.innerHTML = html;
        container.style.display = 'flex';
    } else {
        container.innerHTML = '';
        container.style.display = 'none';
    }
}

window.toggleMobileFilter = function() {
    
    const isSearch = window.location.hash.startsWith('#arama-');
    const sidebarId = isSearch ? 'searchFilterSidebar' : 'categoryFilterSidebar';
    const sidebar = document.getElementById(sidebarId);
    
    if (!sidebar) return;

    sidebar.classList.toggle('open');
    
    let overlay = document.getElementById('mobileFilterOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'mobileFilterOverlay';
        overlay.className = 'sidebar-overlay';

        overlay.onclick = toggleMobileFilter; 
        document.body.appendChild(overlay);
    }
    
    if (sidebar.classList.contains('open')) {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden'; 
    } else {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }
}

document.addEventListener('change', (e) => {

    if(e.target.classList.contains('filter-check')) {
        
        const filtreTipi = e.target.getAttribute('data-type');
        const secilenDeger = e.target.value;
        
        toggleFilter(filtreTipi, secilenDeger);
    }
});

document.getElementById('priceFilterBtn').addEventListener('click', () => urunleriIsle());

document.getElementById('brandSearchInput').addEventListener('input', (e) => {
    const terim = e.target.value.toLowerCase();
    document.querySelectorAll('#brandFilterList .filter-checkbox-item').forEach(item => {
        item.style.display = item.getAttribute('data-name').includes(terim) ? 'flex' : 'none';
    });
});

document.getElementById('authorSearchInput').addEventListener('input', (e) => {
    const terim = e.target.value.toLowerCase();
    document.querySelectorAll('#authorFilterList .filter-checkbox-item').forEach(item => {
        item.style.display = item.getAttribute('data-name').includes(terim) ? 'flex' : 'none';
    });
});

if (sortSelect) {
    sortSelect.addEventListener('change', () => {
        aktifSayfa = 1;
        urunleriIsle();
    });
}

if (searchSortSelect) {
    searchSortSelect.addEventListener('change', () => {
        aktifSayfa = 1;
        urunleriIsle();
    });
}

if (searchBrandSearchInput) {
    searchBrandSearchInput.addEventListener('input', (e) => {
        const terim = e.target.value.toLowerCase();

        document.querySelectorAll('#searchBrandFilterList .filter-checkbox-item')
            .forEach(item => {
                item.style.display =
                    item.getAttribute('data-name').includes(terim)
                        ? 'flex'
                        : 'none';
            });
    });
}

if (searchAuthorSearchInput) {
    searchAuthorSearchInput.addEventListener('input', (e) => {
        const terim = e.target.value.toLowerCase();

        document.querySelectorAll('#searchAuthorFilterList .filter-checkbox-item')
            .forEach(item => {
                item.style.display =
                    item.getAttribute('data-name').includes(terim)
                        ? 'flex'
                        : 'none';
            });
    });
}

if (searchPriceBtn) {
    searchPriceBtn.addEventListener('click', () => {
        urunleriIsle();
    });
}

/* SAYFALAMA */

window.sayfaDegistir = function(yon) {
    const toplam = Math.ceil(gosterilecekListe.length / urunBasina);

    if (yon === 'ileri') {
        if (aktifSayfa < toplam) {
            aktifSayfa++;
        }
    }
    else if (yon === 'geri') {
        if (aktifSayfa > 1) {
            aktifSayfa--;
        }
    }
    else {
        aktifSayfa = yon;
    }

    sayfayiGoster();

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
};

/* SEPET İŞLEMLERİ */

function sepeteEkle(buton) {
    const urun = {
        barkod: buton.getAttribute('data-barkod'),
        ad: buton.getAttribute('data-urun'),
        fiyat: Number(buton.getAttribute('data-fiyat')),
        gorsel: buton.getAttribute('data-gorsel'),
        kategori: buton.getAttribute('data-kategori'),
        miktar: 1
    };

    if (!urun.barkod) {
        console.error('Ürünün barkod bilgisi bulunamadı.');
        bildirimGoster('Ürün bilgisi eksik, sepete eklenemedi.');
        return;
    }

    const guncelUrun = tumUrunlerListesi.find(
        item => item.barkod === urun.barkod
    );

    if (!guncelUrun || guncelUrun.stokMiktari == null) {
        bildirimGoster('Ürünün stok bilgisine ulaşılamadı.');
        return;
    }

    const stokMiktari = Number(guncelUrun.stokMiktari);

    let sepet = JSON.parse(localStorage.getItem('kitapSepeti')) || [];

    const varOlan = sepet.find(item => item.barkod === urun.barkod);

    const mevcutMiktar = varOlan ? varOlan.miktar : 0;

    if (!Number.isFinite(stokMiktari) || mevcutMiktar + 1 > stokMiktari) {
        bildirimGoster('Ürünün stok miktarını aşamazsınız.');
        return;
    }

    if (varOlan) {

        if (urun.kategori === 'E-Kitap' || varOlan.kategori === 'E-Kitap') {
            bildirimGoster('Sepetinize aynı e-kitaptan sadece 1 adet ekleyebilirsiniz.');
            return;
        }

        varOlan.miktar += 1;

    } else {
        sepet.push(urun);
    }

    localStorage.setItem('kitapSepeti', JSON.stringify(sepet));

    sepetSayaciniGuncelle();

    const hash = window.location.hash.replace('#', '');

    if (hash === 'sepet') {
        sepetiEkranaBas();
    }

    bildirimGoster(`${urun.ad} sepete eklendi!`);

    sepetiSunucuyaEsitle();
}

if (window.location.hash === '#sepet') {
        sepetiEkranaBas();
}

function sepetSayaciniGuncelle() {
    const sepet = JSON.parse(localStorage.getItem('kitapSepeti')) || [];
    const sayac = document.getElementById('cartCount');
    if (sayac) sayac.innerText = sepet.reduce((sum, item) => sum + item.miktar, 0);
}

function sepetiEkranaBas() {
    const sepetListesi = document.getElementById('cartItemList');
    const araToplamAlan = document.getElementById('cartSubtotal');
    const odemeButonu = document.querySelector('.checkout-btn');
    let sepet = JSON.parse(localStorage.getItem('kitapSepeti')) || [];
    const summarySection = document.getElementById('cartSummarySection');
    
    if (sepet.length === 0) {

        if(summarySection){
            summarySection.style.display = "none";
        }

        sepetListesi.innerHTML = `
            <div class="empty-cart">
                <h2>Alışveriş Sepetiniz Boş</h2>
                <p>Biraz gezinmeye ne dersiniz?</p>

                <button
                    onclick="window.location.hash='anasayfa'"
                    class="start-shopping-btn">
                    Alışverişe Başla
                </button>
            </div>
        `;

        onerileriEkranaBas();
        return;
    }

    if(summarySection){
    summarySection.style.display = "block";
    }

    sepetListesi.innerHTML = '';
    let toplamFiyat = 0;

    sepet.forEach(item => {
        const cartGorsel = item.gorsel && item.gorsel !== "undefined" ? item.gorsel : "resimyok.jpg";
        
        let birimFiyat = parseFloat(item.fiyat) || 0;
        let eskiFiyat = 0;

        const guncelUrun = tumUrunlerListesi.find(u => u.barkod === item.barkod);

        if (guncelUrun) {
            const guncelNormalFiyat = Number(guncelUrun.fiyat);
            const guncelIndirimliFiyat = Number(guncelUrun.indirimliFiyat);

            const sepetIndirimVar =
                Number(guncelUrun.indirimdeMi) === 1 &&
                guncelUrun.indirimliFiyat != null &&
                Number.isFinite(guncelIndirimliFiyat) &&
                guncelIndirimliFiyat > 0 &&
                Number.isFinite(guncelNormalFiyat) &&
                guncelNormalFiyat > guncelIndirimliFiyat;

            if (sepetIndirimVar) {
                birimFiyat = guncelIndirimliFiyat;
                eskiFiyat = guncelNormalFiyat;
            } else if (Number.isFinite(guncelNormalFiyat) && guncelNormalFiyat > 0) {
                birimFiyat = guncelNormalFiyat;
            }
        }

        let satirToplam = birimFiyat * item.miktar;
        toplamFiyat += satirToplam;

        const birimFiyatHTML = eskiFiyat > 0
            ? `<div class="product-price-wrapper">
                    <span class="product-old-price">${eskiFiyat.toFixed(2).replace('.', ',')} TL</span>
                    <span class="product-discount-price">${birimFiyat.toFixed(2).replace('.', ',')} TL</span>
               </div>`
            : `<span class="cart-item-price">${birimFiyat.toFixed(2).replace('.', ',')} TL</span>`;

        sepetListesi.insertAdjacentHTML('beforeend', `
            <div class="cart-item-card">
                <img src="${cartGorsel}" alt="${item.ad}" class="cart-item-img">
                <div class="cart-item-details">
                    <h4 class="cart-item-title">${item.ad}</h4>
                    ${birimFiyatHTML}
                </div>
                <div class="cart-item-actions">
                    <div class="quantity-control">
                        <button onclick="miktarGuncelle('${item.barkod}', -1)">-</button>
                        <span>${item.miktar}</span>
                        <button onclick="miktarGuncelle('${item.barkod}', 1)">+</button>
                    </div>
                    <span class="cart-item-total">${satirToplam.toFixed(2).replace('.', ',')} TL</span>
                    <button class="remove-item-btn" onclick="sepettenSil('${item.barkod}')">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width:20px; height:20px;">
                          <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                    </button>
                </div>
            </div>`);
    });

    if(araToplamAlan) {
        araToplamAlan.innerText = toplamFiyat.toFixed(2).replace('.', ',') + ' TL';
    }
    
    onerileriEkranaBas();
    
}

/* SEPET MİKTAR VE SİLME İŞLEMLERİ */

window.miktarGuncelle = function(barkod, degisim) {
    let sepet = JSON.parse(localStorage.getItem('kitapSepeti')) || [];

    const urun = sepet.find(item => item.barkod === barkod);

    if (urun) {

        if (urun.kategori === 'E-Kitap' && degisim > 0) {
            bildirimGoster("Dijital ürünlerin adedi artırılamaz.");
            return;
        }

        if (degisim > 0) {

            const guncelUrun = tumUrunlerListesi.find(
                item => item.barkod === barkod
            );

            if (!guncelUrun || guncelUrun.stokMiktari == null) {
                bildirimGoster('Ürünün stok bilgisine ulaşılamadı.');
                return;
            }

            const stokMiktari = Number(guncelUrun.stokMiktari);

            if (!Number.isFinite(stokMiktari) ||
                urun.miktar + degisim > stokMiktari) {

                bildirimGoster('Ürünün stok miktarını aşamazsınız.');
                return;
            }
        }

        urun.miktar += degisim;

        if (urun.miktar <= 0) {
            sepet = sepet.filter(item => item.barkod !== barkod);
        }

        localStorage.setItem('kitapSepeti', JSON.stringify(sepet));

        sepetSayaciniGuncelle();
        sepetiEkranaBas();
        sepetiSunucuyaEsitle();
    }
};

window.sepettenSil = function(barkod) {
    let sepet = JSON.parse(localStorage.getItem('kitapSepeti')) || [];

    sepet = sepet.filter(item => item.barkod !== barkod);

    localStorage.setItem('kitapSepeti', JSON.stringify(sepet));

    sepetSayaciniGuncelle();
    sepetiEkranaBas();
    sepetiSunucuyaEsitle();
};

/* SEPETİN SUNUCUYLA EŞİTLENMESİ */

async function sepetiSunucuyaEsitle() {
    const token = localStorage.getItem('kitapix_token');
    if (!token) return;

    const sepet = JSON.parse(localStorage.getItem('kitapSepeti')) || [];

    const sepetUrunleri = sepet.map(item => ({
        Barkod: item.barkod,
        UrunAdi: item.ad,
        Miktar: item.miktar
    }));

    try {
        const response = await fetch(
            'http://localhost:5005/api/sepet/sync',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    SepetUrunleri: sepetUrunleri
                })
            }
        );

        if (!response.ok) {
            const sonuc = await response.json().catch(() => ({}));

            if (response.status === 400) {
                await sepetiSunucudanGetir();
            }

            bildirimGoster(
                sonuc.mesaj || 'Sepet güncellenemedi.'
            );

            return;
        }

    } catch (err) {
        console.error('Sepet eşitleme hatası:', err);
        bildirimGoster('Sunucuya bağlanılamadı.');
    }
}

async function sepetiSunucudanGetir() {
    const token = localStorage.getItem('kitapix_token');
    if (!token) return;

    try {
        const response = await fetch('http://localhost:5005/api/sepet', {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const dbSepet = await response.json();

            const yeniSepet = dbSepet.map(item => {

                const gercekUrun = tumUrunlerListesi.find(
                    u => u.barkod === item.barkod
                ) || {};

                const gercekFiyat = Number(gercekUrun.fiyat);
                const gercekIndirimliFiyat = Number(gercekUrun.indirimliFiyat);

                const gercekIndirimVar =
                    Number(gercekUrun.indirimdeMi) === 1 &&
                    Number.isFinite(gercekIndirimliFiyat) &&
                    gercekIndirimliFiyat > 0 &&
                    Number.isFinite(gercekFiyat) &&
                    gercekFiyat > gercekIndirimliFiyat;

                return {
                    barkod: item.barkod,
                    ad: item.urunAdi,
                    fiyat: gercekIndirimVar ? gercekIndirimliFiyat : (gercekUrun.fiyat || 0),
                    gorsel: gercekUrun.gorsel_link || "resimyok.jpg",
                    kategori: gercekUrun.kategori || '',
                    miktar: item.miktar
                };
            });

            localStorage.setItem('kitapSepeti', JSON.stringify(yeniSepet));

            sepetSayaciniGuncelle();

            if (window.location.hash === '#sepet') {
                sepetiEkranaBas();
            }
        }
    } catch (err) {
        console.error("Sepet yüklenirken hata:", err);
    }
}

/* ORTAK ÖNERİ KARTLARI */

function oneriKartlariniCiz(aiGrid, sonuc) {

    let yeniHTML = '';
    
    sonuc.forEach(item => {
        const gorsel = item.gorsel_link || "resimyok.jpg";

        const normalFiyat = Number(item.fiyat);
        const indirimliFiyat = Number(item.indirimliFiyat);

        const indirimVar =
            Number(item.indirimdeMi) === 1 &&
            item.indirimliFiyat != null &&
            item.indirimliFiyat !== '' &&
            Number.isFinite(indirimliFiyat) &&
            indirimliFiyat > 0 &&
            Number.isFinite(normalFiyat) &&
            normalFiyat > indirimliFiyat;

        const fiyatFormatla = fiyat =>
            fiyat.toFixed(2).replace('.', ',') + ' TL';

        let fiyatHTML = '';

        if (indirimVar) {
            fiyatHTML = `
                <div class="product-price-wrapper">
                    <span class="product-old-price">${fiyatFormatla(normalFiyat)}</span>
                    <span class="product-discount-price">${fiyatFormatla(indirimliFiyat)}</span>
                </div>`;
        } else {
            fiyatHTML = `
                <span class="product-price">${Number.isFinite(normalFiyat) && item.fiyat != null ? fiyatFormatla(normalFiyat) : 'Fiyat Yok'}</span>`;
        }

        const sepeteEkleFiyati = indirimVar
            ? indirimliFiyat
            : (Number.isFinite(normalFiyat) ? normalFiyat : 0);

        const yeniLabel = item.yeniMi === true
            ? '<span class="new-product-label">Yeni</span>'
            : '';

        const ebookLabel = item.kategori === 'E-Kitap' ? '<span class="ebook-label">e-Kitap</span>' : '';
        
        yeniHTML += `
        <div class="product-card">
            <div class="card-image-wrapper" style="position: relative;">
                ${ebookLabel}
                ${yeniLabel}

                <button type="button"
                    class="card-favorite-btn"
                    aria-label="Favorilere ekle"
                    disabled>
                    ♡
                </button>
                <img src="${gorsel}"
                    class="product-image"
                    alt="${item.urun}"
                    onclick="urunDetayinaGit('${item.barkod}')">
            </div>
            <div class="card-content">
                <h3 class="product-title"
                    onclick="urunDetayinaGit('${item.barkod}')">
                    ${item.urun}
                </h3>
                <span class="product-author">${item.yazar || ''}</span>
                <div class="product-meta">
                    <span class="product-publisher">${item.yayinevi || ''}</span>
                </div>
                <div class="card-bottom">
                    ${fiyatHTML}
                    
                    <button class="add-to-cart-btn" 
                            onclick="sepeteEkle(this)" 
                            data-barkod="${item.barkod}" 
                            data-urun="${item.urun}" 
                            data-fiyat="${sepeteEkleFiyati}" 
                            data-gorsel="${gorsel}" 
                            data-kategori="${item.kategori || ''}">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-6">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>`;
    });

    aiGrid.innerHTML = yeniHTML;

    const favoriButonlari =
        aiGrid.querySelectorAll('.card-favorite-btn');

    favoriButonlari.forEach((buton, index) => {
        buton.dataset.barkod = sonuc[index].barkod;
    });

    kartFavorileriniHazirla(aiGrid);
}

/* APRIORI ÜRÜN ÖNERİLERİ */

async function onerileriEkranaBas() {
    if (!aiGrid) return;
    
    const oneriBolumu = document.querySelector('.apriori-recommendations');
    
    let sepet = JSON.parse(localStorage.getItem('kitapSepeti')) || [];
    
    if (sepet.length === 0) {
        if (oneriBolumu) oneriBolumu.style.display = 'none';
        sonOneriImzasi = "";
        return;
    }

    if (oneriBolumu) oneriBolumu.style.display = 'block';

    const sepetUrunAdlari = sepet.map(item => item.ad).sort();
    const guncelImza = sepetUrunAdlari.join('|') + "_" + aktifOneriModu;

    if (guncelImza === sonOneriImzasi && aiGrid.innerHTML.trim() !== '') {
        kartFavorileriniHazirla(aiGrid);
        return;
    }
    
    sonOneriImzasi = guncelImza;

    try {
        const response = await fetch('http://localhost:5005/api/urun_oneri', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                urunler: sepetUrunAdlari, 
                mode: aktifOneriModu 
            })
        });
        
        const sonuc = await response.json();

        if (!response.ok) {
            console.error("Ürün önerisi API hatası:", response.status, sonuc);
            throw new Error(
                sonuc.detail || `Sunucu hatası: ${response.status}`
            );
        }

        if (sonuc.length === 0) {
            aiGrid.innerHTML = '<p style="width:100%; padding:20px; text-align:center;">Mevcut sepetinize uygun yeni bir ürün önerisi bulunamadı.</p>';
            return;
        }

        oneriKartlariniCiz(aiGrid, sonuc);
        
        aiGrid.scrollLeft = 0;

    } catch (error) {
        aiGrid.innerHTML = '<p style="width:100%; padding:20px; text-align:center;">Öneriler yüklenirken sunucu hatası oluştu.</p>';
    }
}

if (tabUrun && tabKategori) {
    tabUrun.addEventListener('click', () => {
        tabUrun.classList.add('active');
        tabKategori.classList.remove('active');
        aktifOneriModu = "urun_adi";
        onerileriEkranaBas(); 
    });

    tabKategori.addEventListener('click', () => {
        tabKategori.classList.add('active');
        tabUrun.classList.remove('active');
        aktifOneriModu = "kategori";
        onerileriEkranaBas(); 
    });
}

if (aiIleriBtn && aiGeriBtn) {
    aiIleriBtn.addEventListener('click', () => oneriSeridiniKaydir(aiGrid, 1));
    aiGeriBtn.addEventListener('click', () => oneriSeridiniKaydir(aiGrid, -1));
}

function oneriSeridiniKaydir(serit, yon) {
    const kartlar = serit.querySelectorAll('.product-card');
    const sonKonum = serit.scrollWidth - serit.clientWidth;

    if (kartlar.length < 2 || sonKonum <= 1) return;

    if (yon === 1 && serit.scrollLeft >= sonKonum - 2) {
        serit.scrollTo({ left: 0, behavior: 'smooth' });
        return;
    }

    const ilkKart = kartlar[0].getBoundingClientRect();
    const ikinciKart = kartlar[1].getBoundingClientRect();
    const birAdim = ikinciKart.left - ilkKart.left;

    serit.scrollBy({
        left: yon * birAdim,
        behavior: 'smooth'
    });
}

/* ANA SAYFA HERO SLIDER */

function slaytiGuncelle() {
    const track = document.getElementById('heroSliderTrack');
    const noktalar = document.querySelectorAll('.hero-dots .dot');
    
    if (!track) return; 

    track.style.transform = `translateX(-${aktifSlide * 100}%)`;

    noktalar.forEach(nokta => nokta.classList.remove('active'));
    if(noktalar[aktifSlide]) {
        noktalar[aktifSlide].classList.add('active');
    }
}

function degistirSlide(yon) {
    const slaytlar = document.querySelectorAll('.hero-slide');
    if (slaytlar.length === 0) return;

    aktifSlide += yon;

    if (aktifSlide >= slaytlar.length) aktifSlide = 0;
    if (aktifSlide < 0) aktifSlide = slaytlar.length - 1;

    slaytiGuncelle();
    otoSlaytiSifirla();
}

function gitSlide(index) {
    aktifSlide = index;
    slaytiGuncelle();
    otoSlaytiSifirla();
}

function otoSlaytiSifirla() {
    clearInterval(otomatikDonme);
    otomatikDonme = setInterval(() => degistirSlide(1), 5000); 
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('heroSliderTrack')) {
        otoSlaytiSifirla();
    }
});

/* ÇOK SATANLAR SLIDER */

if (bsTabs.length > 0 && bsTrack) {

    bsTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            bsTabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            
            const secilenKategori = e.target.getAttribute('data-category');
            cokSatanlariGetir(secilenKategori);
        });
    });
}

function cokSatanlariGetir(kategori) {
    if (!bsTrack) return;

    if (!tumUrunlerListesi || tumUrunlerListesi.length === 0) {
        bsTrack.innerHTML = '<p style="padding: 20px; width: 100%; text-align: center; color: #6b7280;">Ürünler yükleniyor...</p>';
        return;
    }

    let filtrelenmis = tumUrunlerListesi.filter(p => 
        p.kategori && p.kategori.trim() === kategori.trim()
    );

    const top15 = filtrelenmis
        .sort((a, b) => (b.frekans || 0) - (a.frekans || 0))
        .slice(0, 15);

    if (top15.length === 0) {
        bsTrack.innerHTML = '<p style="padding: 20px; width: 100%; text-align: center; color: #6b7280;">Bu kategoride henüz popüler ürün bulunmuyor.</p>';
        bsMaxAdim = 0;
        bsGuncelAdim = 0;
        bsTrack.style.transform = `translateX(0)`;
        return;
    }

    bsTrack.innerHTML = '';
    top15.forEach(item => {
        const gorsel = item.gorsel_link || "resimyok.jpg";

        const normalFiyat = Number(item.fiyat);
        const indirimliFiyat = Number(item.indirimliFiyat);

        const indirimVar =
            Number(item.indirimdeMi) === 1 &&
            item.indirimliFiyat != null &&
            item.indirimliFiyat !== '' &&
            Number.isFinite(indirimliFiyat) &&
            indirimliFiyat > 0 &&
            Number.isFinite(normalFiyat) &&
            normalFiyat > indirimliFiyat;

        const fiyatFormatla = fiyat =>
            fiyat.toFixed(2).replace('.', ',') + ' TL';

        let fiyatHTML = '';

        if (indirimVar) {
            fiyatHTML = `
                <div class="product-price-wrapper">
                    <span class="product-old-price">${fiyatFormatla(normalFiyat)}</span>
                    <span class="product-discount-price">${fiyatFormatla(indirimliFiyat)}</span>
                </div>`;
        } else {
            fiyatHTML = `
                <span class="product-price">${Number.isFinite(normalFiyat) && item.fiyat != null ? fiyatFormatla(normalFiyat) : 'Fiyat Yok'}</span>`;
        }

        const sepeteEkleFiyati = indirimVar
            ? indirimliFiyat
            : (Number.isFinite(normalFiyat) ? normalFiyat : 0);

        const yeniLabel = item.yeniMi === true
            ? '<span class="new-product-label">Yeni</span>'
            : '';
        const ebookLabel = item.kategori === 'E-Kitap' ? '<span class="ebook-label">e-Kitap</span>' : '';
        let statsHTML = '';

        if (
            (item.frekans && item.frekans > 0) ||
            (item.fav_count && item.fav_count > 0)
        ) {
            statsHTML += '<div class="product-stats">';

            if (item.frekans && item.frekans > 0) {
                statsHTML += `
                    <span class="stat-badge sales-badge">
                        🔥 ${item.frekans} sipariş
                    </span>`;
            }

            if (item.fav_count && item.fav_count > 0) {
                statsHTML += `
                    <span class="stat-badge fav-badge">
                        ❤ ${item.fav_count} favori
                    </span>`;
            }

            statsHTML += '</div>';
        } else {
            statsHTML = '<div class="product-stats-empty"></div>';
        }

        bsTrack.insertAdjacentHTML('beforeend', `
            <div class="product-card">
                <div class="card-image-wrapper" style="position: relative;">
                    ${ebookLabel}
                    ${yeniLabel}

                    <button type="button"
                        class="card-favorite-btn"
                        aria-label="Favorilere ekle"
                        disabled>
                        ♡
                    </button>
                    <img src="${gorsel}"
                        class="product-image"
                        alt="${item.urun}"
                        onclick="urunDetayinaGit('${item.barkod}')">
                </div>
                <div class="card-content">
                    ${statsHTML}
                    <h3 class="product-title"
                        onclick="urunDetayinaGit('${item.barkod}')">
                        ${item.urun}
                    </h3>
                    <span class="product-author">${item.yazar || ''}</span>
                    <div class="product-meta">
                        <span class="product-publisher">${item.yayinevi || ''}</span>
                    </div>
                    <div class="card-bottom">
                        ${fiyatHTML}
                        <button class="add-to-cart-btn" onclick="sepeteEkle(this)" data-barkod="${item.barkod}" data-urun="${item.urun}" data-fiyat="${sepeteEkleFiyati}" data-gorsel="${gorsel}" data-kategori="${item.kategori || ''}">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-6">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>`);

        const favoriButonu = bsTrack.lastElementChild
            .querySelector('.card-favorite-btn');

        favoriButonu.dataset.barkod = item.barkod;

    });

    kartFavorileriniHazirla(bsTrack);

    bsGuncelAdim = 0;
    bsTrack.style.transform = `translateX(0)`;
    
    setTimeout(() => {
            if (typeof bsAdimlariHesapla === 'function') bsAdimlariHesapla();
            if (typeof bsOtoSifirla === 'function') bsOtoSifirla();
        }, 50);
}

function bsEkraniKaydir() {
    if (!bsTrack) return;

    const ilkKart = bsTrack.querySelector('.product-card');
    if (!ilkKart) return;

    const gap = parseInt(getComputedStyle(bsTrack).gap) || 0;

    const kartGenislik = ilkKart.offsetWidth;
    const kaydirmaMiktari = kartGenislik + gap;

    const hedefX = bsGuncelAdim * kaydirmaMiktari;

    bsTrack.style.transform = `translateX(-${hedefX}px)`;
}

function bsOtoKaydir() {
    if (bsGuncelAdim < bsMaxAdim) {
        bsGuncelAdim++;
    } else {
        bsGuncelAdim = 0;
    }
    bsEkraniKaydir();
}

function bsOtoSifirla() {
    clearInterval(bsOtomatikDonme);
    bsOtomatikDonme = setInterval(bsOtoKaydir, 4000); 
}

if (bsPrev && bsNext) {
    bsNext.addEventListener('click', () => {

        if (bsGuncelAdim < bsMaxAdim) {
            bsGuncelAdim++;
        } else {
            bsGuncelAdim = 0;
        }

        bsEkraniKaydir();
        bsOtoSifirla();
    });
    
    bsPrev.addEventListener('click', () => {

        if (bsGuncelAdim > 0) {
            bsGuncelAdim--;
        } else {
            bsGuncelAdim = bsMaxAdim;
        }

        bsEkraniKaydir();
        bsOtoSifirla();
    });
}

function bsAdimlariHesapla() {

    const ilkKart = bsTrack.querySelector('.product-card');
    if (!ilkKart) return;

    const kartGenislik = ilkKart.offsetWidth;
    const gap = parseInt(getComputedStyle(bsTrack).gap) || 0;

    const kaydirmaMiktari = kartGenislik + gap;

    const gorunenAlan = bsTrack.parentElement.clientWidth;

    bsMaxAdim = Math.max(
        0,
        Math.ceil((bsTrack.scrollWidth - gorunenAlan) / kaydirmaMiktari)
    );
}

window.addEventListener('resize', () => {
    if (!bsTrack) return;
    
    bsTrack.style.transition = 'none';

    clearTimeout(resizeZamanlayici);
    
    resizeZamanlayici = setTimeout(() => {
        bsAdimlariHesapla();

        if (bsGuncelAdim > bsMaxAdim) {
            bsGuncelAdim = bsMaxAdim;
        }

        bsEkraniKaydir();

        setTimeout(() => {
            bsTrack.style.transition = 'transform 0.4s ease-in-out';
        }, 50);
        
    }, 150);
});

/* GÜNÜN ÖNERİSİ */

const GUNUN_ONERISI_URUN_ADI = 'Gece Yarısı Kütüphanesi';

function gununOnerisiniGuncelle() {
    const kart = document.querySelector('.hero-deal-section .product-card');

    if (!kart || !tumUrunlerListesi || tumUrunlerListesi.length === 0) return;

    const eslesenler = tumUrunlerListesi.filter(
        u => u.urun && u.urun.trim() === GUNUN_ONERISI_URUN_ADI
    );

    if (eslesenler.length === 0) return;

    const item = eslesenler.find(u => Number(u.stok_miktari ?? u.stokMiktari) > 0) || eslesenler[0];

    const gorsel = item.gorsel_link || 'gece_yarisi_kutuphanesi.jpg';

    const yeniLabel = item.yeniMi === true
        ? '<span class="new-product-label">Yeni</span>'
        : '';

    const favHTML = item.fav_count > 0
        ? `<div class="favorite-section"><span class="heart-icon">❤</span><span class="fav-text">${item.fav_count} kişi favoriledi!</span></div>`
        : `<div class="favorite-section-empty"></div>`;

    const normalFiyat = Number(item.fiyat);
    const indirimliFiyat = Number(item.indirimliFiyat);

    const indirimVar =
        Number(item.indirimdeMi) === 1 &&
        item.indirimliFiyat != null &&
        item.indirimliFiyat !== '' &&
        Number.isFinite(indirimliFiyat) &&
        indirimliFiyat > 0 &&
        Number.isFinite(normalFiyat) &&
        normalFiyat > indirimliFiyat;

    const fiyatFormatla = fiyat =>
        fiyat.toFixed(2).replace('.', ',') + ' TL';

    let fiyatHTML = '';

    if (indirimVar) {
        fiyatHTML = `
            <div class="product-price-wrapper">
                <span class="product-old-price">${fiyatFormatla(normalFiyat)}</span>
                <span class="product-discount-price">${fiyatFormatla(indirimliFiyat)}</span>
            </div>`;
    } else {
        fiyatHTML = `
            <span class="product-price">${Number.isFinite(normalFiyat) && item.fiyat != null ? fiyatFormatla(normalFiyat) : 'Fiyat Yok'}</span>`;
    }

    const sepeteEkleFiyati = indirimVar
        ? indirimliFiyat
        : (Number.isFinite(normalFiyat) ? normalFiyat : 0);

    const stoktaVar = Number(item.stok_miktari ?? item.stokMiktari) > 0;

    const altHTML = stoktaVar
        ? `
            <div class="card-bottom">
                ${fiyatHTML}
                <button class="add-to-cart-btn" onclick="sepeteEkle(this)" data-barkod="${item.barkod}" data-urun="${item.urun}" data-fiyat="${sepeteEkleFiyati}" data-gorsel="${gorsel}" data-kategori="${item.kategori || ''}">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-6">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                    </svg>
                </button>
            </div>`
        : `
            <div class="card-bottom">
                <div class="out-of-stock">Stokta Yok</div>
            </div>`;

    kart.innerHTML = `
        ${yeniLabel}

        <div class="card-image-wrapper" style="position: relative;">

            <button type="button"
                class="card-favorite-btn"
                aria-label="Favorilere ekle"
                disabled>
                ♡
            </button>

            <img src="${gorsel}"
                class="product-image"
                alt="${item.urun}"
                style="cursor: pointer;"
                onclick="urunDetayinaGit('${item.barkod}')">
        </div>

        <div class="card-content">
            ${favHTML}

            <h3 class="product-title"
                style="cursor: pointer;"
                onclick="urunDetayinaGit('${item.barkod}')">
                ${item.urun}
            </h3>

            <span class="product-author">${item.yazar || ''}</span>

            <div class="product-meta">
                <span class="product-publisher">${item.yayinevi || ''}</span>
            </div>

            ${altHTML}
        </div>`;

    const favoriButonu = kart.querySelector('.card-favorite-btn');

    favoriButonu.dataset.barkod = item.barkod;

    kartFavorileriniHazirla(kart);
    }

/* KULLANICI KAYIT İŞLEMLERİ */

if (registerForm) {
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

const ad = document.getElementById('reg-ad').value.trim();
const soyad = document.getElementById('reg-soyad').value.trim();
const email = document.getElementById('reg-email').value.trim();
const sifre = document.getElementById('registerPagePassword').value;

let hataVarMi = false;

if (!ad) { document.getElementById('err-ad').style.display = 'block'; hataVarMi = true; }
else { document.getElementById('err-ad').style.display = 'none'; }

if (!soyad) { document.getElementById('err-soyad').style.display = 'block'; hataVarMi = true; }
else { document.getElementById('err-soyad').style.display = 'none'; }

if (!email) { document.getElementById('err-email').style.display = 'block'; hataVarMi = true; }
else { document.getElementById('err-email').style.display = 'none'; }

if (!sifre) { document.getElementById('err-sifre').style.display = 'block'; hataVarMi = true; }
else { document.getElementById('err-sifre').style.display = 'none'; }

    if (sifre.length < 6 || !/[a-zA-ZğüşıöçĞÜŞİÖÇ]/.test(sifre) || !/[0-9]/.test(sifre)) {
        passwordWarning.style.display = 'block';
        hataVarMi = true;
    } else {
        passwordWarning.style.display = 'none';
    }

    if (hataVarMi) return; 

        try {
            const response = await fetch('http://localhost:5005/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ad, soyad, email, sifre })
            });
            const result = await response.json();

            if (response.ok) {

                const loginResponse = await fetch('http://localhost:5005/api/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        email: email,
                        sifre: sifre
                    })
                });

                const loginResult = await loginResponse.json();

                if (loginResponse.ok) {

                    localStorage.setItem('kitapix_token', loginResult.token);
                    localStorage.setItem('kitapix_user', loginResult.kullaniciAdi);

                    registerForm.reset();

                    await sepetiSunucudanGetir();

                    girisDurumunuKontrolEt();

                    bildirimGoster(`Hoş geldiniz, ${loginResult.kullaniciAdi}!`);

                    window.location.hash = 'anasayfa';

                } else {
                    bildirimGoster(
                        loginResult.mesaj ||
                        "Üyeliğiniz oluşturuldu ancak otomatik giriş yapılamadı."
                    );

                    window.location.hash = 'giris';
                }

            } else {
                bildirimGoster(result.mesaj || "Kayıt başarısız!");
            }
        } catch (err) {
            bildirimGoster("Sunucuya bağlanılamadı.");
        }
    });
}

if (registerPasswordInput) {
    registerPasswordInput.addEventListener('input', (e) => {
        const psw = e.target.value;

        if (psw.length >= 6) {
            ruleLength.classList.add('valid');
        } else {
            ruleLength.classList.remove('valid');
        }

        if (/[a-zA-ZğüşıöçĞÜŞİÖÇ]/.test(psw)) {
            ruleLetter.classList.add('valid');
        } else {
            ruleLetter.classList.remove('valid');
        }

        if (/[0-9]/.test(psw)) {
            ruleNumber.classList.add('valid');
        } else {
            ruleNumber.classList.remove('valid');
        }
    });
}

inputAlanlari.forEach(alan => {
    const el = document.getElementById(alan.id);
    if (el) {
        el.addEventListener('input', () => {
            if (el.value.trim().length > 0) {
                document.getElementById(alan.errId).style.display = 'none';
            }
        });
    }
});

/* KULLANICI GİRİŞ VE ÇIKIŞ İŞLEMLERİ */

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value.trim();
        const sifre = document.getElementById('loginPagePassword').value;
        
        let hataVarMi = false;

        if (!email) { 
            document.getElementById('err-login-email').style.display = 'block'; 
            hataVarMi = true; 
        } else { 
            document.getElementById('err-login-email').style.display = 'none'; 
        }

        if (!sifre) { 
            document.getElementById('err-login-sifre').style.display = 'block'; 
            hataVarMi = true; 
        } else { 
            document.getElementById('err-login-sifre').style.display = 'none'; 
        }

        if (hataVarMi) return;

        try {
            const response = await fetch('http://localhost:5005/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, sifre })
            });
            const result = await response.json();

            if (response.ok) {
                localStorage.setItem('kitapix_token', result.token);
                localStorage.setItem('kitapix_user', result.kullaniciAdi);
                
                await sepetiSunucudanGetir(); 
                
                window.location.hash = 'anasayfa';
                girisDurumunuKontrolEt();

            } else {
                const errSifre = document.getElementById('err-login-sifre');
                errSifre.innerText = result.mesaj || "Giriş başarısız!";
                errSifre.style.display = 'block';
            }
        } catch (err) {
            bildirimGoster("Sunucuya bağlanılamadı.");
        }
    });

    document.getElementById('login-email').addEventListener('input', (e) => {
        if (e.target.value.trim().length > 0) document.getElementById('err-login-email').style.display = 'none';
    });
    
    document.getElementById('loginPagePassword').addEventListener('input', (e) => {
        document.getElementById('err-login-sifre').style.display = 'none';
    });
}

function girisDurumunuKontrolEt() {
    const token = localStorage.getItem('kitapix_token');
    const kullaniciAdi = localStorage.getItem('kitapix_user');
    
    const authBtnText = document.querySelector('.auth-btn-text');
    const authDropdownMenu = document.getElementById('authDropdown');

    if (token && kullaniciAdi) {
        if (authBtnText) authBtnText.innerText = `Merhaba, ${kullaniciAdi} ▼`;
        if (authDropdownMenu) {
            authDropdownMenu.innerHTML = `
                <a href="#siparislerim">Siparişlerim</a>
                <a href="#favorilerim">Favorilerim</a>
                <a href="#" onclick="cikisYap(event)" style="color: #e63946;">Çıkış Yap</a>
            `;
        }
    } else {
        if (authBtnText) authBtnText.innerText = 'Giriş / Üye Ol ▼';
        if (authDropdownMenu) {
            authDropdownMenu.innerHTML = `
                <a href="#giris">Giriş Yap</a>
                <a href="#kayit">Üye Ol</a>
            `;
        }
    }
}

window.cikisYap = function(e) {
    if(e) e.preventDefault();
    
    localStorage.removeItem('kitapix_token');
    localStorage.removeItem('kitapix_user');
    localStorage.removeItem('kitapSepeti');

    const loginForm = document.getElementById('form-login');
    if (loginForm) loginForm.reset();

    const forgotForm = document.getElementById('form-forgot-step1');
    if (forgotForm) forgotForm.reset();
    
    bildirimGoster("Çıkış yapıldı.");
    girisDurumunuKontrolEt();
    sepetSayaciniGuncelle();
    window.location.hash = 'anasayfa';
};

/* ŞİFREMİ UNUTTUM İŞLEMLERİ */

if (formForgotStep1) {
    
    formForgotStep1.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailInput = document.getElementById('forgot-email').value.trim();
        const errEmail = document.getElementById('err-forgot-email');

        if (!emailInput) {
            errEmail.innerText = "Lütfen e-posta adresinizi giriniz.";
            errEmail.style.display = 'block';
            return;
        }

        if (!emailInput.includes('@')) {
            errEmail.innerText = "Lütfen geçerli bir e-posta adresi giriniz.";
            errEmail.style.display = 'block';
            return;
        }

        try {
            const response = await fetch('http://localhost:5005/api/sifremi_unuttum_kontrol', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ Email: emailInput })
            });

            const result = await response.json();

            if (!response.ok) {
                errEmail.innerText =
                    result.mesaj ||
                    "Bu e-posta adresiyle kayıtlı bir kullanıcı bulunamadı.";

                errEmail.style.display = 'block';
                return;
            }

            errEmail.style.display = 'none';
            geciciEmail = emailInput;
            
            geciciKod = Math.floor(100000 + Math.random() * 900000).toString();
            document.getElementById('test-otp-code').innerText = geciciKod;

            formForgotStep1.style.display = 'none';
            document.getElementById('forgot-subtitle').innerText = "Lütfen e-posta adresinize gönderilen 6 haneli doğrulama kodunu giriniz.";
            formForgotStep2.style.display = 'block';
            formForgotStep2.classList.add('active');

        } catch (error) {
            errEmail.innerText = "Sunucu ile iletişim kurulamadı.";
            errEmail.style.display = 'block';
        }
    });

    document.getElementById('forgot-email').addEventListener('input', () => {
        document.getElementById('err-forgot-email').style.display = 'none';
    });
}

if (formForgotStep2) {
    formForgotStep2.addEventListener('submit', (e) => {
        e.preventDefault();
        const kodInput = document.getElementById('forgot-code').value.trim();
        const errKod = document.getElementById('err-forgot-code');

        if (!kodInput) {
            errKod.innerText =
                "Lütfen 6 haneli doğrulama kodunu giriniz.";

            errKod.style.display = 'block';
            return;
        }

        if (!/^\d{6}$/.test(kodInput)) {
            errKod.innerText =
                "Doğrulama kodu 6 rakamdan oluşmalıdır.";

            errKod.style.display = 'block';
            return;
        }

        if (kodInput !== geciciKod) {
            errKod.innerText =
                "Girdiğiniz doğrulama kodu hatalıdır.";

            errKod.style.display = 'block';
            return;
        }

        errKod.style.display = 'none';

        formForgotStep2.style.display = 'none';
        document.getElementById('forgot-subtitle').innerText = "Güvenliğiniz için yeni şifreniz eski şifrenizden farklı olmalıdır.";
        formForgotStep3.style.display = 'block';
        formForgotStep3.classList.add('active');
    });

    document.getElementById('forgot-code').addEventListener('input', () => {
        document.getElementById('err-forgot-code').style.display = 'none';
    });
}

if (formForgotStep3) {
    formForgotStep3.addEventListener('submit', async (e) => {
        e.preventDefault();
        const yeniSifre = document.getElementById('forgot-new-pass').value;
        const yeniSifreTekrar = document.getElementById('forgot-new-pass-confirm').value;
        const errSifre = document.getElementById('err-forgot-pass');

        if (!yeniSifre || !yeniSifreTekrar) {
            errSifre.innerText =
                "Lütfen yeni şifrenizi ve şifre tekrarını giriniz.";

            errSifre.style.display = 'block';
            return;
        }

        if (
            yeniSifre.length < 6 ||
            !/[a-zA-ZğüşıöçĞÜŞİÖÇ]/.test(yeniSifre) ||
            !/[0-9]/.test(yeniSifre)
        ) {
            errSifre.innerText =
                "Şifreniz en az 6 karakter, 1 harf ve 1 rakam içermelidir.";

            errSifre.style.display = 'block';
            return;
        }

        if (yeniSifre !== yeniSifreTekrar) {
            errSifre.innerText =
                "Girdiğiniz şifreler eşleşmiyor.";

            errSifre.style.display = 'block';
            return;
        }

        errSifre.style.display = 'none';

        try {
            const response = await fetch('http://localhost:5005/api/sifre_yenile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: geciciEmail, yeniSifre: yeniSifre })
            });

            const result = await response.json();

            if (response.ok) {

                bildirimGoster("Şifreniz başarıyla güncellendi! Şimdi giriş yapabilirsiniz.");
                
                formForgotStep1.reset();
                formForgotStep2.reset();
                formForgotStep3.reset();
                
                formForgotStep3.style.display = 'none';
                formForgotStep1.style.display = 'block';
                document.getElementById('forgot-subtitle').innerText = "Lütfen kayıt olduğunuz e-posta adresinizi yazınız. Şifre sıfırlama doğrulama kodu gönderilecektir.";
                
                window.location.hash = 'giris';
            } else {
                errSifre.innerText = result.mesaj || "Şifre güncellenirken bir hata oluştu.";
                errSifre.style.display = 'block';
            }
        } catch (error) {
            bildirimGoster("Sunucu ile iletişim kurulamadı.");
        }
    });
}

if (forgotPasswordInput) {
    forgotPasswordInput.addEventListener('input', (e) => {
        const psw = e.target.value;

        if (psw.length >= 6) {
            ruleForgotLength.classList.add('valid');
        } else {
            ruleForgotLength.classList.remove('valid');
        }

        if (/[a-zA-ZğüşıöçĞÜŞİÖÇ]/.test(psw)) {
            ruleForgotLetter.classList.add('valid');
        } else {
            ruleForgotLetter.classList.remove('valid');
        }

        if (/[0-9]/.test(psw)) {
            ruleForgotNumber.classList.add('valid');
        } else {
            ruleForgotNumber.classList.remove('valid');
        }
    });
}

/* MENÜLER VE DİĞER ARAYÜZ OLAYLARI */

kategoriBtn.addEventListener('click', () => kategoriListe.classList.toggle('active'));

sepetButonu.addEventListener('click', () => {
    window.location.hash = 'sepet';
});

logoBtn.addEventListener('click', () => {
    window.location.hash = 'anasayfa';
});

kategoriLinkleri.forEach(link => {
    link.addEventListener('click', function (event) {
        event.stopPropagation();

        const cat = this.dataset.category;
        const hedefHash = 'kategori-' + encodeURIComponent(cat);

        kategoriListe.classList.remove('active');

        if (window.location.hash === '#' + hedefHash) {
            yonlendirici();
        } else {
            window.location.hash = hedefHash;
        }
    });
});

if (authMenuBtn && authDropdown) {
    authMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        authDropdown.classList.toggle('active');
    });

    document.addEventListener('click', () => {
        authDropdown.classList.remove('active');
    });
}

/* FOOTER */

const footerLinkleri = document.querySelectorAll('.site-footer a');

footerLinkleri.forEach(link => {
    link.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
});

/* UYGULAMANIN BAŞLATILMASI */

window.addEventListener('hashchange', yonlendirici);

window.addEventListener('DOMContentLoaded', async () => {
    girisDurumunuKontrolEt();
    sepetSayaciniGuncelle();
    yonlendirici();
    try {
        const res = await fetch('http://localhost:5005/api/tum_urunler');
        tumUrunlerListesi = await res.json();

        if (window.location.hash === '#favorilerim') {
            favorileriEkranaBas();
        }

        gununOnerisiniGuncelle();

        if (window.location.hash.replace('#', '') === 'sepet') {
            sepetiEkranaBas();
        }
        
        if (typeof cokSatanlariGetir === 'function') {
            cokSatanlariGetir('Kitap'); 
        }
    } catch (e) {
        console.log("Arama verileri yüklenemedi.");
    }
});