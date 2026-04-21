let loggedInUserKelas = ''; // Variabel global untuk menyimpan kelas pengguna
let lastSearchMatpel = '';
let lastSearchBab = '';
let lastSearchSubBab = '';
let userScore = 0; // NEW: Global variable for user score

// NEW: Avatar data
const availableAvatars = [
    { id: 'default', src: 'https://cdn-icons-png.flaticon.com/512/3061/3061341.png', name: 'Anak Kecil', price: 0, isOwned: true }, // Default child avatar
    // Human Faces - Professions
    { id: 'male_doctor', src: 'https://cdn-icons-png.flaticon.com/512/3011/3011270.png', name: 'Dokter Pria', price: 50 },
    { id: 'female_doctor', src: 'https://cdn-icons-png.flaticon.com/512/3011/3011283.png', name: 'Dokter Wanita', price: 50 },
    { id: 'male_teacher', src: 'https://cdn-icons-png.flaticon.com/512/3011/3011311.png', name: 'Guru Pria', price: 50 },
    { id: 'female_teacher', src: 'https://cdn-icons-png.flaticon.com/512/3011/3011303.png', name: 'Guru Wanita', price: 50 },
    { id: 'male_engineer', src: 'https://cdn-icons-png.flaticon.com/512/3011/3011278.png', name: 'Insinyur Pria', price: 50 },
    { id: 'female_engineer', src: 'https://cdn-icons-png.flaticon.com/512/3011/3011291.png', name: 'Insinyur Wanita', price: 50 },
    { id: 'male_chef', src: 'https://cdn-icons-png.flaticon.com/512/3011/3011295.png', name: 'Koki Pria', price: 50 },
    { id: 'female_chef', src: 'https://cdn-icons-png.flaticon.com/512/3011/3011287.png', name: 'Koki Wanita', price: 50 },
    { id: 'male_police', src: 'https://cdn-icons-png.flaticon.com/512/3011/3011316.png', name: 'Polisi Pria', price: 50 },
    { id: 'female_police', src: 'https://cdn-icons-png.flaticon.com/512/3011/3011300.png', name: 'Polisi Wanita', price: 50 },
    // Cartoon Animal Heads (Example)
    { id: 'lion_head', src: 'https://cdn-icons-png.flaticon.com/512/194/194098.png', name: 'Kepala Singa', price: 50 },
    { id: 'tiger_head', src: 'https://cdn-icons-png.flaticon.com/512/3263/3263914.png', name: 'Kepala Harimau', price: 50 },
    // Superhero Heads (Example)
    { id: 'superhero_male', src: 'https://cdn-icons-png.flaticon.com/512/1071/1071660.png', name: 'Superhero Pria', price: 50 },
    { id: 'superhero_female', src: 'https://cdn-icons-png.flaticon.com/512/1071/1071666.png', name: 'Superhero Wanita', price: 50 },
    { id: 'iron_man_face', src: 'https://cdn-icons-png.flaticon.com/512/1054/1054238.png', name: 'Iron Man', price: 50 },
    { id: 'spiderman', src: 'https://cdn-icons-png.flaticon.com/512/220/220261.png', name: 'Spider-Man', price: 50 },
    { id: 'hulk', src: 'https://cdn-icons-png.flaticon.com/512/1071/1071667.png', name: 'Hulk', price: 50 }
];
let activeAvatar = availableAvatars[0].id; // Default active avatar
let ownedAvatars = [availableAvatars[0].id]; // User initially owns the default avatar

// Global variable to store the generated quiz questions and correct answers
let currentQuiz = [];
let userAnswers = [];
let auditorySummaryContent = ""; // Store auditory summary to use for quiz generation
const GEMINI_API_KEY = 'AIzaSyCV47zkerWXYb_JZq8B9sOOTsKPe9rHX3A'; // Kunci API Gemini Global
const GEMINI_MODEL = 'gemini-2.5-flash'; // Model stabil di tahun 2026
const MISTRAL_API_KEY = 'IIXbpdTj54JALCu5ETTqBNsbupeyqtFt'; // Kunci API Mistral AI
const MISTRAL_MODEL = 'mistral-large-latest'; // Model Mistral Utama



