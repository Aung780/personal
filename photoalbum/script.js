// ============================================================
//  GRID FILTER SELECTION SYSTEM (UPGRADED FOR CARD DECK)
// ============================================================
function filterSelection(category, clickedBtn) {
    let cards = document.getElementsByClassName("photo-card");
    let btns  = document.getElementsByClassName("filter-btn");

    for (let btn of btns) btn.classList.remove("active");
    if (clickedBtn) clickedBtn.classList.add("active");

    for (let i = 0; i < cards.length; i++) {
        let card = cards[i];
        if (card.classList.contains("secret-letter-card")) continue;

        if (category === "all" || card.classList.contains(category)) {
            card.style.display = "block";
            card.removeAttribute("data-swiped");
            
            void card.offsetWidth; 
            card.classList.add("deck-ready");

            let stamps = card.querySelectorAll(".swipe-stamp");
            stamps.forEach(s => s.style.opacity = 0);
        } else {
            card.style.display = "none";
            card.classList.remove("deck-ready");
        }
    }

    updateStackLayout();
}

// ============================================================
//  DYNAMIC STACK LAYOUT DEPTH CALCULATOR ENGINE
// ============================================================
function updateStackLayout() {
    let cards = document.getElementsByClassName("photo-card");
    let visibleIndex = 0;

    for (let i = 0; i < cards.length; i++) {
        let card = cards[i];
        if (card.classList.contains("secret-letter-card")) continue;

        if (card.style.display !== "none" && card.dataset.swiped !== "true") {
            if (visibleIndex < 3) {
                card.style.zIndex = 100 - visibleIndex;
                
                let targetY = visibleIndex * -12; 
                let targetScale = 1 - (visibleIndex * 0.04);
                
                card.style.transform = `translateY(${targetY}px) scale(${targetScale})`;
                card.style.opacity = "1";
                card.style.pointerEvents = visibleIndex === 0 ? "auto" : "none"; 
            } else {
                card.style.opacity = "0";
                card.style.pointerEvents = "none";
                card.style.transform = `translateY(-36px) scale(0.88)`;
            }
            visibleIndex++;
        }
    }
}

// ============================================================
//  BACKGROUND MUSIC TOGGLE SYSTEM
// ============================================================
function toggleMusic() {
    let music = document.getElementById("bg-music");
    let btn   = document.getElementById("music-toggle");

    if (music.paused) {
        music.play();
        btn.innerHTML = "⏸️ Pause Music";
    } else {
        music.pause();
        btn.innerHTML = "🎵 Play Music";
    }
}

// ============================================================
//  POP-UP LIGHTBOX CONTROLLER
// ============================================================
document.addEventListener("DOMContentLoaded", function () {
    let cards = document.getElementsByClassName("photo-card");

    for (let card of cards) {
        if (card.classList.contains("secret-letter-card")) continue;

        card.addEventListener("click", function () {
            if (this.dataset.swiped === "true") return;

            let imgSrc    = this.querySelector(".image-container img").src;
            let titleText = this.querySelector(".note-area h3").innerText;
            let noteText  = this.querySelector(".note-area p").innerText;

            let lightbox        = document.getElementById("lightbox");
            let lightboxImg     = document.getElementById("lightbox-img");
            let lightboxCaption = document.getElementById("lightbox-caption");

            lightboxImg.src = imgSrc;
            lightboxCaption.innerHTML = `
                <strong style="font-size: 1.5rem; color: #ffcad4;">${titleText}</strong><br>
                <span style="font-size: 1rem; opacity: 0.9;">${noteText}</span>
            `;
            lightbox.style.display = "flex";
        });
        
        if (card.style.display !== "none") {
            card.classList.add("deck-ready");
        }
    }

    initSwipeSystem();
});

function closeLightbox() {
    document.getElementById("lightbox").style.display = "none";
}

// ============================================================
//  SECRET LOVE LETTER DYNAMIC ENGINE
// ============================================================
let letterOpened = false;

