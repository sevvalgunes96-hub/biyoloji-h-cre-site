"use strict";

// ---- Global Error Boundary ----
window.addEventListener('error', function(event) {
    console.error("[BIO-OS KERNEL PANIC] Safely caught error:", event.error);
    // In production, you would send this to a logging service like Sentry
});

const canvas = document.getElementById('particleCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

let particlesArray;

// Responsive canvas
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', () => {
    resizeCanvas();
    init();
});

// Mouse position for subtle interaction
const mouse = {
    x: null,
    y: null,
    radius: 150
}

window.addEventListener('mousemove', function(event) {
    mouse.x = event.x;
    mouse.y = event.y;
});
window.addEventListener('mouseout', function() {
    mouse.x = null;
    mouse.y = null;
});

// Particle Class
class Particle {
    constructor(x, y, directionX, directionY, size, color, isCell) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
        this.baseSize = size;
        this.isCell = isCell; // true for cell shapes, false for simple particles
        this.angle = Math.random() * Math.PI * 2;
        this.spin = (Math.random() - 0.5) * 0.02;
    }

    // Method to draw individual particle
    draw() {
        ctx.beginPath();
        if (this.isCell) {
            // Draw a more organic, cell-like shape
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.angle);
            
            // Outer membrane glow
            ctx.shadowBlur = 20;
            ctx.shadowColor = this.color;
            ctx.fillStyle = 'rgba(3, 6, 20, 0.6)';
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 1.5;
            
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Nucleus
            ctx.beginPath();
            ctx.arc(this.size * 0.2, -this.size * 0.1, this.size * 0.35, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10;
            ctx.fill();
            
            ctx.restore();
        } else {
            // Draw simple particle
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;
            ctx.fill();
        }
    }

    // Check particle position, mouse interaction, move particle
    update() {
        // Bounce off edges
        if (this.x > canvas.width || this.x < 0) {
            this.directionX = -this.directionX;
        }
        if (this.y > canvas.height || this.y < 0) {
            this.directionY = -this.directionY;
        }

        // Mouse interaction
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < mouse.radius && mouse.x != null) {
            // Gentle repel
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const force = (mouse.radius - distance) / mouse.radius;
            
            this.x -= forceDirectionX * force * 1.5;
            this.y -= forceDirectionY * force * 1.5;
            
            if (this.size < this.baseSize * 1.5 && !this.isCell) {
                this.size += 0.5;
            }
        } else {
            if (this.size > this.baseSize && !this.isCell) {
                this.size -= 0.1;
            }
        }

        // Move particle
        this.x += this.directionX;
        this.y += this.directionY;
        this.angle += this.spin;

        // Draw
        this.draw();
    }
}

// Create particle array
function init() {
    particlesArray = [];
    let numberOfParticles = (canvas.height * canvas.width) / 12000;
    
    // Limit max particles
    if (numberOfParticles > 250) numberOfParticles = 250;

    for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 2) + 1;
        let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
        let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
        let directionX = (Math.random() * 1) - 0.5;
        let directionY = (Math.random() * 1) - 0.5;
        
        // Colors: Neon Blue or Neon Purple
        let color = Math.random() > 0.5 ? 'rgba(0, 243, 255, 0.8)' : 'rgba(188, 19, 254, 0.8)';
        
        // Decide if it's a cell or a simple particle (8% cells)
        let isCell = false;
        if (Math.random() < 0.08) {
            isCell = true;
            size = (Math.random() * 25) + 15; // Larger for cells
            directionX *= 0.2; // Move slower
            directionY *= 0.2;
        }

        particlesArray.push(new Particle(x, y, directionX, directionY, size, color, isCell));
    }
}

// Animation Loop
function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
    }
    
    // Draw connecting lines for network effect
    connect();
}