// Function to update user info displays
function updateUserInfoDisplays(username, kelas, sekolah) {
    document.getElementById('userNameDisplay').textContent = username;
    document.getElementById('dashboardUserNameDisplay').textContent = username;
    document.querySelectorAll('.logged-in-username-display').forEach(el => el.textContent = username);
    document.querySelectorAll('.logged-in-kelas-display').forEach(el => el.textContent = kelas);
    // NEW: Update score display
    document.getElementById('userScoreDisplay').textContent = userScore;
    document.getElementById('userScoreDisplayResults').textContent = userScore;
    document.querySelectorAll('.logged-in-sekolah-display').forEach(el => el.textContent = sekolah);

    // NEW: Update avatar display
    const currentAvatar = availableAvatars.find(avatar => avatar.id === activeAvatar);
    if (currentAvatar) {
        document.getElementById('userAvatarDisplayDashboard').src = currentAvatar.src;
        document.getElementById('userAvatarDisplayResults').src = currentAvatar.src;
    }
    loggedInUserKelas = kelas; // Store user's class globally
}

document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const kelas = document.getElementById('kelas').value.trim();
    const sekolah = document.getElementById('sekolah').value.trim(); // Ambil nilai sekolah
    
    if (!username) {
        alert('Username harus diisi');
        return;
    }
    
    if (!kelas) {
        alert('Kelas harus diisi');
        return;
    }
    
    // Save login info to localStorage
    localStorage.setItem('loggedInUsername', username);
    localStorage.setItem('loggedInKelas', kelas);
    localStorage.setItem('loggedInSekolah', sekolah); // Simpan sekolah ke localStorage

    // Update user info displays
    updateUserInfoDisplays(username, kelas, sekolah); // Kirim sekolah ke fungsi display

    console.log(`Login attempt with username: ${username}, kelas: ${kelas}, sekolah: ${sekolah}`);
    
    // Show loading state
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = 'Memproses...';
    
    // URL Web App Apps Script Anda yang telah disalin
    const APPS_SCRIPT_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbx1V0I6ptjeOjFfwTi73i_3CoyAPbvgKnOQPR3vw3TzQO7F9j1lHP_w_muA2rFSZ6lD2A/exec'; 

    try {
        const response = await fetch(APPS_SCRIPT_WEB_APP_URL, {
            method: 'POST',
            mode: 'no-cors', // Penting untuk Apps Script Web App
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                username: username,
                kelas: kelas,
                sekolah: sekolah
            }).toString()
        });
        // Tidak perlu memproses response jika mode 'no-cors'
        console.log("Data dikirim ke Spreadsheet.");
    } catch (error) {
        console.error("Error mengirim data ke Apps Script:", error);
    }

    document.getElementById('welcomePopup').classList.remove('hidden');
    document.querySelector('.login-wrapper').classList.add('hidden'); // Hide login section wrapper
    btn.disabled = false;
    btn.innerHTML = 'Masuk';
});

document.getElementById('startButton').addEventListener('click', function() {
    document.getElementById('welcomePopup').classList.add('hidden');
    document.querySelector('.dashboard-wrapper').classList.remove('hidden'); // Show dashboard section wrapper
});

// Logout function
document.querySelectorAll('.logout-btn').forEach(button => {
    button.addEventListener('click', function() {
        localStorage.removeItem('loggedInUsername');
        localStorage.removeItem('loggedInKelas');
        // Hide all sections and show login section
        document.querySelector('.dashboard-wrapper').classList.add('hidden');
        document.querySelector('.results-wrapper').classList.add('hidden');
        document.querySelector('.login-wrapper').classList.remove('hidden');
    });
});

