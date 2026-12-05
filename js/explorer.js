const RAWG_URL = 'https://api.rawg.io/api';

const grid = document.querySelector('#game-grid');
const searchForm = document.querySelector('#search-form');
const searchInput = document.querySelector('#search-input');
const genreFilter = document.querySelector('#genre-filter');
const platformFilter = document.querySelector('#platform-filter');
const loadMoreButton = document.querySelector('#load-more');

const addPanel = document.querySelector('#add-panel');
const addForm = document.querySelector('#add-form');
const addGameName = document.querySelector('#add-game-name');
const addCollectionSelect = document.querySelector('#add-collection');
const addMessage = document.querySelector('#add-message');
const cancelAddButton = document.querySelector('#cancel-add');

let currentPage = 1;    //pages for loading (like in prpr2)
let selectedGame = null;

async function fetchFromRawg(url) {
    const response = await fetch(url);

    //manually check for errors like 401 or 404
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data.results)) {
        throw new Error('Invalid data from RAWG');
    }

    return data;
}

function addOption(select, text, value) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = text;
    select.append(option);
}

async function loadFilters() {
    try {
        const genres = await fetchFromRawg(`${RAWG_URL}/genres?key=${RAWG_KEY}`);
        for (const genre of genres.results) {
            addOption(genreFilter, genre.name, genre.slug);
        }

        const platforms = await fetchFromRawg(`${RAWG_URL}/platforms?key=${RAWG_KEY}&page_size=50`);
        for (const platform of platforms.results) {
            addOption(platformFilter, platform.name, platform.id);
        }
    } catch (error) {
        console.error(error);
    }
}

function buildGamesUrl() {
    let url = `${RAWG_URL}/games?key=${RAWG_KEY}&page_size=20&page=${currentPage}`;

    if (searchInput.value !== '') {
        url = url + `&search=${searchInput.value}`;
    }
    if (genreFilter.value !== '') {
        url = url + `&genres=${genreFilter.value}`;
    }
    if (platformFilter.value !== '') {
        url = url + `&platforms=${platformFilter.value}`;
    }

    return url;
}

function genresText(game) {
    let text = '';
    for (const genre of game.genres) {
        if (text === '') {
            text = genre.name;
        } else {
            text = text + ', ' + genre.name;
        }
    }
    return text;
}

function createGameCard(game) {
    const card = document.createElement('article');
    card.className = 'game-card';

    const img = document.createElement('img');
    if (game.background_image) {
        img.src = game.background_image;
    }
    img.alt = `Cover of ${game.name}`;

    const title = document.createElement('h2');
    title.textContent = game.name;

    const genres = document.createElement('p');
    genres.className = 'game-genres';
    genres.textContent = genresText(game);

    const rating = document.createElement('p');
    rating.className = 'game-rating';
    rating.textContent = `★ ${game.rating} / 5`;

    const addButton = document.createElement('button');
    addButton.className = 'button button-secondary';
    addButton.textContent = 'Add to collection';
    addButton.addEventListener('click', () => {
        openAddPanel(game);
    });

    card.append(img, title, genres, rating, addButton);
    return card;
}

async function loadGames(append) {
    if (append) {
        currentPage = currentPage + 1;
        loadMoreButton.textContent = 'Loading...';
        loadMoreButton.disabled = true;
    } else {
        currentPage = 1;
        grid.textContent = 'Loading games...';
        loadMoreButton.classList.toggle('is-hidden', true);
    }

    try {
        const data = await fetchFromRawg(buildGamesUrl());

        //remove loading message for new search
        if (append === false) {
            grid.textContent = '';
            if (data.results.length === 0) {
                grid.textContent = 'No games found. Try a different search.';
            }
        }

        for (const game of data.results) {
            grid.append(createGameCard(game));
        }

        //only show 'more games' btn when more games exist
        if (data.next) {
            loadMoreButton.classList.toggle('is-hidden', false);
        } else {
            loadMoreButton.classList.toggle('is-hidden', true);
        }
    } catch (error) {
        console.error(error);
        if (append === false) {
            grid.textContent = 'Could not load games. Please try again later.';
        } else {
            //if loading games didnt work return to previous state
            currentPage = currentPage - 1;
        }
    } finally {
        //runs whether the request worked or failed.
        loadMoreButton.textContent = 'Load more';
        loadMoreButton.disabled = false;
    }
}

function openAddPanel(game) {
    selectedGame = game;
    addGameName.textContent = game.name;
    addCollectionSelect.textContent = '';

    const collections = getCollections();

    if (collections.length === 0) {
        addMessage.textContent = 'You have no collections yet. Create one in your Library first.';
    } else {
        addMessage.textContent = '';
        for (const collection of collections) {
            addOption(addCollectionSelect, collection.name, collection.id);
        }
    }

    addPanel.classList.toggle('is-hidden', false);
}

function closeAddPanel() {
    selectedGame = null;
    addPanel.classList.toggle('is-hidden', true);
}

function handleAddSubmit(event) {
    event.preventDefault();

    const collections = getCollections();

    const collectionId = Number(addCollectionSelect.value); //make sure id is int
    const collection = collections.find(c => c.id === collectionId);

    if (collection.games.some(g => g.id === selectedGame.id)) {
        addMessage.textContent = 'This game is already in that collection.';
        return;
    }

    collection.games.push({
        id: selectedGame.id,
        name: selectedGame.name,
        cover: selectedGame.background_image,
        genres: selectedGame.genres.map(genre => genre.name),
        rating: selectedGame.rating,
        sessions: []
    });

    saveCollections(collections);
    closeAddPanel();
}

function handleSearch(event) {
    event.preventDefault();
    loadGames(false);
}

function handleLoadMore() {
    loadGames(true);
}

searchForm.addEventListener('submit', handleSearch);
loadMoreButton.addEventListener('click', handleLoadMore);
addForm.addEventListener('submit', handleAddSubmit);
cancelAddButton.addEventListener('click', closeAddPanel);

loadFilters();
loadGames(false);