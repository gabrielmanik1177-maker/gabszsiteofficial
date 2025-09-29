// --- Kontrol Musik ---
function toggleMusic() {
    const music = document.getElementById('bgMusic');
    const toggleButton = document.getElementById('musicToggle');

    if (music.paused) {
        // Coba putar musik, tangani jika browser memblokir (autoplays)
        music.play().catch(error => {
            console.log("Autoplay diblokir. Pengguna harus berinteraksi dulu.");
        });
        toggleButton.innerHTML = '<i class="fas fa-volume-up"></i>';
        toggleButton.classList.add('active');
    } else {
        music.pause();
        toggleButton.innerHTML = '<i class="fas fa-volume-mute"></i>';
        toggleButton.classList.remove('active');
    }
}

// --- Animasi Typing Header ---
const taglineElement = document.getElementById('taglineText');
const taglineText = taglineElement.textContent;
taglineElement.textContent = ''; // Kosongkan teks awal

function typeWriter(text, i, fnCallback) {
    if (i < text.length) {
        taglineElement.textContent = text.substring(0, i + 1);
        setTimeout(function() {
            typeWriter(text, i + 1, fnCallback);
        }, 80); // Kecepatan ketik
    } else if (typeof fnCallback == 'function') {
        fnCallback();
    }
}

// Mulai animasi typing saat halaman dimuat
window.onload = function() {
    typeWriter(taglineText, 0, function() {
        // Callback setelah selesai, biarkan taglinenya tetap ada
    });
};
// ===========================================
// BAGIAN 4: FITUR BARU: NEON MOUSE TRAIL
// ===========================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Buat elemen dot dan tambahkan ke body
    const cursorDot = document.createElement('div');
    cursorDot.classList.add('cursor-dot');
    document.body.appendChild(cursorDot);

    // Variabel untuk melacak posisi mouse
    let mouseX = 0;
    let mouseY = 0;

    // 2. Event Listener untuk menangkap pergerakan mouse
    document.addEventListener('mousemove', (e) => {
        // Simpan posisi mouse terbaru
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // 3. Fungsi loop untuk menggerakkan dot secara halus
    function updateCursor() {
        // Smooth transition (lerp) untuk membuat pergerakan dot sedikit tertinggal dari mouse
        
        // Dapatkan posisi dot saat ini
        const currentX = parseFloat(cursorDot.style.left) || mouseX;
        const currentY = parseFloat(cursorDot.style.top) || mouseY;

        // Hitung posisi baru (misal, 20% menuju posisi mouse)
        const newX = currentX + (mouseX - currentX) * 0.2;
        const newY = currentY + (mouseY - currentY) * 0.2;

        // Terapkan posisi baru
        cursorDot.style.left = `${newX}px`;
        cursorDot.style.top = `${newY}px`;

        // Ulangi fungsi ini pada frame berikutnya
        requestAnimationFrame(updateCursor);
    }

    // Mulai loop animasi
    updateCursor();
});
// ===========================================
// BAGIAN 5: FITUR BARU: THE VIBE GUESS (TEBAK LAGU)
// ===========================================

const musicPlayer = document.getElementById('music-player');
const guessInput = document.getElementById('guess-input');
const submitBtn = document.getElementById('submit-guess-btn');
const feedbackMsg = document.getElementById('feedback-message');
const nextBtn = document.getElementById('next-vibe-btn');
const scoreTracker = document.getElementById('score-tracker');

// UI Start/Content
const startGameBtn = document.getElementById('start-game-btn');
const startScreen = document.getElementById('game-start-screen');
const gameContent = document.getElementById('game-content');
const questionNumberDisplay = document.getElementById('question-number');

let currentQuestion = 0; 
let correctGuesses = 0;
let totalAttempts = 0;
let timeoutId; 

// --- DATALIST LAGU (LAGU PERTAMA TIDAK PERLU DI SINI) ---
const songList = [
    // Data untuk Lagu 1 (multo.mp3) harus DITAMBAH MANUAL di awal sini untuk pengecekan jawaban:
    {
        answer: 'Multo', 
        artist: 'Cup of Joe' 
    }
    // Lanjutkan dengan Lagu ke-2, ke-3, dst. di sini:
    ,
    {
        // SOAL 2
        answer: 'The Man Who Cant Be Moved',
        artist: 'The Script'
    }
    // Lanjutkan dengan koma (,) jika ada soal berikutnya...
    ,
       {
        // SOAL 3
        answer: 'High School in Jakarta',
        artist: 'Niki'
    }
];