// Initial state: check login on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    const savedUsername = localStorage.getItem('loggedInUsername');
    const savedKelas = localStorage.getItem('loggedInKelas');
    const savedSekolah = localStorage.getItem('loggedInSekolah'); // Ambil sekolah dari localStorage
    const savedScore = localStorage.getItem('userScore'); // NEW: Get score from localStorage
    const savedActiveAvatar = localStorage.getItem('activeAvatar'); // NEW: Get active avatar from localStorage
    const savedOwnedAvatars = localStorage.getItem('ownedAvatars'); // NEW: Get owned avatars from localStorage

    if (savedScore) {
        userScore = parseInt(savedScore); // NEW: Parse saved score
    }
    if (savedActiveAvatar) {
        activeAvatar = savedActiveAvatar;
    }
    if (savedOwnedAvatars) {
        ownedAvatars = JSON.parse(savedOwnedAvatars);
    }

    if (savedUsername && savedKelas && savedSekolah) {
        updateUserInfoDisplays(savedUsername, savedKelas, savedSekolah);
        document.querySelector('.login-wrapper').classList.add('hidden');
        document.querySelector('.dashboard-wrapper').classList.remove('hidden');
        document.getElementById('welcomePopup').classList.add('hidden'); // Ensure welcome popup is hidden if directly to dashboard
    } else {
        // Ensure login section is visible by default on page load if not logged in
        document.querySelector('.login-wrapper').classList.remove('hidden');
        document.querySelector('.dashboard-wrapper').classList.add('hidden');
        document.getElementById('welcomePopup').classList.add('hidden');
    }
});

