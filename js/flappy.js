//função que será usada pra criar elementos, assim aumentando nossa produtividade
function novoElemento(tagName, className){
    const element = document.createElement(tagName)
    element.className = className

    return element
}

//Metódo construtor
function Barreira(reversa = false){
    this.elemento = novoElemento('div', 'barreira')   
    
    const borda = novoElemento('div', 'borda')
    const corpo = novoElemento('div', 'corpo')
    
    // Texto dinâmico de despesas
    const texto = novoElemento('span', 'texto-gider')
    const giderler = ['BORÇ', 'VERGİ', 'FAİZ', 'KREDİ', 'FATURA'];
    texto.innerHTML = giderler[Math.floor(Math.random() * giderler.length)];
    corpo.appendChild(texto);

    this.elemento.appendChild(reversa ? corpo : borda)
    this.elemento.appendChild(reversa ? borda : corpo)

    //definir altura
    this.SetAltura = altura => corpo.style.height = `${altura}px`
}

function ParDeBarreiras(altura, abertura, PosicaoX){
    this.elemento = novoElemento('div', 'par-de-barreiras')
    
    this.superior = new Barreira(true) // barreira reversa
    this.inferior = new Barreira(false)

    this.elemento.appendChild(this.superior.elemento)
    this.elemento.appendChild(this.inferior.elemento)

    // Optional collectible logic
    this.item = null;
    if(Math.random() > 0.4) {
        const tipo = Math.random() > 0.5 ? 'kahve' : 'birikim';
        this.item = novoElemento('div', `collectible ${tipo}`);
        this.item.tipo = tipo;
        this.item.coletado = false;
        this.item.style.position = 'absolute';
        this.item.style.left = `-200px`; // Ortala - iki boru arası
        this.elemento.appendChild(this.item);
    }

    this.sortearAbertura = () => {
        const alturaSuperior = Math.random() * (altura - abertura - 60) + 30 // ensure minimum height
        const alturaInferior = altura - abertura - alturaSuperior
        this.superior.SetAltura(alturaSuperior)
        this.inferior.SetAltura(alturaInferior)

        // Reset item
        if(this.item) {
            this.item.style.bottom = `${Math.random() * (altura - 200) + 100}px`;
            this.item.style.display = 'flex';
            this.item.coletado = false;
        }
    }

    this.getX = () => parseInt(this.elemento.style.left.split('px')[0])
    this.setX = PosicaoX => this.elemento.style.left = `${PosicaoX}px`
    this.getLargura = () => this.elemento.clientWidth

    this.sortearAbertura()
    this.setX(PosicaoX)
}

function Barreiras(altura, largura, abertura, espaco, notificarPonto){
    //Pares de barreiras
    this.pares = [
        new ParDeBarreiras(altura, abertura, largura),
        new ParDeBarreiras(altura, abertura, largura + espaco),
        new ParDeBarreiras(altura, abertura, largura + espaco * 2),
        new ParDeBarreiras(altura, abertura, largura + espaco * 3)
    ]

    // quantos pixels será o deslocamento das animações
    const deslocamento = 5 // made slightly faster for fun factor
    this.animar = () => {
        this.pares.forEach(par => {
            par.setX(par.getX() - deslocamento)

            //quando o elemento sair da área do jogo
            if(par.getX() < -par.getLargura()){
                par.setX(par.getX() + espaco * this.pares.length)
                par.sortearAbertura() //Sortear abertura das novas barreiras
            }

            const meio = largura / 2
            const cruzouOMeio = par.getX() + deslocamento >= meio 
                && par.getX() < meio
            if(cruzouOMeio) notificarPonto()
        })
    }
}