// 1. FUNGSI MEMULAI GAME (Dipanggil oleh Tombol Mulai)
function startGame() {
    // Animasi Halaman: Hilangkan start screen, tampilkan game content
    startScreen.classList.add('hidden');
    gameContent.classList.remove('hidden');
    
    // Reset dan mulai lagu pertama
    currentQuestion = 0; 
    totalAttempts = 0;
    correctGuesses = 0;
    scoreTracker.textContent = `Skor: 0 Benar dari 0 Total`;
    
    loadNewSong();
}

// 2. FUNGSI MEMUAT LAGU BARU
function loadNewSong() {
    clearTimeout(timeoutId); 

    // Cek apakah semua lagu sudah habis
    if (currentQuestion >= songList.length) {
        questionNumberDisplay.textContent = "GAME SELESAI!";
        feedbackMsg.textContent = `🎉 Selamat! Skor akhir kamu: ${correctGuesses} Benar dari ${totalAttempts} Total.`;
        submitBtn.classList.add('hidden');
        nextBtn.classList.add('hidden');
        guessInput.disabled = true;
        return;
    }

    const currentSongData = songList[currentQuestion]; // Ambil data untuk soal saat ini

    // Reset UI dan tampilkan nomor soal
    guessInput.value = '';
    feedbackMsg.textContent = '';
    feedbackMsg.className = '';
    submitBtn.classList.remove('hidden');
    nextBtn.classList.add('hidden');
    guessInput.disabled = false;
    
    // Update Nomor Soal
    questionNumberDisplay.textContent = `Nomor: ${currentQuestion + 1}`; 
    
    // Jika Soal > 1, kita harus ubah SRC musicPlayer dengan JS
    if (currentQuestion > 0) {
        musicPlayer.src = currentSongData.file;
        musicPlayer.load();
    } 
    // Autoplay, baik yang source-nya dari HTML (Lagu 1) atau dari JS (Lagu 2 dst.)
    musicPlayer.play().catch(error => {
        console.warn(`Autoplay gagal (Soal ${currentQuestion + 1}):`, error);
        feedbackMsg.textContent = "Gagal memutar musik. Cek folder musik/game/";
    });
    
    // Set 30 Detik Timer
    timeoutId = setTimeout(() => {
        if (!musicPlayer.paused) {
            musicPlayer.pause();
            if (guessInput.disabled === false) {
                 feedbackMsg.textContent = "Waktu habis! Silakan tebak atau lewati.";
            }
        }
    }, 30000); // 30 detik
}

// 3. FUNGSI CEK JAWABAN (Tidak berubah)
function checkGuess() {
    if (guessInput.disabled || guessInput.value.trim() === '') return; 

    const userAnswer = guessInput.value.trim().toLowerCase();
    const currentSong = songList[currentQuestion];
    
    totalAttempts++;
    guessInput.disabled = true;
    musicPlayer.pause(); 
    clearTimeout(timeoutId);
    
    const correctAnswers = [
        currentSong.answer.toLowerCase(), 
        currentSong.artist.toLowerCase()
    ];

    let isCorrect = correctAnswers.some(ans => userAnswer.includes(ans) && userAnswer.length > 3);
    
    if (isCorrect) {
        correctGuesses++;
        feedbackMsg.textContent = `✅ BENAR! Ini adalah ${currentSong.answer}.`;
        feedbackMsg.classList.add('feedback-correct');
    } else {
        feedbackMsg.textContent = `❌ SALAH. Vibe yang benar adalah ${currentSong.answer}.`;
        feedbackMsg.classList.add('feedback-wrong');
    }
    
    submitBtn.classList.add('hidden');
    nextBtn.classList.remove('hidden');

    scoreTracker.textContent = `Skor: ${correctGuesses} Benar dari ${totalAttempts} Total`;
}


// --- EVENT LISTENERS ---
startGameBtn.addEventListener('click', startGame);

submitBtn.addEventListener('click', checkGuess);
guessInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        checkGuess();
    }
});

nextBtn.addEventListener('click', () => {
    // Pindah ke soal berikutnya dan load
    currentQuestion++; 
    loadNewSong();
});