document.getElementById('dashboardForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const matpel = document.getElementById('matpel').value.trim();
    const bab = document.getElementById('bab').value.trim();
    const subBab = document.getElementById('subBab').value.trim();

    if (!matpel || !bab || !subBab) {
        alert('Mohon lengkapi semua bidang: Mata Pelajaran, Bab, dan Sub-bab.');
        return;
    }

    // Display query in results section
    document.getElementById('resultsMatpel').textContent = matpel;
    document.getElementById('resultsBab').textContent = bab;
    document.getElementById('resultsSubBab').textContent = subBab;

    // Store last search parameters globally
    lastSearchMatpel = matpel;
    lastSearchBab = bab;
    lastSearchSubBab = subBab;

    // Show loading state in results section
    const resultsSection = document.querySelector('.results-wrapper'); 
    
    // Hide all tab contents and show loading spinner
    document.getElementById('auditoryContent').classList.add('hidden');
    document.getElementById('visualContent').classList.add('hidden');
    document.getElementById('kinestheticContent').classList.add('hidden');
    document.getElementById('gameAsikContent').classList.add('hidden'); // Hide Game Asik content
    document.getElementById('loadingSpinner').classList.remove('hidden');
    
    // Hide quiz related elements
    document.getElementById('quizLoadingSpinner').classList.add('hidden');
    document.getElementById('quizContainer').classList.add('hidden');
    document.getElementById('quizResults').classList.add('hidden');
    document.getElementById('submitQuizBtn').classList.add('hidden');
    document.getElementById('generateQuizBtn').classList.add('hidden');


    document.querySelector('.dashboard-wrapper').classList.add('hidden'); 
    resultsSection.classList.remove('hidden');

    // AI Selection
    const aiProvider = document.getElementById('aiProvider').value;
    
    // Unified AI Call Logic
    try {
        let response;
        if (aiProvider === 'mistral') {
            const MISTRAL_PROMPT = `Tolong buatkan rangkuman materi pelajaran untuk anak Sekolah Dasar (SD) kelas ${loggedInUserKelas}. Mata pelajarannya adalah '${matpel}', babnya tentang '${bab}', dan fokus pada sub-bab '${subBab}'. Jelaskan dengan bahasa yang sangat sederhana, ceria, dan mudah dipahami oleh anak SD. Gunakan contoh-contoh yang dekat dengan dunia anak-anak. Hindari istilah teknis yang sulit. Tulis sebagai teks biasa tanpa format khusus seperti markdown (tanpa tanda #, *, atau **).`;
            
            response = await fetch('https://api.mistral.ai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${MISTRAL_API_KEY}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    model: MISTRAL_MODEL,
                    messages: [{ role: 'user', content: MISTRAL_PROMPT }]
                })
            });
        } else {
            const GEMINI_PROMPT = `Tolong buatkan rangkuman materi pelajaran untuk anak Sekolah Dasar (SD) kelas ${loggedInUserKelas}. Mata pelajarannya adalah '${matpel}', babnya tentang '${bab}', dan fokus pada sub-bab '${subBab}'. Jelaskan dengan bahasa yang sangat sederhana, ceria, dan mudah dipahami oleh anak SD. Gunakan contoh-contoh yang dekat dengan dunia anak-anak. Hindari istilah teknis yang sulit. Tulis sebagai teks biasa tanpa format khusus seperti markdown (tanpa tanda #, *, atau **).`;
            
            response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: GEMINI_PROMPT }] }] })
            });
        }

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        let auditorySummary = "Maaf, AI tidak dapat menghasilkan rangkuman saat ini.";

        if (aiProvider === 'mistral') {
            if (data.choices && data.choices[0] && data.choices[0].message) {
                auditorySummary = data.choices[0].message.content;
            }
        } else {
            if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts[0]) {
                auditorySummary = data.candidates[0].content.parts[0].text;
            }
        }

        // Clean up markdown remnants
        auditorySummary = auditorySummary
            .replace(/^###\s?/gm, '')
            .replace(/^##\s?/gm, '')
            .replace(/^#\s?/gm, '')
            .replace(/(\**|__)(.*?)\1/g, '$2')
            .replace(/(\*)_(.*?)\1/g, '$2')
            .replace(/^\s*[\*-\+]\s/gm, '')
            .trim();

        // Add score if AI search is successful
        userScore += 100;
        localStorage.setItem('userScore', userScore);
        document.getElementById('userScoreDisplay').textContent = userScore;
        document.getElementById('userScoreDisplayResults').textContent = userScore;
        
        auditorySummaryContent = auditorySummary; 

        // Hide loading spinner
        document.getElementById('loadingSpinner').classList.add('hidden');
        // Update auditory content
        document.getElementById('auditorySummary').textContent = auditorySummary;
        // Update Game Asik summary display
        document.getElementById('gameAsikSummaryDisplay').textContent = auditorySummary;
        document.getElementById('generateQuizBtn').classList.remove('hidden'); 

        // Fetch and display YouTube videos
        const youtubeSearchQuery = `${loggedInUserKelas} SD ${matpel} ${bab} ${subBab}`;
        await fetchAndDisplayYouTubeVideos(youtubeSearchQuery);
        
        // Activate default tab (Auditory) and show its content
        document.getElementById('auditoryTab').click();

    } catch (error) {
        console.error("Error fetching AI:", error);
        document.getElementById('loadingSpinner').classList.add('hidden');
        document.getElementById('auditoryContent').classList.remove('hidden'); 
        document.getElementById('auditorySummary').innerHTML = `
            <h3 class="text-2xl font-bold text-gray-800 mb-4">Error</h3>
            <p class="text-red-500">Terjadi kesalahan saat mengambil data dari AI (${aiProvider.toUpperCase()}). Silakan coba lagi atau pilih AI lain.</p>
        `;
    }
});