function connect() {
    let opacityValue = 1;
    for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
            let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x))
                         + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
            
            if (distance < (canvas.width / 12) * (canvas.height / 12)) {
                opacityValue = 1 - (distance / 25000);
                
                // Only connect small particles, not cells, to avoid messy lines on big objects
                if (!particlesArray[a].isCell && !particlesArray[b].isCell) {
                    ctx.strokeStyle = `rgba(0, 243, 255, ${opacityValue * 0.15})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }
}

// Start
resizeCanvas();
init();
animate();

// New Massive BioData for Cinematic Biotechnology Modules
const bioData = {
    neuron: {
        name: "Nöron",
        class: "Sinir Hücresi",
        event: "Sinyal İletimi Aktif",
        image: "assets/neuron.png",
        size: "4 - 100 µm", lifespan: "Ömür Boyu",
        role: "Elektriksel ve kimyasal sinyal iletimi.",
        loc: "Beyin, Omurilik, Sinir Ağları",
        sys: "Sinir Sistemi",
        discovery: "1873 yılında Camillo Golgi tarafından keşfedildi.",
        funFact: "İnsan beyninde yaklaşık 86 milyar nöron bulunur!",
        dialogues: [
            "Bağlantı kuruluyor... Sinapslar aktif.",
            "Elektriksel uyarı alındı. Aksiyon potansiyeli başlatılıyor.",
            "Miyelin kılıf durumu: Stabil. İletim hızı maksimumda."
        ],
        comm: "Kas Hücresine: 'KASILMA SİNYALİ GÖNDERİLDİ.'",
        energy: "85%", o2: "90%", stab: "98%",
        stats: { div: "Çok Düşük", mut: "Düşük", reg: "Sınırlı", env: "Çok Yüksek" }
    },
    red_blood_cell: {
        name: "Alyuvar",
        class: "Eritrosit",
        event: "Oksijen Transferi",
        image: "assets/red_blood_cell.png",
        size: "6 - 8 µm", lifespan: "120 Gün",
        role: "Oksijen taşıma ve Karbondioksit atılımı.",
        loc: "Kan Damarları, Kalp, Akciğer",
        sys: "Dolaşım Sistemi",
        discovery: "1658 yılında Jan Swammerdam tarafından gözlemlendi.",
        funFact: "Çekirdekleri olmadığı için DNA içermezler ve hücre bölünmesi yapamazlar.",
        dialogues: [
            "Akciğerlere giriş yapılıyor. Oksijen yüklemesi başlatıldı.",
            "Hemoglobin doygunluğu %99. Dokuya doğru ilerliyorum.",
            "Karbondioksit bağlandı, dönüş rotası hesaplanıyor."
        ],
        comm: "Mitokondriye: 'OKSİJEN TESLİMATI TAMAMLANDI.'",
        energy: "60%", o2: "100%", stab: "85%",
        stats: { div: "Yok", mut: "Yok", reg: "Yok (İlikte Üretim)", env: "Orta" }
    },
    macrophage: {
        name: "Makrofaj",
        class: "Akyuvar Varyantı",
        event: "Patojen Tespit Edildi",
        image: "assets/macrophage.png",
        size: "21 µm", lifespan: "Aylar - Yıllar",
        role: "Yabancı maddelerin ve ölü hücrelerin fagositozu.",
        loc: "Dokular arası alanlar, Lenf Düğümleri",
        sys: "Bağışıklık Sistemi",
        discovery: "1882 yılında Ilya Metchnikoff tarafından keşfedildi.",
        funFact: "Sadece bakterileri değil, vücudun kendi yaşlanmış hücrelerini de temizlerler.",
        dialogues: [
            "Tehdit algılandı. Fagositoz protokolü aktif.",
            "Kimyasal sinyal izleniyor... Antikor onayı alındı.",
            "Yabancı partikül imha edildi. Enkaz temizleniyor."
        ],
        comm: "Kan Sistemine: 'ENFEKSİYON TESPİTİ - DESTEK KUVVET İSTENİYOR.'",
        energy: "95%", o2: "70%", stab: "88%",
        stats: { div: "Düşük", mut: "Düşük", reg: "Orta", env: "Yüksek" }
    },
    muscle_cell: {
        name: "Kas Hücresi",
        class: "Miyosit",
        event: "Kasılma Döngüsü",
        image: "assets/muscle_cell.png",
        size: "10 - 100 µm", lifespan: "Yıllar",
        role: "Aktin ve miyozin proteinleriyle kasılma ve hareket.",
        loc: "İskelet, Kalp, İç Organ Duvarları",
        sys: "Kas İskelet Sistemi",
        discovery: "1682'de Antonie van Leeuwenhoek kas liflerini inceledi.",
        funFact: "İskelet kası hücreleri, protein üretmek için birden fazla çekirdek barındırır.",
        dialogues: [
            "Nöron sinyali alındı. Kalsiyum iyonları salınıyor.",
            "ATP hidrolizi gerçekleştiriliyor. Kasılma başlıyor.",
            "Mekanik gerilim yüksek, laktik asit seviyesi artıyor."
        ],
        comm: "Nörona: 'HAREKET TALEBİ YERİNE GETİRİLDİ.'",
        energy: "75%", o2: "80%", stab: "90%",
        stats: { div: "Düşük (Uydu Hücreler Hariç)", mut: "Düşük", reg: "Orta", env: "Orta" }
    },
    plant_cell: {
        name: "Bitki Hücresi",
        class: "Ökaryot",
        event: "Güneş Işığı Emilimi",
        image: "assets/plant_cell.png",
        size: "10 - 100 µm", lifespan: "Değişken",
        role: "Fotosentez ile enerji üretimi ve yapısal destek.",
        loc: "Yapraklar, Gövde, Kökler",
        sys: "Bitki Metabolizması",
        discovery: "1665'te Robert Hooke 'hücre' terimini ilk kez bitki mantarı için kullandı.",
        funFact: "Hücre duvarları selülozdan oluşur ve bu sayede bitkiler dik durabilir.",
        dialogues: [
            "Fotonlar kloroplastlara ulaştı. Fotosentez reaksiyonu aktif.",
            "Glikoz sentezi başarılı. Oksijen gazı dışarı salınıyor.",
            "Vakuol turgor basıncı normal seviyede."
        ],
        comm: "Kök Sistemine: 'DAHA FAZLA SU VE MİNERAL TALEP EDİLİYOR.'",
        energy: "98%", o2: "15%", stab: "99%",
        stats: { div: "Yüksek", mut: "Orta", reg: "Yüksek", env: "Çok Yüksek" }
    },
    mitochondria: {
        name: "Mitokondri",
        class: "Hücre Organeli",
        event: "ATP Üretimi",
        image: "assets/mitochondria.png",
        size: "0.5 - 3 µm", lifespan: "10 - 20 Gün",
        role: "Hücresel solunum yoluyla ATP formunda kimyasal enerji üretimi.",
        loc: "Ökaryot Hücrelerin Sitoplazması",
        sys: "Hücresel Enerji Sistemi",
        discovery: "1898 yılında Carl Benda tarafından 'mitokondri' olarak adlandırıldı.",
        funFact: "Kendi özel DNA'larına sahiptirler ve hücreden bağımsız olarak çoğalabilirler.",
        dialogues: [
            "Krebs döngüsü aktif. Elektron taşıma zinciri devrede.",
            "Glikoz pirüvata dönüştürüldü, reaktöre giriş yapılıyor.",
            "Enerji talebi arttı. ATP üretim kapasitesi %100'e çıkarılıyor."
        ],
        comm: "Çekirdeğe: 'METABOLİK UYARI - ENERJİ REZERVLERİ DOLU.'",
        energy: "100%", o2: "95%", stab: "82%",
        stats: { div: "Çok Yüksek", mut: "Yüksek", reg: "Çok Yüksek", env: "Yüksek" }
    }
};

// Modal Elements
const modal = document.getElementById('cellModal');
const closeModal = document.getElementById('closeModal');
let aiDialogueInterval;

document.querySelectorAll('.cell-card').forEach(card => {
    card.addEventListener('click', (e) => {
        // Prevent opening if the research button was clicked
        if (e.target.closest('.research-btn')) return;
        
        const cellKey = card.getAttribute('data-cell');
        const data = bioData[cellKey];
        if (!data) return;
        
        // Populate Header
        document.getElementById('bioName').textContent = data.name;
        document.getElementById('bioClass').textContent = data.class;
        document.getElementById('bioLiveEvent').textContent = "CANLI: " + data.event;
        
        // Populate Microscopic View
        document.getElementById('modalImg').src = data.image;
        document.getElementById('msSize').textContent = "BOYUT: " + data.size;
        document.getElementById('msLifespan').textContent = "ÖMÜR: " + data.lifespan;
        
        // Populate AI Comm
        document.getElementById('bioComm').textContent = data.comm;
        clearInterval(aiDialogueInterval);
        const aiText = document.getElementById('modalDialogue');
        let dIndex = 0;
        aiText.textContent = "> " + data.dialogues[dIndex];
        aiDialogueInterval = setInterval(() => {
            dIndex = (dIndex + 1) % data.dialogues.length;
            aiText.textContent = "> " + data.dialogues[dIndex];
        }, 3500);
        
        // Populate Live Status
        document.getElementById('bioEnergyBar').style.width = data.energy;
        document.getElementById('bioEnergyVal').textContent = data.energy;
        document.getElementById('bioO2Bar').style.width = data.o2;
        document.getElementById('bioO2Val').textContent = data.o2;
        document.getElementById('bioStabBar').style.width = data.stab;
        document.getElementById('bioStabVal').textContent = data.stab;
        
        // Populate Stats
        document.getElementById('bsDiv').textContent = data.stats.div;
        document.getElementById('bsMut').textContent = data.stats.mut;
        document.getElementById('bsReg').textContent = data.stats.reg;
        document.getElementById('bsEnv').textContent = data.stats.env;
        
        // Populate Identity Data
        document.getElementById('bioRole').textContent = data.role;
        document.getElementById('bioLoc').textContent = data.loc;
        document.getElementById('bioSys').textContent = data.sys;
        document.getElementById('bioDisc').textContent = data.discovery;
        document.getElementById('modalFunFact').textContent = data.funFact;
        
        modal.classList.add('active');
    });
});

closeModal.addEventListener('click', () => {
    modal.classList.remove('active');
    clearInterval(aiDialogueInterval);
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('active');
        clearInterval(aiDialogueInterval);
    }
});



/* ================================================================
   HÜCRE ANALİZ LABORATUVARI — Full Implementation
   ================================================================ */

// ---- Extended cell data (Turkish) ----
const labData = {
    neuron: {
        tur:     'Sinir Hücresi',
        sistem:  'Sinir Sistemi',
        yasam:   '~Tüm Yaşam Boyunca',
        gorev:   'Elektrik ve kimyasal sinyalleri merkezi sinir sisteminde ileterek beyin ile vücut arasındaki iletişimi sağlar.',
        enerji:  92,
        iletisim:98,
        savunma: 18,
        funFact: 'Tek bir nöron, sinaptik bağlantılar aracılığıyla 10.000\'den fazla başka nöronla iletişim kurabilir!'
    },
    red_blood_cell: {
        tur:     'Alyuvar (Eritrosit)',
        sistem:  'Dolaşım Sistemi',
        yasam:   '~120 Gün',
        gorev:   'Hemoglobin proteini sayesinde akciğerlerden aldığı oksijeni vücudun tüm dokularına taşır ve karbondioksiti geri getirir.',
        enerji:  55,
        iletisim:12,
        savunma: 8,
        funFact: 'Alyuvarların çekirdeği yoktur! Bu sayede daha fazla hemoglobin taşıyabilir ve dar kılcal damarlara girebilirler.'
    },
    macrophage: {
        tur:     'Makrofaj',
        sistem:  'Bağışıklık Sistemi',
        yasam:   'Günler — Yıllarca',
        gorev:   'Yabancı patojenleri ve hücre atıklarını fagositoz yöntemiyle yutarak yok eder; aynı zamanda bağışıklık tepkisini koordine eder.',
        enerji:  78,
        iletisim:65,
        savunma: 97,
        funFact: 'Makrofaj kelimesi Yunanca\'da "büyük yiyen" anlamına gelir. Günde binlerce bakteriyi yok edebilirler!'
    },
    muscle_cell: {
        tur:     'Kas Hücresi (Miyosit)',
        sistem:  'Kas-İskelet Sistemi',
        yasam:   '~15 Yıl',
        gorev:   'Aktin ve miyozin protein filamentlerinin birbirine kaymasıyla kasılma kuvveti üretir; hareket ve ısı enerjisi sağlar.',
        enerji:  88,
        iletisim:42,
        savunma: 22,
        funFact: 'İskelet kası hücreleri birden fazla çekirdeğe sahip olabilir. Bazı hücreler 100\'den fazla çekirdek içerir!'
    },
    plant_cell: {
        tur:     'Bitki Hücresi',
        sistem:  'Fotosentetik Sistem',
        yasam:   'Günlerden Yıllara',
        gorev:   'Kloroplastlarında gerçekleşen fotosentez sayesinde güneş enerjisini kimyasal enerjiye (glikoz) dönüştürür.',
        enerji:  85,
        iletisim:30,
        savunma: 48,
        funFact: 'Bitki hücre duvarı selülozdan yapılmıştır. Kâğıt, pamuk ve ahşap bu materyalden oluşur!'
    },
    mitochondria: {
        tur:     'Mitokondri',
        sistem:  'Hücresel Enerji Sistemi',
        yasam:   '~10 Gün',
        gorev:   'Hücrenin enerji para birimi olan ATP\'yi aerobik solunum yoluyla üretir; hücrenin tüm enerji ihtiyacını karşılar.',
        enerji:  99,
        iletisim:20,
        savunma: 35,
        funFact: 'Mitokondrilerin kendi DNA\'sı vardır! Milyarlarca yıl önce bağımsız bir bakteri olduğu düşünülmektedir.'
    }
};

// ---- DOM references ----
const labMainImg   = document.getElementById('labMainImg');
const labTur       = document.getElementById('labTur');
const labSistem    = document.getElementById('labSistem');
const labYasam     = document.getElementById('labYasam');
const labGorev     = document.getElementById('labGorev');
const labFunFact   = document.getElementById('labFunFact');
const barEnerji    = document.getElementById('barEnerji');
const barIletisim  = document.getElementById('barIletisim');
const barSavunma   = document.getElementById('barSavunma');
const valEnerji    = document.getElementById('valEnerji');
const valIletisim  = document.getElementById('valIletisim');
const valSavunma   = document.getElementById('valSavunma');
const circEnerji   = document.getElementById('circEnerji');
const circIletisim = document.getElementById('circIletisim');
const circSavunma  = document.getElementById('circSavunma');
const pctEnerji    = document.getElementById('pctEnerji');
const pctIletisim  = document.getElementById('pctIletisim');
const pctSavunma   = document.getElementById('pctSavunma');
const singleView   = document.getElementById('singleView');
const compareView  = document.getElementById('compareView');
const modeSingle   = document.getElementById('modeSingle');
const modeCompare  = document.getElementById('modeCompare');
const labClock     = document.getElementById('labClock');

// Circumference constant for SVG circle r=34
const CIRC = 2 * Math.PI * 34; // ≈ 213.6

// ---- Live clock ----
function updateClock() {
    const now = new Date();
    labClock.textContent = now.toLocaleTimeString('tr-TR');
}
setInterval(updateClock, 1000);
updateClock();

// ---- Stat animation helpers ----
function animateBar(barEl, valEl, pct) {
    // Reset then animate after a tick so CSS transition fires
    barEl.style.width = '0%';
    valEl.textContent = '0%';
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            barEl.style.width = pct + '%';
            animateCounter(valEl, pct);
        });
    });
}

function animateCircle(circEl, pctEl, pct) {
    const offset = CIRC * (1 - pct / 100);
    circEl.style.strokeDashoffset = CIRC; // reset
    pctEl.textContent = '0%';
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            circEl.style.strokeDashoffset = offset;
            animateCounter(pctEl, pct);
        });
    });
}

function animateCounter(el, target) {
    let current = 0;
    const step = target / 60;
    const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.round(current) + '%';
        if (current >= target) clearInterval(timer);
    }, 20);
}

// ---- Render single cell ----
function renderSingleCell(key) {
    const d = labData[key];
    if (!d) return;

    // Image swap with fade
    labMainImg.style.opacity = '0';
    setTimeout(() => {
        labMainImg.src = `assets/${key}.png`;
        labMainImg.style.opacity = '1';
        labMainImg.style.transition = 'opacity 0.5s ease';
    }, 200);

    labTur.textContent     = d.tur;
    labSistem.textContent  = d.sistem;
    labYasam.textContent   = d.yasam;
    labGorev.textContent   = d.gorev;
    labFunFact.textContent = d.funFact;

    animateBar(barEnerji,   valEnerji,   d.enerji);
    animateBar(barIletisim, valIletisim, d.iletisim);
    animateBar(barSavunma,  valSavunma,  d.savunma);

    animateCircle(circEnerji,   pctEnerji,   d.enerji);
    animateCircle(circIletisim, pctIletisim, d.iletisim);
    animateCircle(circSavunma,  pctSavunma,  d.savunma);
}

// ---- Selector buttons (single mode) ----
let currentLabCell = 'neuron';

document.querySelectorAll('.lab-cell-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.lab-cell-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentLabCell = btn.getAttribute('data-lab-cell');
        renderSingleCell(currentLabCell);
    });
});

// Initialise with Neuron
renderSingleCell('neuron');

// ---- Mode Toggle ----
modeSingle.addEventListener('click', () => {
    modeSingle.classList.add('active');
    modeCompare.classList.remove('active');
    singleView.classList.remove('hidden');
    compareView.classList.add('hidden');
});

modeCompare.addEventListener('click', () => {
    modeCompare.classList.add('active');
    modeSingle.classList.remove('active');
    compareView.classList.remove('hidden');
    singleView.classList.add('hidden');
    renderComparison();
});

// ---- Comparison mode ----
let cmpCell1 = 'neuron';
let cmpCell2 = 'red_blood_cell';

function renderComparisonPanel(slot, key) {
    const d = labData[key];
    if (!d) return;
    const imgEl  = document.getElementById(`cmpImg${slot}`);
    const nameEl = document.getElementById(`cmpName${slot}`);
    const gorevEl = document.getElementById(`cmpGorev${slot}`);
    const barE = document.getElementById(`c${slot}Enerji`);
    const barI = document.getElementById(`c${slot}Iletisim`);
    const barS = document.getElementById(`c${slot}Savunma`);
    const valE = document.getElementById(`cv${slot}Enerji`);
    const valI = document.getElementById(`cv${slot}Iletisim`);
    const valS = document.getElementById(`cv${slot}Savunma`);

    imgEl.style.opacity = '0';
    setTimeout(() => {
        imgEl.src = `assets/${key}.png`;
        imgEl.style.opacity = '1';
        imgEl.style.transition = 'opacity 0.4s ease';
    }, 150);

    nameEl.textContent  = d.tur;
    gorevEl.textContent = d.gorev;
    animateBar(barE, valE, d.enerji);
    animateBar(barI, valI, d.iletisim);
    animateBar(barS, valS, d.savunma);
}

function renderComparison() {
    renderComparisonPanel(1, cmpCell1);
    renderComparisonPanel(2, cmpCell2);
}

// Mini grid button handlers
document.querySelectorAll('.cmp-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const slot = parseInt(btn.getAttribute('data-cmp'));
        const key  = btn.getAttribute('data-lab-cell');

        // Update active state within the correct grid
        const grid = document.getElementById(`cmpGrid${slot}`);
        grid.querySelectorAll('.cmp-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        if (slot === 1) cmpCell1 = key;
        else            cmpCell2 = key;

        renderComparisonPanel(slot, key);
    });
});

/* ================================================================
   İNSAN VÜCUDU HÜCRE HARİTASI — Interactive Body Map
   ================================================================ */

const bodyRegions = {
    brain: {
        title: 'Beyin', icon: '🧠',
        cells: ['Nöron', 'Gliya Hücresi', 'Mikroglia', 'Oligodendrosit'],
        desc: 'Beyin, vücudun komuta merkezidir. Sinir hücreleri olan nöronlar elektrik sinyalleriyle bilgi iletir ve tüm vücut fonksiyonlarını kontrol eder.',
        details: [
            { label: 'Başlıca Hücre', value: 'Nöron' },
            { label: 'Sistem', value: 'Sinir Sistemi' },
            { label: 'Nöron Sayısı', value: '~86 Milyar' },
            { label: 'Sinaps Sayısı', value: '100 Trilyon' },
        ],
        fact: 'Beyin, vücudun toplam enerjisinin yaklaşık %20\'sini tüketir — ağırlığının sadece %2\'si olmasına rağmen!',
        accentColor: 'rgba(0,243,255,0.4)',
    },
    heart: {
        title: 'Kalp', icon: '❤️',
        cells: ['Kardiyomiyosit', 'Endotel Hücresi', 'Fibroblast', 'Pacemaker Hücresi'],
        desc: 'Kalp, kesintisiz çalışan güçlü bir kas organıdır. Kardiyomiyositler ömür boyu durmaksızın kasılır ve gevşer.',
        details: [
            { label: 'Başlıca Hücre', value: 'Kardiyomiyosit' },
            { label: 'Sistem', value: 'Dolaşım Sistemi' },
            { label: 'Atış Hızı', value: '60–100 / dakika' },
            { label: 'Günlük Atış', value: '~100.000 kez' },
        ],
        fact: 'Kalp hücreleri (kardiyomiyositler) neredeyse hiç bölünmez ve bir insanın tüm ömrü boyunca aynı hücrelerle çalışır!',
        accentColor: 'rgba(255,68,102,0.4)',
    },
    blood: {
        title: 'Kan', icon: '🩸',
        cells: ['Alyuvar (Eritrosit)', 'Akyuvar (Lökosit)', 'Trombosit', 'Plazma Hücresi'],
        desc: 'Kan, vücudun yaşam sıvısıdır. Alyuvarlar oksijen taşır, akyuvarlar savunma sağlar ve trombositler pıhtılaşmayı kontrol eder.',
        details: [
            { label: 'Başlıca Hücre', value: 'Alyuvar (Eritrosit)' },
            { label: 'Sistem', value: 'Dolaşım Sistemi' },
            { label: 'Alyuvar Sayısı', value: '~25 Trilyon' },
            { label: 'Yaşam Süresi', value: '~120 Gün' },
        ],
        fact: 'Vücudunuzda yaklaşık 5 litre kan bulunur. Bu kan tüm damarları her dakikada bir tam tur yapar!',
        accentColor: 'rgba(255,30,60,0.4)',
    },
    muscles: {
        title: 'Kaslar', icon: '💪',
        cells: ['Miyosit (Kas Hücresi)', 'Uydu Hücresi', 'Miyoblast', 'Kas İğciği Hücresi'],
        desc: 'Kaslar, hareketi mümkün kılan özel hücrelere sahiptir. Miyositler aktin ve miyozin proteinleri sayesinde kasılıp güç üretir.',
        details: [
            { label: 'Başlıca Hücre', value: 'Miyosit' },
            { label: 'Sistem', value: 'Kas-İskelet Sistemi' },
            { label: 'Kas Sayısı', value: '~600 Kas' },
            { label: 'Vücut Oranı', value: 'Ağırlığın %40\'ı' },
        ],
        fact: 'İskelet kası hücrelerinin birden fazla çekirdeği olabilir. Bazı büyük hücreler 100\'den fazla çekirdek içerir!',
        accentColor: 'rgba(188,19,254,0.4)',
    },
    immune: {
        title: 'Bağışıklık Sistemi', icon: '🛡️',
        cells: ['Makrofaj', 'T Lenfosit', 'B Lenfosit', 'Doğal Öldürücü Hücre'],
        desc: 'Bağışıklık sistemi, vücudu dış tehditlere karşı koruyan gelişmiş bir savunma ağıdır. Makrofajlar ön cephede savaşır.',
        details: [
            { label: 'Başlıca Hücre', value: 'Makrofaj & Lenfosit' },
            { label: 'Sistem', value: 'Bağışıklık Sistemi' },
            { label: 'Lenfosit Sayısı', value: '~1 Trilyon' },
            { label: 'Hafıza Süresi', value: 'Onlarca Yıl' },
        ],
        fact: 'Bağışıklık sistemi, daha önce karşılaştığı virüs ve bakterileri onlarca yıl boyunca "hatırlayabilir"!',
        accentColor: 'rgba(0,255,170,0.4)',
    },
    lungs: {
        title: 'Akciğerler', icon: '🫁',
        cells: ['Tip I Pnömosit', 'Tip II Pnömosit', 'Alveoler Makrofaj', 'Endotel Hücresi'],
        desc: 'Akciğerler, vücudun oksijen-karbondioksit değişimini gerçekleştirdiği hayati organlardır. Alveoller bu gaz alışverişinin merkezi.',
        details: [
            { label: 'Başlıca Hücre', value: 'Pnömosit' },
            { label: 'Sistem', value: 'Solunum Sistemi' },
            { label: 'Alveol Sayısı', value: '~700 Milyon' },
            { label: 'Nefes / Dakika', value: '12–20 kez' },
        ],
        fact: 'Akciğerlerin toplam iç yüzeyi düzleştirilsaydı yaklaşık 70 metrekarelik bir alanı kaplardı!',
        accentColor: 'rgba(80,180,255,0.4)',
    },
    digestive: {
        title: 'Sindirim Sistemi', icon: '🧫',
        cells: ['Enterosit', 'Goblet Hücresi', 'Parietal Hücre', 'Paneth Hücresi'],
        desc: 'Sindirim sistemi, besinleri parçalayarak vücudun kullanabileceği enerji ve yapı taşlarına dönüştürür. Bağırsak florasıyla iş birliği içindedir.',
        details: [
            { label: 'Başlıca Hücre', value: 'Enterosit' },
            { label: 'Sistem', value: 'Sindirim Sistemi' },
            { label: 'İnce Bağırsak', value: '~6 Metre' },
            { label: 'Bakteri Sayısı', value: '38 Trilyon (Flora)' },
        ],
        fact: 'Bağırsaklarımızda insan hücrelerinden daha fazla bakteri yaşar. Bu mikroplar bize hayati vitaminler üretir!',
        accentColor: 'rgba(255,180,0,0.4)',
    }
};

const bmPanelDefault = document.getElementById('bmPanelDefault');
const bmPanelContent = document.getElementById('bmPanelContent');
const bmIcon         = document.getElementById('bmIcon');
const bmTitle        = document.getElementById('bmTitle');
const bmDesc         = document.getElementById('bmDesc');
const bmCells        = document.getElementById('bmCells');
const bmDetails      = document.getElementById('bmDetails');
const bmFact         = document.getElementById('bmFact');
const bmClose        = document.getElementById('bmClose');
const bodymapPanel   = document.getElementById('bodymapPanel');
let activeHotspot    = null;

function showBodyRegion(regionKey) {
    const d = bodyRegions[regionKey];
    if (!d) return;
    bmPanelDefault.classList.add('hidden');
    bmPanelContent.classList.remove('hidden');
    bodymapPanel.style.borderColor = d.accentColor;
    bmIcon.textContent  = d.icon;
    bmTitle.textContent = d.title;
    bmDesc.textContent  = d.desc;
    bmCells.innerHTML   = '';
    d.cells.forEach((cell, i) => {
        const tag = document.createElement('span');
        tag.className = 'cell-tag';
        tag.textContent = cell;
        tag.style.animationDelay = (i * 0.08) + 's';
        bmCells.appendChild(tag);
    });
    bmDetails.innerHTML = '';
    d.details.forEach(item => {
        const el = document.createElement('div');
        el.className = 'detail-item';
        el.innerHTML = `<div class="detail-item-label">${item.label}</div><div class="detail-item-value">${item.value}</div>`;
        bmDetails.appendChild(el);
    });
    bmFact.textContent = d.fact;
    // Highlight anatomy layer
    const svg = document.querySelector('.anatomy-svg');
    if (svg) {
        svg.className = svg.className.replace(/\bactive-\S+/g, '').trim();
        svg.classList.add('active-' + regionKey);
    }
}

function closeBodmapPanel() {
    bmPanelDefault.classList.remove('hidden');
    bmPanelContent.classList.add('hidden');
    bodymapPanel.style.borderColor = '';
    if (activeHotspot) { activeHotspot.classList.remove('active'); activeHotspot = null; }
    const svg = document.querySelector('.anatomy-svg');
    if (svg) svg.className = svg.className.replace(/\bactive-\S+/g, '').trim();
}

document.querySelectorAll('.bm-hotspot').forEach(hs => {
    hs.addEventListener('click', () => {
        const region = hs.getAttribute('data-region');
        if (activeHotspot && activeHotspot !== hs) activeHotspot.classList.remove('active');
        hs.classList.toggle('active');
        activeHotspot = hs.classList.contains('active') ? hs : null;
        if (activeHotspot) showBodyRegion(region);
        else closeBodmapPanel();
    });
    hs.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hs.click(); } });
});

bmClose.addEventListener('click', closeBodmapPanel);

/* ================================================================
   AKADEMİK KAYNAK KÖŞESİ (Holographic Science Library)
   ================================================================ */

const researchData = {
    neuron: {
        name: 'Nöron (Sinir Hücresi)',
        summary: 'Sinir sisteminin temel yapı taşı olan nöronlar, elektriksel ve kimyasal sinyallerle bilgi iletimini sağlar.',
        difficulty: 'Çok Yüksek',
        systems: 'Merkezi ve Çevresel Sinir Sistemi',
        references: [
            'Synapse communication studies in cortical neurons <a href="#" onclick="event.preventDefault()">[PubMed: 231456]</a>',
            'Neural signal transmission action potentials <a href="#" onclick="event.preventDefault()">[PubMed: 891234]</a>',
            'Dendritic spine dynamics during learning <a href="#" onclick="event.preventDefault()">[PubMed: 456123]</a>'
        ],
        protocols: [
            '<div class="protocol-step">1. Nöron hücre kültürü, poly-D-lysine kaplı yüzeylerde hazırlanır.</div>',
            '<div class="protocol-step">2. Elektrofizyolojik kayıtlar (Patch-clamp) için cam mikroelektrotlar hücre zarına yerleştirilir.</div>',
            '<div class="protocol-step">3. Aksiyon potansiyeli tetiklenerek osiloskop ekranından sinyal iletimi ölçülür.</div>'
        ]
    },
    red_blood_cell: {
        name: 'Alyuvar (Eritrosit)',
        summary: 'Kandaki oksijeni dokulara, karbondioksiti ise akciğerlere taşıyan çekirdeksiz kan hücreleridir.',
        difficulty: 'Düşük',
        systems: 'Dolaşım ve Solunum Sistemi',
        references: [
            'Erythrocyte oxygen transport and hemoglobin binding <a href="#" onclick="event.preventDefault()">[PubMed: 112233]</a>',
            'Blood cell counting and morphology protocols <a href="#" onclick="event.preventDefault()">[PubMed: 445566]</a>',
            'Sickle cell mutation impacts on membrane flexibility <a href="#" onclick="event.preventDefault()">[PubMed: 778899]</a>'
        ],
        protocols: [
            '<div class="protocol-step">1. Kan örneği EDTA\'lı tüplere alınarak pıhtılaşması önlenir.</div>',
            '<div class="protocol-step">2. Hemositometre (Thoma lamı) veya otomatik kan sayım cihazı ile hücre sayısı belirlenir.</div>',
            '<div class="protocol-step">3. Wright boyaması yapılarak mikroskop altında şekil bozuklukları (morfoloji) incelenir.</div>'
        ]
    },
    macrophage: {
        name: 'Makrofaj',
        summary: 'Bağışıklık sisteminin çöpçüleri olan makrofajlar, ölü hücreleri, atıkları ve yabancı patojenleri fagositoz ile yutarak yok eder.',
        difficulty: 'Orta',
        systems: 'Bağışıklık Sistemi',
        references: [
            'Immune response mechanisms in tissue macrophages <a href="#" onclick="event.preventDefault()">[PubMed: 334455]</a>',
            'Phagocytosis laboratory analysis and tracking <a href="#" onclick="event.preventDefault()">[PubMed: 998877]</a>',
            'Cytokine secretion profiles during acute inflammation <a href="#" onclick="event.preventDefault()">[PubMed: 556644]</a>'
        ],
        protocols: [
            '<div class="protocol-step">1. İn vitro ortamda kültürlenmiş makrofajlara floresan işaretli E. coli bakterileri eklenir.</div>',
            '<div class="protocol-step">2. 37°C inkübatörde 2 saat bekletilerek fagositoz (yutma) işlemi başlatılır.</div>',
            '<div class="protocol-step">3. Konfokal mikroskop ile makrofaj içindeki floresan bakteriler sayılarak aktivite oranı hesaplanır.</div>'
        ]
    },
    muscle_cell: {
        name: 'Kas Hücresi (Miyosit)',
        summary: 'Aktin ve miyozin proteinlerinin birbiri üzerinde kaymasıyla kasılabilen, hareketi sağlayan hücrelerdir.',
        difficulty: 'Orta',
        systems: 'Kas-İskelet Sistemi',
        references: [
            'Actin-myosin crossbridge cycling kinetics <a href="#" onclick="event.preventDefault()">[PubMed: 223344]</a>',
            'Skeletal muscle hypertrophy signaling pathways <a href="#" onclick="event.preventDefault()">[PubMed: 554433]</a>',
            'Calcium ion release in sarcoplasmic reticulum <a href="#" onclick="event.preventDefault()">[PubMed: 887766]</a>'
        ],
        protocols: [
            '<div class="protocol-step">1. Taze kas dokusundan miyoblastlar izole edilip kültür ortamına alınır.</div>',
            '<div class="protocol-step">2. Farklılaşma medyumu eklenerek miyoblastların birleşip kas lifleri (miyotüpler) oluşturması sağlanır.</div>',
            '<div class="protocol-step">3. Elektriksel uyarım (Electrical pulse stimulation) verilerek kasılma kuvveti ölçülür.</div>'
        ]
    },
    plant_cell: {
        name: 'Bitki Hücresi',
        summary: 'Selüloz çepere sahip olan bitki hücreleri, kloroplastları sayesinde fotosentez yaparak kendi enerjilerini üretirler.',
        difficulty: 'Düşük',
        systems: 'Fotosentetik Sistem',
        references: [
            'Chloroplast photosystem II electron transport <a href="#" onclick="event.preventDefault()">[PubMed: 119922]</a>',
            'Cellulose synthesis in the plant cell wall <a href="#" onclick="event.preventDefault()">[PubMed: 332211]</a>',
            'Stomatal guard cell turgor pressure mechanics <a href="#" onclick="event.preventDefault()">[PubMed: 665544]</a>'
        ],
        protocols: [
            '<div class="protocol-step">1. Taze yaprak kesitleri jilet yardımıyla çok ince tabakalar halinde kesilir.</div>',
            '<div class="protocol-step">2. İyot veya metilen mavisi boyası ile boyanarak hücre duvarı ve kloroplastlar belirginleştirilir.</div>',
            '<div class="protocol-step">3. Işık mikroskobu altında kloroplastların sitoplazmik akıntı (sikloz) hareketi gözlemlenir.</div>'
        ]
    },
    mitochondria: {
        name: 'Mitokondri',
        summary: 'Hücrenin enerji santrali olan mitokondriler, oksijenli solunum yoluyla ATP üretirler.',
        difficulty: 'Yüksek',
        systems: 'Hücresel Enerji Metabolizması',
        references: [
            'ATP production rates in oxidative phosphorylation <a href="#" onclick="event.preventDefault()">[PubMed: 991188]</a>',
            'Mitochondrial membrane potential analysis <a href="#" onclick="event.preventDefault()">[PubMed: 443322]</a>',
            'Mitochondrial DNA mutations and aging <a href="#" onclick="event.preventDefault()">[PubMed: 227766]</a>'
        ],
        protocols: [
            '<div class="protocol-step">1. Hücreler diferansiyel santrifüj yöntemiyle parçalanarak saf mitokondri fraksiyonu izole edilir.</div>',
            '<div class="protocol-step">2. Mitokondrilere JC-1 floresan boyası eklenerek membran potansiyeli işaretlenir.</div>',
            '<div class="protocol-step">3. Akış sitometrisi (Flow cytometry) kullanılarak sağlıklı ve hasarlı mitokondrilerin oranı analiz edilir.</div>'
        ]
    }
};

const archiveModal = document.getElementById('archiveModal');
const closeArchiveModal = document.getElementById('closeArchiveModal');
let currentResearchCell = null;

function openResearchArchive(cellId) {
    const data = researchData[cellId];
    if(!data) return;
    
    currentResearchCell = data;
    
    document.getElementById('archiveCellName').textContent = data.name;
    document.getElementById('archiveSummary').textContent = data.summary;
    document.getElementById('archiveDifficulty').textContent = data.difficulty;
    document.getElementById('archiveSystems').textContent = data.systems;
    
    const refList = document.getElementById('archiveReferences');
    refList.innerHTML = '';
    data.references.forEach(ref => {
        const li = document.createElement('li');
        li.innerHTML = ref;
        refList.appendChild(li);
    });
    
    const protoList = document.getElementById('archiveProtocol');
    protoList.innerHTML = '';
    data.protocols.forEach(proto => {
        protoList.innerHTML += proto;
    });
    
    archiveModal.classList.add('active');
}

closeArchiveModal.addEventListener('click', () => {
    archiveModal.classList.remove('active');
});

archiveModal.addEventListener('click', (e) => {
    if(e.target === archiveModal) {
        archiveModal.classList.remove('active');
    }
});

// PDF Generation Simulation
function generateFuturisticPDF() {
    if(!currentResearchCell) return;
    
    // Create an HTML template that looks like a futuristic PDF
    const htmlContent = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
        <meta charset="UTF-8">
        <title>${currentResearchCell.name} - Araştırma Raporu</title>
        <style>
            body {
                background-color: #030614;
                color: #e0e5ff;
                font-family: 'Courier New', Courier, monospace;
                margin: 0; padding: 40px;
            }
            .header {
                border-bottom: 2px solid #00f3ff;
                padding-bottom: 20px;
                margin-bottom: 30px;
            }
            h1 { color: #00f3ff; font-size: 24px; text-transform: uppercase; margin:0; }
            .sys-id { color: #bc13fe; font-size: 12px; margin-top: 5px; }
            h2 { color: #bc13fe; font-size: 18px; border-bottom: 1px solid #bc13fe; padding-bottom: 5px; margin-top:30px;}
            p { line-height: 1.6; font-size: 14px; }
            ul { line-height: 1.8; font-size: 14px; }
            .protocol-box { background: rgba(0, 243, 255, 0.05); border-left: 3px solid #00f3ff; padding: 15px; margin-top: 10px; }
            .footer { margin-top: 50px; font-size: 10px; color: #555; text-align: center; border-top: 1px dashed #333; padding-top: 10px;}
        </style>
    </head>
    <body>
        <div class="header">
            <h1>${currentResearchCell.name}</h1>
            <div class="sys-id">MED-SYS DOSYA NO: ${Math.floor(Math.random() * 100000)} // GİZLİLİK SEVİYESİ: ${currentResearchCell.difficulty.toUpperCase()}</div>
        </div>
        
        <h2>Genel Özet</h2>
        <p>${currentResearchCell.summary}</p>
        <p><strong>İlgili Sistemler:</strong> ${currentResearchCell.systems}</p>
        
        <h2>Akademik Referanslar</h2>
        <ul>
            ${currentResearchCell.references.map(r => `<li>${r.replace(/<[^>]*>?/gm, '')}</li>`).join('')}
        </ul>
        
        <h2>Laboratuvar Protokolü</h2>
        <div class="protocol-box">
            ${currentResearchCell.protocols.map(p => `<p>${p.replace(/<[^>]*>?/gm, '')}</p>`).join('')}
        </div>
        
        <div class="footer">
            GENERATED BY HOLOGRAPHIC SCIENCE LIBRARY v2.4 // IF CELLS COULD TALK DB
        </div>
    </body>
    </html>
    `;
    
    // Create Blob and download
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MED-SYS_${currentResearchCell.name.replace(/[^a-zA-Z0-9]/g, '_')}_Rapor.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/* ================================================================
   SİSTEM MANTIĞI VE ETKİLEŞİMLER (BioOS)
   ================================================================ */
const BioOS = {
    messages: [
        "Neuron activity increasing...",
        "ATP production stabilized.",
        "Oxygen transfer operating normally.",
        "Immune response detected in sector 7.",
        "Cellular synchronization complete."
    ],
    
    init() {
        this.startupSequence();
        this.startBioMonitoring();
        this.attachEventListeners();
    },

    // Laboratuvar Başlangıç Sekansı
    startupSequence() {
        const terminal = document.getElementById('ai-messages');
        const overlay = document.getElementById('startupOverlay');
        let steps = ["INITIALIZING DATABASE...", "CONNECTING TO CELLULAR NETWORK...", "ACCESS GRANTED."];
        let i = 0;
        
        let interval = setInterval(() => {
            if(i < steps.length) {
                if(terminal) terminal.innerText = steps[i];
                i++;
            } else {
                clearInterval(interval);
                this.randomAIAnnouncements();
                
                // Hide legacy startup overlay if it exists
                if(overlay) {
                    overlay.classList.add('fade-out');
                    setTimeout(() => overlay.style.display = 'none', 800);
                }
            }
        }, 1500);
    },

    // Canlı İzleme ve Rastgele Mesajlar
    randomAIAnnouncements() {
        const terminal = document.getElementById('ai-messages');
        if(!terminal) return;
        setInterval(() => {
            const msg = this.messages[Math.floor(Math.random() * this.messages.length)];
            terminal.innerText = `> ${msg}`;
            terminal.style.opacity = 1;
        }, 8000);
    },

    // Biyolojik Olay Tetikleyicileri (Örn: Fare hareketiyle ATP artışı)
    startBioMonitoring() {
        document.addEventListener('mousemove', () => {
            const atp = document.getElementById('atp-monitor');
            if(atp) {
                atp.innerHTML = `ATP: <span style="color: #0f0">BOOSTING...</span>`;
                
                // Prevent creating thousands of timeouts on rapid mousemove
                if(this.atpTimeout) clearTimeout(this.atpTimeout);
                this.atpTimeout = setTimeout(() => {
                    atp.innerHTML = `ATP: <span style="color: var(--neon-cyan)">STABLE</span>`;
                }, 2000);
            }
        });
    },

    // Araştırmacı Modu Geçişi
    toggleResearcherMode(isActive) {
        const panel = document.getElementById('researcherPanel');
        const badges = document.querySelectorAll('.researcher-only');
        
        if(isActive) {
            document.body.classList.add('researcher-mode');
            if(panel) panel.classList.remove('hidden');
            badges.forEach(b => b.classList.remove('hidden'));
            this.triggerAlert("RESEARCHER ACCESS GRANTED - DATA UNLOCKED");
        } else {
            document.body.classList.remove('researcher-mode');
            if(panel) panel.classList.add('hidden');
            badges.forEach(b => b.classList.add('hidden'));
        }
    },

    triggerAlert(text) {
        const alertBox = document.getElementById('global-alert-overlay');
        if(!alertBox) return;
        
        const alertText = alertBox.querySelector('.alert-text');
        if(alertText) alertText.innerText = text;
        
        alertBox.classList.remove('hidden');
        
        if(this.alertTimeout) clearTimeout(this.alertTimeout);
        this.alertTimeout = setTimeout(() => alertBox.classList.add('hidden'), 3000);
    },

    attachEventListeners() {
        // Timeline veya diğer etkileşimli öğeler için buraya eklemeler yapılabilir.
        console.log("Bio-OS Interface fully integrated.");
        
        // Expose global function for the HTML checkbox onchange event
        window.toggleResearcherMode = (isActive) => this.toggleResearcherMode(isActive);
    }
};

// Sayfa yüklendiğinde sistemi başlat
window.addEventListener('DOMContentLoaded', () => BioOS.init());

/* ================================================================
   HOLOGRAPHIC BIOLOGICAL QUIZ LABORATORY (QuizOS)
   ================================================================ */
const quizData = {
    neuron: {
        title: "NEURON INTELLIGENCE",
        theme: "theme-neuron",
        achievement: "Synapse Master 🧠",
        questions: [
            {
                scenario: "Bir aksonda elektriksel sinyal iletimi yavaşlıyor. Sinyali hızlandırmak için hangi yapısal onarımı yapmalısın?",
                options: [
                    "A) Miyelin kılıfı güçlendirmek",
                    "B) Ribozom sayısını artırmak",
                    "C) Hücre duvarı örmek"
                ],
                correct: 0,
                successMsg: "Hücresel zekâ artışı algılandı. Miyelin optimizasyonu başarılı.",
                failMsg: "Sinaptik bağlantı hatası. İletim hızı kritik seviyede."
            }
        ]
    },
    macrophage: {
        title: "MACROPHAGE DEFENSE",
        theme: "theme-macrophage",
        achievement: "Immune Defense Specialist 🛡️",
        questions: [
            {
                scenario: "Sisteme bilinmeyen bir patojen sızdı. Makrofajın bu tehdidi yok etmesi için izlemesi gereken ilk adım nedir?",
                options: [
                    "A) Fotosentez başlatmak",
                    "B) Fagositoz ile yutmak",
                    "C) ATP üretimi durdurmak"
                ],
                correct: 1,
                successMsg: "Tehdit nötralize edildi. Fagositoz döngüsü aktif.",
                failMsg: "Savunma protokolü ihlali. Patojen yayılımı sürüyor."
            }
        ]
    },
    mitochondria: {
        title: "MITOCHONDRIA POWER",
        theme: "theme-mitochondria",
        achievement: "ATP Reactor Engineer ⚡",
        questions: [
            {
                scenario: "Hücre yoğun bir enerji krizinde. ATP üretimini maksimize etmek için hangi döngüyü stabilize etmelisin?",
                options: [
                    "A) Calvin Döngüsü",
                    "B) Krebs Döngüsü",
                    "C) Replikasyon"
                ],
                correct: 1,
                successMsg: "Reaktör stabilize edildi. Maksimum ATP sentezleniyor.",
                failMsg: "Enerji krizi! Döngü çöküşü tespit edildi."
            }
        ]
    },
    plant: {
        title: "PLANT CELL BIOSYNTHESIS",
        theme: "theme-plant",
        achievement: "Photosynthesis Scientist 🌿",
        questions: [
            {
                scenario: "Işık şiddeti azaldı. Kloroplastların glikoz üretimine devam edebilmesi için hangi dalga boyuna odaklanması gerekir?",
                options: [
                    "A) Yeşil Işık",
                    "B) Kızılötesi",
                    "C) Mavi/Kırmızı Işık"
                ],
                correct: 2,
                successMsg: "Klorofil aktivasyonu tamam. Biyosentez devam ediyor.",
                failMsg: "Glikoz üretimi durdu. Yanlış spektrum."
            }
        ]
    }
};

const QuizOS = {
    currentCategory: null,
    currentQuestionIndex: 0,
    score: 0,
    lockAnswers: false,

    startExam(categoryId) {
        this.currentCategory = categoryId;
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.lockAnswers = false;

        const data = quizData[categoryId];
        
        // Reset Overlays
        document.getElementById('quiz-active-overlay').classList.remove('hidden');
        document.getElementById('quiz-result-overlay').classList.add('hidden');
        
        // Apply Themes
        const container = document.querySelector('.quiz-exam-container');
        container.className = 'quiz-exam-container ' + data.theme;
        
        document.getElementById('q-category-title').innerText = data.title;
        document.getElementById('q-score').innerText = this.score;
        document.getElementById('q-progress-fill').style.width = '0%';
        
        this.aiSpeak("System ready. Analyzing biological proficiency...");
        
        setTimeout(() => this.renderQuestion(), 1500);
    },

    renderQuestion() {
        this.lockAnswers = false;
        const data = quizData[this.currentCategory];
        const q = data.questions[this.currentQuestionIndex];
        
        document.getElementById('q-scenario').innerText = q.scenario;
        
        const optsContainer = document.getElementById('q-options');
        optsContainer.innerHTML = '';
        
        q.options.forEach((optText, index) => {
            const btn = document.createElement('button');
            btn.className = 'q-option-btn';
            btn.innerText = optText;
            btn.onclick = () => this.handleAnswer(index, btn);
            optsContainer.appendChild(btn);
        });
        
        // Progress
        const progress = (this.currentQuestionIndex / data.questions.length) * 100;
        document.getElementById('q-progress-fill').style.width = progress + '%';
        
        this.aiSpeak("Awaiting user input...");
    },

    handleAnswer(selectedIndex, btnElement) {
        if (this.lockAnswers) return;
        this.lockAnswers = true;
        
        const data = quizData[this.currentCategory];
        const q = data.questions[this.currentQuestionIndex];
        
        const allBtns = document.querySelectorAll('.q-option-btn');
        
        if (selectedIndex === q.correct) {
            btnElement.classList.add('correct');
            this.score += 100;
            document.getElementById('q-score').innerText = this.score;
            this.aiSpeak(q.successMsg);
        } else {
            btnElement.classList.add('wrong');
            allBtns[q.correct].classList.add('correct'); // Show correct
            this.aiSpeak(q.failMsg);
        }
        
        // Progress update after answer
        const progress = ((this.currentQuestionIndex + 1) / data.questions.length) * 100;
        document.getElementById('q-progress-fill').style.width = progress + '%';
        
        setTimeout(() => {
            this.currentQuestionIndex++;
            if (this.currentQuestionIndex < data.questions.length) {
                this.renderQuestion();
            } else {
                this.showResults();
            }
        }, 2500);
    },

    showResults() {
        document.getElementById('quiz-active-overlay').classList.add('hidden');
        document.getElementById('quiz-result-overlay').classList.remove('hidden');
        
        const data = quizData[this.currentCategory];
        const totalPossible = data.questions.length * 100;
        const percentage = Math.round((this.score / totalPossible) * 100);
        
        document.getElementById('qr-score-val').innerText = percentage + '%';
        
        let rank = "Beginner Researcher";
        let feedback = "";
        
        if (percentage === 100) {
            rank = "Biotechnology Expert";
            feedback = "Kusursuz performans. Hücresel sistemler tam senkronizasyonda.";
        } else if (percentage >= 50) {
            rank = "Junior Biologist";
            feedback = "Kabul edilebilir analiz, ancak optimizasyon gerekiyor.";
        } else {
            rank = "Test Subject";
            feedback = "Sistem arızası! Laboratuvar eğitimine baştan başlanmalı.";
        }
        
        document.getElementById('qr-rank').innerText = rank;
        document.getElementById('qr-feedback').innerText = feedback;
        
        // Achievements
        const badgesContainer = document.getElementById('qr-badges');
        badgesContainer.innerHTML = '';
        if (percentage === 100) {
            const badge = document.createElement('div');
            badge.className = 'qr-badge';
            badge.innerHTML = data.achievement;
            badgesContainer.appendChild(badge);
        } else {
            badgesContainer.innerHTML = '<span style="color:var(--text-secondary);font-size:0.9rem;">Başarı kilidi açılamadı. 100% doğruluk gerekli.</span>';
        }
    },
    
    exitExam() {
        document.getElementById('quiz-active-overlay').classList.add('hidden');
    },
    
    closeResults() {
        document.getElementById('quiz-result-overlay').classList.add('hidden');
    },
    
    aiSpeak(text) {
        const msgBox = document.getElementById('q-ai-message');
        msgBox.style.opacity = 0;
        setTimeout(() => {
            msgBox.innerText = '> ' + text;
            msgBox.style.transition = 'opacity 0.5s';
            msgBox.style.opacity = 1;
        }, 300);
    }
};

window.QuizOS = QuizOS;

// ---- Quiz Laboratory Modal Toggle ----
window.toggleQuizModal = function(show) {
    const overlay = document.getElementById('quiz-laboratory-overlay');
    if (show) {
        overlay.classList.remove('hidden');
    } else {
        overlay.classList.add('hidden');
    }
};

// ---- Mobile Hamburger Menu Toggle ----
document.addEventListener('DOMContentLoaded', () => {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
        
        // Menüdeki bir linke tıklandığında menüyü kapat
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }
});

// ---- Cookie Policy Pop-up Logic ----
document.addEventListener('DOMContentLoaded', () => {
    const cookiePopup = document.getElementById('cookie-popup');
    
    // Check if user already made a choice
    if (!localStorage.getItem('bio_os_cookies_accepted') && cookiePopup) {
        // Show after a slight delay for better UX
        setTimeout(() => {
            cookiePopup.classList.add('show');
        }, 2000);
    }
});

window.acceptCookies = function() {
    localStorage.setItem('bio_os_cookies_accepted', 'true');
    const popup = document.getElementById('cookie-popup');
    if(popup) {
        popup.classList.remove('show');
    }
};

window.declineCookies = function() {
    localStorage.setItem('bio_os_cookies_accepted', 'declined');
    const popup = document.getElementById('cookie-popup');
    if(popup) {
        popup.classList.remove('show');
    }
};