function Passaro(alturaJogo){
    let voando = false

    this.elemento = novoElemento('div', 'passaro')

    this.getY = () => parseInt(this.elemento.style.bottom.split('px')[0]) || alturaJogo / 2
    this.setY = y => this.elemento.style.bottom = `${y}px`
    
    window.onkeydown = evento => { if(evento.code === 'Space' || evento.code === 'ArrowUp') voando = true }
    window.onkeyup = evento => { if(evento.code === 'Space' || evento.code === 'ArrowUp') voando = false }
    
    // Sadece oyun alanı içinde tıklandığında uçsun
    const gameArea = document.querySelector('[wm-flappy]');
    gameArea.onmousedown = () => voando = true;
    gameArea.onmouseup = () => voando = false;
    gameArea.ontouchstart = () => voando = true;
    gameArea.ontouchend = () => voando = false;

    this.animar = () => {
        const novoY = this.getY() + (voando ? 8 : -6)
        const alturaMaxima = alturaJogo - this.elemento.clientHeight

        if(novoY <= 0){
            this.setY(0)
        }else if(novoY >= alturaMaxima){
            this.setY(alturaMaxima)
        }else{
            this.setY(novoY)
        }
    }

    this.setY(alturaJogo / 2)
}

function Progresso() {
    this.elemento = novoElemento('div', 'progresso')
    this.atualizarGorsel = (bakiye, gun) => {
        this.elemento.innerHTML = `<div>Gün: ${gun}</div><div>Bakiye: <span>₺ ${bakiye.toLocaleString('tr-TR', {maximumFractionDigits:0})}</span></div>`
    }
    this.atualizarGorsel(0, 0)
}

function estaoSobrepostos(elementoA, elementoB){
    const a = elementoA.getBoundingClientRect()
    const b = elementoB.getBoundingClientRect()

    const horizontal = a.left + a.width >= b.left
        && b.left + b.width >= a.left
    const vertical = a.top + a.height >= b.top
        && b.top + b.height >= a.top
    return horizontal && vertical
}

function colidiuEItens(passaro, barreiras, onColeta){
    let colidiu = false
    barreiras.pares.forEach(ParDeBarreiras => {
        if(!colidiu){
            const superior = ParDeBarreiras.superior.elemento
            const inferior = ParDeBarreiras.inferior.elemento
            colidiu = estaoSobrepostos(passaro.elemento, superior)
                || estaoSobrepostos(passaro.elemento, inferior)
        }
        
        // Item collision
        if (ParDeBarreiras.item && !ParDeBarreiras.item.coletado) {
            if (estaoSobrepostos(passaro.elemento, ParDeBarreiras.item)) {
                ParDeBarreiras.item.coletado = true;
                ParDeBarreiras.item.style.display = 'none';
                onColeta(ParDeBarreiras.item.tipo);
            }
        }
    })
    return colidiu
}

function FlappyBird(hedefUrun, aylikGelir, hedefUcret){
    let pontos = 0 // Gün (Day)
    let ekstraGelir = 0;
    let ekstraGider = 0;
    const gunlukGelir = aylikGelir / 30;

    const areaDoJogo = document.querySelector('[wm-flappy]')
    areaDoJogo.innerHTML = ''; // Clear previous elements if any

    const altura = areaDoJogo.clientHeight
    const largura = areaDoJogo.clientWidth

    const progresso = new Progresso()
    
    const atualizarBakiye = () => {
        const bakiye = (pontos * gunlukGelir) + ekstraGelir - ekstraGider;
        progresso.atualizarGorsel(bakiye, pontos);
    }
    
    const onColeta = (tipo) => {
        const giderKatsayisi = 120; // 1 kahve 120 tl
        const gelirKatsayisi = 500; // 1 birikim 500 tl

        if(tipo === 'kahve') ekstraGider += giderKatsayisi;
        if(tipo === 'birikim') ekstraGelir += gelirKatsayisi;
        atualizarBakiye();
        
        // Visual feedback
        const fl = novoElemento('div', `floating-text ${tipo === 'kahve'? 'red':'green'}`);
        fl.innerHTML = tipo === 'kahve' ? `-₺${giderKatsayisi}` : `+₺${gelirKatsayisi}`;
        fl.style.left = passaro.getX() + 50 + 'px';
        fl.style.bottom = passaro.getY() + 50 + 'px';
        areaDoJogo.appendChild(fl);
        setTimeout(() => areaDoJogo.removeChild(fl), 1000);
    }

    const barreiras = new Barreiras(altura, largura, 220, 400,
        () => {
            pontos++; // Passes a barrier = +1 Day
            atualizarBakiye();
        })
        
    const passaro = new Passaro(altura)

    areaDoJogo.appendChild(progresso.elemento)
    areaDoJogo.appendChild(passaro.elemento)
    barreiras.pares.forEach(par => areaDoJogo.appendChild(par.elemento))

    this.start = () => {
        //loop do jogo
        const temporizador = setInterval(() => {
            barreiras.animar()
            passaro.animar()

            if(colidiuEItens(passaro, barreiras, onColeta)){
                clearInterval(temporizador)
                const bakiye = (pontos * gunlukGelir) + ekstraGelir - ekstraGider;
                popUpGameOver(pontos, bakiye, hedefUrun, aylikGelir, hedefUcret, ekstraGider, ekstraGelir)
            }
        }, 20)
    }
}