// Fungsi untuk mengambil dan menampilkan video YouTube
async function fetchAndDisplayYouTubeVideos(query) {
    const YOUTUBE_API_KEY = 'AIzaSyCQGEOawAeTTC-SdQI9DTQydWDV2ZOZF48'; // Ganti dengan Kunci API YouTube Anda
    const youtubeResultsContainer = document.getElementById('youtubeResultsContainer');
    const youtubeError = document.getElementById('youtubeError');

    youtubeResultsContainer.innerHTML = ''; // Bersihkan hasil sebelumnya
    youtubeError.classList.add('hidden'); // Sembunyikan pesan error

    if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === 'YOUR_YOUTUBE_API_KEY_HERE') {
        youtubeResultsContainer.innerHTML = '<p class="text-orange-500">Harap masukkan Kunci API YouTube Anda di JavaScript.</p>';
        return;
    }

    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=6&key=${YOUTUBE_API_KEY}`;

    try {
        const response = await fetch(searchUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();

        if (data.items && data.items.length > 0) {
            data.items.forEach(item => {
                const videoId = item.id.videoId;
                const title = item.snippet.title;
                const thumbnailUrl = item.snippet.thumbnails.high.url;

                const videoElement = document.createElement('div');
                videoElement.className = 'relative overflow-hidden rounded-lg shadow-md';
                videoElement.style.paddingTop = '56.25%'; // Maintain aspect ratio for iframe
                videoElement.innerHTML = `
                    <iframe
                        class="absolute top-0 left-0 w-full h-full"
                        src="https://www.youtube.com/embed/${videoId}?rel=0"
                        frameborder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowfullscreen
                    ></iframe>
                    <p class="text-sm font-semibold mt-2 text-gray-700">${title}</p>
                `;
                youtubeResultsContainer.appendChild(videoElement);
            });
        } else {
            youtubeResultsContainer.innerHTML = '<p class="text-gray-600">Tidak ada video yang ditemukan untuk pencarian ini.</p>';
        }

    } catch (error) {
        console.error("Error fetching YouTube API:", error);
        youtubeError.classList.remove('hidden');
    }
}

// Tab switching logic (UPDATE THIS SECTION)
const tabs = document.querySelectorAll('#auditoryTab, #visualTab, #kinestheticTab, #gameAsikTab, #kugapaiCitaMadiunTab'); // Tambahkan #gameAsikTab
const contents = document.querySelectorAll('#auditoryContent, #visualContent, #kinestheticContent, #gameAsikContent, #kugapaiCitaMadiunContent'); // Tambahkan #gameAsikContent

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('border-blue-500', 'text-blue-600', 'border-transparent', 'text-gray-500', 'hover:text-gray-700', 'hover:border-gray-300'));
        tabs.forEach(t => t.classList.add('border-transparent', 'text-gray-500', 'hover:text-gray-700', 'hover:border-gray-300'));

        tab.classList.remove('border-transparent', 'text-gray-500', 'hover:text-gray-700', 'hover:border-gray-300');
        tab.classList.add('border-blue-500', 'text-blue-600');

        // NEW: Add score when a content tab is clicked
        userScore += 5; // Example: Add 5 points for clicking a tab
        localStorage.setItem('userScore', userScore);
        document.getElementById('userScoreDisplay').textContent = userScore;
        document.getElementById('userScoreDisplayResults').textContent = userScore;

        contents.forEach(content => content.classList.add('hidden'));
        const activeContent = document.getElementById(tab.id.replace('Tab', 'Content'));
        activeContent.classList.remove('hidden');

        if (tab.id === 'kinestheticTab') {
            if (lastSearchMatpel || loggedInUserKelas) {
                // Update filter buttons based on search query
                updateKinestheticFilterButtons(lastSearchMatpel, loggedInUserKelas);
                // Filter games based on search query AND subBab
                filterGame(lastSearchMatpel, loggedInUserKelas, lastSearchSubBab);
            } else {
                resetGame(); 
            }
        }
        // NEW: If Game Asik tab is clicked, ensure summary is displayed and generate button is shown
        if (tab.id === 'gameAsikTab') {
            document.getElementById('gameAsikSummaryDisplay').textContent = auditorySummaryContent;
            if (auditorySummaryContent) {
                 document.getElementById('generateQuizBtn').classList.remove('hidden');
            } else {
                document.getElementById('generateQuizBtn').classList.add('hidden');
                document.getElementById('gameAsikSummaryDisplay').textContent = "Mohon cari materi di tab Auditori terlebih dahulu untuk membuat kuis.";
            }
            // Reset quiz view when switching to game asik tab
            document.getElementById('quizLoadingSpinner').classList.add('hidden');
            document.getElementById('quizContainer').classList.add('hidden');
            document.getElementById('quizResults').classList.add('hidden');
            document.getElementById('submitQuizBtn').classList.add('hidden');
            currentQuiz = []; // Clear quiz state
            userAnswers = [];
        }
    });
});

// Back button from results to dashboard
document.getElementById('backToDashboardBtn').addEventListener('click', function() {
    document.querySelector('.results-wrapper').classList.add('hidden'); // Hide results wrapper
    document.querySelector('.dashboard-wrapper').classList.remove('hidden'); // Show dashboard wrapper
});

async function generateQuizFromAuditorySummary(summary) {
    document.getElementById('quizLoadingSpinner').classList.remove('hidden');
    document.getElementById('quizContainer').classList.add('hidden');
    document.getElementById('quizResults').classList.add('hidden');
    document.getElementById('submitQuizBtn').classList.add('hidden');
    document.getElementById('generateQuizBtn').classList.add('hidden'); 

    const aiProvider = document.getElementById('aiProvider').value;
    const QUIZ_PROMPT = `Buat 10 soal pilihan ganda (multiple choice) berdasarkan rangkuman materi berikut:\n\n\"${summary}\"\n\nSetiap soal harus memiliki 4 pilihan jawaban (A, B, C, D) dan satu jawaban yang benar. Format output harus JSON seperti contoh berikut:\n\n\\\`\\\`\\\`json\n    {\\n      \\\"quiz\\\": [\\n        {\\n          \\\"question\\\": \\\"Apa itu fotosintesis?\\\",\\n          \\\"options\\\": {\\n            \\\"A\\\": \\\"Proses tumbuhan membuat makanan\\\",\\n            \\\"B\\\": \\\"Proses hewan bernapas\\\",\\\"C\\\": \\\"Proses manusia tidur\\\",\\n            \\\"D\\\": \\\"Proses air menguap\\\"\\n          },\\n          \\\"correctAnswer\\\": \\\"A\\\"\\n        },\n        {\\n          \\\"question\\\": \\\"Dimana fotosintesis terjadi?\\\",\\n          \\\"options\\\": {\\n            \\\"A\\\": \\\"Di dapur\\\",\\n            \\\"B\\\": \\\"Di daun\\\",\\n            \\\"C\\\": \\\"Di laut\\\",\\n            \\\"D\\\": \\\"Di awan\\\"\\n          },\\n          \\\"correctAnswer\\\": \\\"B\\\"\\n        }\\n        // ... (8 soal lainnya)\\n      ]\n    }\\n    \\\`\\\`\\\`\\n    Pastikan untuk hanya memberikan output JSON, tanpa teks atau penjelasan tambahan di luar blok JSON.`;

    try {
        let response;
        if (aiProvider === 'mistral') {
            response = await fetch('https://api.mistral.ai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${MISTRAL_API_KEY}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    model: MISTRAL_MODEL,
                    messages: [{ role: 'user', content: QUIZ_PROMPT }]
                })
            });
        } else {
            response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: QUIZ_PROMPT }] }] })
            });
        }

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        let rawText;
        if (aiProvider === 'mistral') {
            rawText = data.choices[0].message.content;
        } else {
            rawText = data.candidates[0].content.parts[0].text;
        }
        
        // Extract JSON string from the raw text (if AI wraps it in markdown)
        const jsonMatch = rawText.match(/```json\n([\s\S]*?)\n```/);
        let quizData;
        if (jsonMatch && jsonMatch[1]) {
            quizData = JSON.parse(jsonMatch[1]);
        } else {
            // Mistral might return plain text or a slightly different JSON block
            const cleanJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
            quizData = JSON.parse(cleanJson);
        }

        if (quizData && quizData.quiz && quizData.quiz.length === 10) {
            currentQuiz = quizData.quiz;
            displayQuiz(currentQuiz);
            document.getElementById('quizLoadingSpinner').classList.add('hidden');
            document.getElementById('quizContainer').classList.remove('hidden');
            document.getElementById('submitQuizBtn').classList.remove('hidden');
        } else {
            document.getElementById('quizLoadingSpinner').textContent = "Maaf, tidak dapat membuat kuis yang valid dari rangkuman.";
        }

    } catch (error) {
        console.error("Error generating quiz:", error);
        document.getElementById('quizLoadingSpinner').textContent = `Terjadi kesalahan saat membuat soal kuis menggunakan ${aiProvider.toUpperCase()}. Silakan coba lagi nanti.`;
    }
}

