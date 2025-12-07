// Game data and functions for Kinesthetic section
const games = [
    {
        kelas: "5",
        mapel: "ipas",
        subBab: "Organ Pernapasan",
        link: "https://wordwall.net/id/resource/28514402/organ-pernapasan",
        thumbnail: "https://img.freepik.com/free-vector/lungs-human-respiratory-system_1308-66948.jpg?w=740",
    },
    {
        kelas: "5",
        mapel: "ipas",
        subBab: "Tebak Organ Tubuh",
        link: "https://www.educandy.com/site/resource.php?activity-code=a34b",
        thumbnail: "https://img.freepik.com/free-vector/human-body-organs-anatomy_1308-57760.jpg?w=740"
    },
    {
        kelas: "5",
        mapel: "matematika",
        subBab: "Pecahan",
        link: "https://wordwall.net/id/resource/28041594/matematika-pecahan",
        thumbnail: "https://img.freepik.com/free-vector/mathematics-concept-illustration_114360-9113.jpg?w=740"
    },
    {
        kelas: "6",
        mapel: "ipas",
        subBab: "Cahaya dan Pembiasan",
        link: "https://quizizz.com/admin/quiz/5f3aa63a61883a001e2f2b75",
        thumbnail: "https://img.freepik.com/free-vector/light-bulb-concept-illustration_114360-8146.jpg?w=740"
    },
    {
        kelas: "5",
        mapel: "ipas",
        subBab: "Tebak Gambar IPAS",
        link: "https://www.baamboozle.com/game/324832",
        thumbnail: "https://img.freepik.com/free-vector/online-test-illustration_52683-39830.jpg?w=740"
    },
    {
        kelas: "5",
        mapel: "matematika",
        subBab: "Bilangan Bulat", // New subBab for testing
        link: "https://wordwall.net/id/resource/12345/matematika-bilangan-bulat",
        thumbnail: "https://img.freepik.com/free-vector/numbers-kids-education-illustration_1284-63025.jpg?w=740"
    }
];

function tampilkanGame(data) {
    const container = document.getElementById('gameContainer');
    container.innerHTML = "";
    if (data.length === 0) {
        container.innerHTML = 
            `<div class="flex justify-center items-center w-full">
                <p class="text-gray-600 text-center">Silakan klik kategori lalu klik fitur cari di Google.</p>
            </div>`;
        return;
    }
    data.forEach(game => {
        const card = `
            <div class="game-card bg-white p-4 rounded-lg shadow-md">
              <img src="${game.thumbnail}" alt="thumbnail" class="w-full h-40 object-cover rounded-md mb-2">
              <a href="${game.link}" target="_blank" class="text-blue-600 hover:underline font-bold text-lg block mb-1">${game.subBab}</a>
              <p class="text-gray-500 text-sm"><strong>${game.mapel.toUpperCase()}</strong> - Kelas ${game.kelas}</p>
            </div>
        `;
        container.innerHTML += card;
    });
}

function filterGame(matpel = '', kelas = '', subBab = '') {
    const container = document.getElementById('gameContainer');
    container.innerHTML = "";
    let hasil = games;

    if (matpel) {
        hasil = hasil.filter(g => g.mapel.toLowerCase() === matpel.toLowerCase());
    }
    if (kelas) {
        hasil = hasil.filter(g => g.kelas === kelas);
    }
    if (subBab) {
        hasil = hasil.filter(g => g.subBab.toLowerCase().includes(subBab.toLowerCase()));
    }

    tampilkanGame(hasil);
}

function resetGame() {
    filterGame(lastSearchMatpel, loggedInUserKelas, ''); // Call filterGame with last searched matpel and kelas, but clear subBab
}

function updateKinestheticFilterButtons(matpel, kelas) {
    const filterBtnContainer = document.querySelector('#kinestheticContent .filter-btns');
    filterBtnContainer.innerHTML = ''; // Clear existing buttons

    // Create a button for the current search (if matpel and kelas are provided)
    if (matpel && kelas) {
        const specificButton = document.createElement('button');
        specificButton.className = 'm-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition';
        specificButton.textContent = `${matpel} Kelas ${kelas}`;
        specificButton.onclick = () => {
            filterGame(matpel, kelas, ''); // Filter by matpel and kelas, clear subBab filter
            document.getElementById('googleSearchInput').value = `game ${matpel} Kelas ${kelas} wordwall`;
        };
        filterBtnContainer.appendChild(specificButton);
    }

    // Create a button for the specific subBab if it was searched
    if (lastSearchSubBab) {
        const subBabButton = document.createElement('button');
        subBabButton.className = 'm-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition';
        subBabButton.textContent = lastSearchSubBab;
        subBabButton.onclick = () => {
            filterGame(lastSearchMatpel, loggedInUserKelas, lastSearchSubBab); // Filter by all search parameters
            document.getElementById('googleSearchInput').value = `game ${lastSearchMatpel} Kelas ${loggedInUserKelas} ${lastSearchSubBab} wordwall`;
        };
        filterBtnContainer.appendChild(subBabButton);
    }

    // Create 'Tampilkan Semua' button
    const allButton = document.createElement('button');
    allButton.className = 'm-1 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition';
    allButton.textContent = 'Tampilkan Semua';
    allButton.onclick = () => {
        resetGame();
        document.getElementById('googleSearchInput').value = `game ${lastSearchMatpel} Kelas ${loggedInUserKelas} wordwall`;
    };
    filterBtnContainer.appendChild(allButton);
}

// Event listener for Google search button
document.getElementById('googleSearchBtn').addEventListener('click', () => {
    const query = document.getElementById('googleSearchInput').value;
    if (query) {
        window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
    } else {
        alert('Kolom pencarian Google tidak boleh kosong!');
    }
});