let game = document.querySelector('[wm-flappy]')

function popUpGameOver(gunBitti, bakiye, hedefUrun, aylikGelir, hedefUcret, gider, gelir){
    const gunlukOrtalama = bakiye / (gunBitti || 1);
    
    let mesaj = "";
    if (bakiye >= hedefUcret) {
        mesaj = `Tebrikler! ${gunBitti} günde hedefine ulaştın ve <b>${hedefUrun}</b> aldın!<br><span class="highlight">Bakiye: ₺ ${bakiye.toLocaleString('tr-TR', {maximumFractionDigits:0})}</span>`;
    } else {
        if (gunlukOrtalama <= 0) {
            mesaj = `İflas Ettin! Sadece ${gunBitti} gün dayanabildin.<br>Gereksiz lüks harcamaların (Kahve vs): ${gider} ₺<br>Bu gidişle <b>${hedefUrun}</b> alman imkansız...`;
        } else {
            const kalanGun = Math.ceil((hedefUcret - bakiye) / gunlukOrtalama);
            mesaj = `Oyun Bitti! ${gunBitti} gün hayatta kaldın.<br>
            <span class="highlight">Bakiye: ₺ ${bakiye.toLocaleString('tr-TR', {maximumFractionDigits:0})}</span>
            <span class="highlight red" style="font-size:1.5rem">Hedefe Kalan: ₺ ${(hedefUcret - bakiye).toLocaleString('tr-TR', {maximumFractionDigits:0})}</span>
            Mevcut tasarruf alışkanlıklarınla ortalama net gelirin: ${gunlukOrtalama.toLocaleString('tr-TR', {maximumFractionDigits:0})} ₺ / gün.<br>
            <b>${hedefUrun}</b> alabilmen için bu şekilde tam <b style="color:#fbbf24">${kalanGun}</b> gün daha yaşaman gerekli!`;
        }
    }

    game.insertAdjacentHTML('afterend', 
    `<div class="gameOver" style="width:750px">
        <h1>${mesaj}</h1>
        <div class="jogarNovamente">
            <a href="javascript:window.location.reload();">Tekrar Dene</a>
        </div>
    </div>`)
}

// Event listener for starting game via modal
document.getElementById('btnBasla').addEventListener('click', () => {
    const hedefUrun = document.getElementById('hedefUrun').value || 'Hedef';
    const aylikGelir = parseFloat(document.getElementById('aylikGelir').value) || 30000;
    const hedefUcret = parseFloat(document.getElementById('hedefUcret').value) || 500000;
    
    document.getElementById('introModal').style.display = 'none';
    
    // Temizle ve Başla
    document.querySelectorAll('.gameOver').forEach(e => e.remove());
    new FlappyBird(hedefUrun, aylikGelir, hedefUcret).start();
});