// NEW: Function to display the quiz
function displayQuiz(quiz) {
    const quizContainer = document.getElementById('quizContainer');
    quizContainer.innerHTML = ''; // Clear previous quiz

    quiz.forEach((q, index) => {
        const questionElement = document.createElement('div');
        questionElement.className = 'mb-4 p-4 bg-white rounded-lg shadow-sm';
        questionElement.innerHTML = `
            <p class="font-semibold text-lg mb-2">${index + 1}. ${q.question}</p>
            <div class="space-y-2">
                ${Object.keys(q.options).map(optionKey => `
                    <label class="block">
                        <input type="radio" name="question${index}" value="${optionKey}" class="mr-2 accent-indigo-600" data-question-index="${index}">
                        <span class="text-gray-700">${optionKey}. ${q.options[optionKey]}</span>
                    </label>
                `).join('')}
            </div>
        `;
        quizContainer.appendChild(questionElement);
    });

    userAnswers = new Array(quiz.length).fill(null); // Initialize user answers
    // Add event listeners for radio buttons to record answers
    quizContainer.querySelectorAll('input[type="radio"]').forEach(radio => {
        radio.addEventListener('change', (event) => {
            const questionIndex = parseInt(event.target.dataset.questionIndex);
            userAnswers[questionIndex] = event.target.value;
        });
    });
}