function revealLetter() {
    if (letterOpened) return;
    letterOpened = true;

    let statusText           = document.getElementById("letter-status");
    let secretTextContainer  = document.getElementById("secret-text");

    statusText.style.display          = "none";
    secretTextContainer.style.display = "block";

    let message = "Ma yay,\n\nBirthday twy atutu phyat kyaw lr dr 6yrs tg shi twrr p nw. Thank you for filling my life with absolute joy, laughter, and beautiful memories. Let's keep writing our story together for another 1,000 years. Happy 27th Birthday! ❤️";

    let index = 0;

    function typeWriter() {
        if (index < message.length) {
            let char = message.charAt(index);
            if (char === "\n") {
                secretTextContainer.innerHTML += "<br>";
            } else {
                secretTextContainer.innerHTML += char;
            }
            index++;
            setTimeout(typeWriter, 40); 
        }
    }

    typeWriter();
}

// ============================================================
//  SWIPE GESTURE ENGINE SYSTEM
// ============================================================
function initSwipeSystem() {
    const SWIPE_THRESHOLD = 90;   
    const TILT_FACTOR     = 0.08; 

    let cards = document.getElementsByClassName("photo-card");

    for (let card of cards) {
        if (card.classList.contains("secret-letter-card")) continue;
        attachSwipe(card, SWIPE_THRESHOLD, TILT_FACTOR);
    }
    
    updateStackLayout();
}

function attachSwipe(card, SWIPE_THRESHOLD, TILT_FACTOR) {
    let loveStamp = createStamp("❤️ LOVE", "love");
    let skipStamp = createStamp("SKIP ➡️", "skip");
    card.appendChild(loveStamp);
    card.appendChild(skipStamp);

    let startX = 0, startY = 0;
    let dx = 0,     dy = 0;
    let isDragging = false;

    card.addEventListener("pointerdown", onStart);

    function onStart(e) {
        if (e.button && e.button !== 0) return;

        startX     = e.clientX;
        startY     = e.clientY;
        dx         = 0;
        dy         = 0;
        isDragging = false;

        card.style.transition = "none";
        card.setPointerCapture(e.pointerId);

        card.addEventListener("pointermove",   onMove);
        card.addEventListener("pointerup",     onEnd);
        card.addEventListener("pointercancel", onEnd);
    }

    function onMove(e) {
        dx = e.clientX - startX;
        dy = e.clientY - startY;

        if (!isDragging && Math.abs(dx) < 8 && Math.abs(dy) < 8) return;

        if (!isDragging) {
            isDragging = true;
            card.classList.add("is-dragging");
        }

        card.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx * TILT_FACTOR}deg)`;

        let progress = Math.min(Math.abs(dx) / SWIPE_THRESHOLD, 1);
        loveStamp.style.opacity = dx > 0 ? progress : 0;
        skipStamp.style.opacity = dx < 0 ? progress : 0;
    }

    function onEnd(e) {
        card.removeEventListener("pointermove",   onMove);
        card.removeEventListener("pointerup",     onEnd);
        card.removeEventListener("pointercancel", onEnd);
        card.classList.remove("is-dragging");

        if (!isDragging) return;

        if (Math.abs(dx) >= SWIPE_THRESHOLD) {
            let dir = dx > 0 ? 1 : -1;

            card.style.transition = "transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.3s ease";
            card.style.transform  = `translate(${dir * 140}vw, ${dy}px) rotate(${dir * 35}deg)`;
            card.style.opacity    = "0";
            card.dataset.swiped   = "true";

            card.addEventListener("click", suppressClick, { capture: true, once: true });

            setTimeout(function() {
                updateStackLayout();
            }, 60);

            card.addEventListener("transitionend", () => {
                card.style.display = "none";
            }, { once: true });

        } else {
            card.style.transition = "transform 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
            card.style.transform  = "";
            loveStamp.style.opacity = 0;
            skipStamp.style.opacity = 0;
        }
    }

    function suppressClick(e) {
        e.stopPropagation();
        e.preventDefault();
    }
}

function createStamp(text, type) {
    let stamp       = document.createElement("div");
    stamp.innerText = text;
    stamp.className = "swipe-stamp " + type;
    return stamp;
}