// NEW: Function to submit the quiz and show results
document.getElementById('submitQuizBtn').addEventListener('click', () => {
    let correctCount = 0;
    let incorrectCount = 0;
    const quizContainer = document.getElementById('quizContainer');
    const quizResults = document.getElementById('quizResults');

    // Remove old results display
    quizContainer.querySelectorAll('.result-feedback').forEach(el => el.remove());

    currentQuiz.forEach((q, index) => {
        const selectedAnswer = userAnswers[index];
        const questionElement = quizContainer.children[index]; // Get the div for this question

        if (selectedAnswer === q.correctAnswer) {
            correctCount++;
            userScore += 10; // NEW: Add 10 points for each correct answer
            localStorage.setItem('userScore', userScore);
            document.getElementById('userScoreDisplay').textContent = userScore;
            document.getElementById('userScoreDisplayResults').textContent = userScore;
            const feedback = document.createElement('p');
            feedback.className = 'text-green-600 font-medium mt-1 result-feedback';
            feedback.textContent = 'Jawaban Anda Benar!';
            questionElement.appendChild(feedback);
        } else {
            incorrectCount++;
            const feedback = document.createElement('p');
            feedback.className = 'text-red-600 font-medium mt-1 result-feedback';
            feedback.innerHTML = `Jawaban Anda Salah. Yang benar adalah: <span class="font-bold">${q.correctAnswer}. ${q.options[q.correctAnswer]}</span>`;
            questionElement.appendChild(feedback);
        }
        // Disable all radio buttons after submission
        questionElement.querySelectorAll('input[type="radio"]').forEach(radio => radio.disabled = true);
    });

    document.getElementById('correctAnswersCount').textContent = `Jumlah Benar: ${correctCount}`;
    document.getElementById('incorrectAnswersCount').textContent = `Jumlah Salah: ${incorrectCount}`;
    
    document.getElementById('submitQuizBtn').classList.add('hidden'); // Hide submit button
    quizResults.classList.remove('hidden'); // Show results
});

// NEW: Restart quiz functionality
document.getElementById('restartQuizBtn').addEventListener('click', () => {
    document.getElementById('quizResults').classList.add('hidden');
    document.getElementById('quizLoadingSpinner').classList.remove('hidden'); // Show loading
    document.getElementById('quizContainer').classList.add('hidden');
    document.getElementById('submitQuizBtn').classList.add('hidden');
    generateQuizFromAuditorySummary(auditorySummaryContent); // Re-generate quiz
});

// NEW: Event listener for the "Buat Soal Kuis!" button
document.getElementById('generateQuizBtn').addEventListener('click', () => {
    document.getElementById('quizResults').classList.add('hidden'); // Hide any previous results
    document.getElementById('submitQuizBtn').classList.add('hidden'); // Hide submit button
    document.getElementById('quizContainer').classList.add('hidden'); // Hide quiz container
    generateQuizFromAuditorySummary(auditorySummaryContent); // Generate quiz
});

// NEW: Shop link functionality
document.getElementById('shopLink').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('shopModal').classList.remove('hidden'); // Show shop modal
    populateAvatarShop(); // Populate shop when opened
});

document.getElementById('shopLinkResults').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('shopModal').classList.remove('hidden'); // Show shop modal
    populateAvatarShop(); // Populate shop when opened
});

// Close shop modal functionality
document.getElementById('closeShopModalBtn').addEventListener('click', () => {
    document.getElementById('shopModal').classList.add('hidden'); // Hide shop modal
});

document.getElementById('backFromShopBtn').addEventListener('click', () => {
    document.getElementById('shopModal').classList.add('hidden'); // Hide shop modal
});

// NEW: Function to populate the avatar shop modal
function populateAvatarShop() {
    const avatarShopContainer = document.getElementById('avatarShopContainer');
    avatarShopContainer.innerHTML = ''; // Clear previous content

    availableAvatars.forEach(avatar => {
        const avatarCard = document.createElement('div');
        avatarCard.className = 'flex flex-col items-center p-4 border rounded-lg shadow-sm';
        if (activeAvatar === avatar.id) {
            avatarCard.classList.add('border-blue-500', 'ring-2', 'ring-blue-500'); // Highlight active avatar
        }

        const isOwned = ownedAvatars.includes(avatar.id);
        const buttonText = isOwned ? (activeAvatar === avatar.id ? 'Aktif' : 'Pilih') : `Beli (${avatar.price} Skor)`;
        const buttonClass = isOwned 
            ? (activeAvatar === avatar.id ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600')
            : 'bg-green-500 hover:bg-green-600';
        const buttonDisabled = activeAvatar === avatar.id ? 'disabled' : '';

        avatarCard.innerHTML = `
            <img src="${avatar.src}" alt="${avatar.name}" class="h-16 w-16 mb-2">
            <p class="font-semibold text-gray-800">${avatar.name}</p>
            <button class="mt-3 px-4 py-2 text-white font-medium rounded-lg transition ${buttonClass}" 
                    data-avatar-id="${avatar.id}" ${buttonDisabled}>
                ${buttonText}
            </button>
        `;
        avatarShopContainer.appendChild(avatarCard);
    });

    // Add event listeners for buy/select buttons
    avatarShopContainer.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', (event) => {
            const avatarId = event.target.dataset.avatarId;
            handleAvatarAction(avatarId);
        });
    });
}

// NEW: Function to handle avatar purchase or selection
function handleAvatarAction(avatarId) {
    const avatar = availableAvatars.find(a => a.id === avatarId);
    if (!avatar) return;

    const isOwned = ownedAvatars.includes(avatar.id);

    if (isOwned) {
        // Select avatar
        activeAvatar = avatar.id;
        localStorage.setItem('activeAvatar', activeAvatar);
        updateUserInfoDisplays(localStorage.getItem('loggedInUsername'), localStorage.getItem('loggedInKelas'), localStorage.getItem('loggedInSekolah'));
        populateAvatarShop(); // Re-populate to update button states
    } else {
        // Buy avatar
        if (userScore >= avatar.price) {
            userScore -= avatar.price;
            ownedAvatars.push(avatar.id);
            activeAvatar = avatar.id; // Automatically select after purchase
            localStorage.setItem('userScore', userScore);
            localStorage.setItem('ownedAvatars', JSON.stringify(ownedAvatars));
            localStorage.setItem('activeAvatar', activeAvatar);
            updateUserInfoDisplays(localStorage.getItem('loggedInUsername'), localStorage.getItem('loggedInKelas'), localStorage.getItem('loggedInSekolah'));
            populateAvatarShop(); // Re-populate to update button states and score
        } else {
            alert(`Skor Anda tidak cukup untuk membeli ${avatar.name}. Anda memerlukan ${avatar.price} skor.`);
        }
    }
}
