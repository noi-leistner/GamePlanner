//get id of which collection was clicked in library from localStorage
const collectionId = Number(localStorage.getItem('selectedCollectionId'));

const collections = getCollections();
const collection = collections.find(c => c.id === collectionId);

const nameHeading = document.querySelector('#collection-name');
const info = document.querySelector('#collection-info');
const descriptionText = document.querySelector('#collection-description');
const addGamesLink = document.querySelector('#add-games-link');
const gameList = document.querySelector('#game-list');
const emptyMessage = document.querySelector('#empty-message');

const sessionPanel = document.querySelector('#session-panel');
const sessionForm = document.querySelector('#session-form');
const sessionFormTitle = document.querySelector('#session-form-title');
const sessionGameName = document.querySelector('#session-game-name');
const dateInput = document.querySelector('#session-date');
const hoursInput = document.querySelector('#session-hours');
const notesInput = document.querySelector('#session-notes');
const cancelButton = document.querySelector('#cancel-session');

let currentGame = null;      //game the dialog is for
let editingSessionId = null;

function save() {
    saveCollections(collections);
}

function totalHours(game) {
    let total = 0;
    for (const session of game.sessions) {
        total = total + session.hours;
    }
    return total;
}

function nextSessionId(sessions) {
    let biggest = 0;
    for (const session of sessions) {
        if (session.id > biggest) {
            biggest = session.id;
        }
    }
    return biggest + 1;
}

function renderHeader() {
    let allHours = 0;
    for (const game of collection.games) {
        allHours = allHours + totalHours(game);
    }

    let type = collection.type;
    if (!type) {
        type = 'Custom';
    }

    nameHeading.textContent = collection.name;
    info.textContent = `${type} · ${collection.games.length} games · ${allHours} h played`;

    if (collection.description) {
        descriptionText.textContent = collection.description;
    } else {
        descriptionText.textContent = '';
    }
}

function createSessionItem(game, session) {
    const item = document.createElement('li');

    const text = document.createElement('p');
    text.textContent = `${session.date} · ${session.hours} h`;
    item.append(text);

    if (session.notes !== '') {
        const notes = document.createElement('p');
        notes.className = 'session-notes';
        notes.textContent = session.notes;
        item.append(notes);
    }

    const editButton = document.createElement('button');
    editButton.className = 'button button-secondary';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => {
        openSessionForm(game, session);
    });

    const deleteButton = document.createElement('button');
    deleteButton.className = 'button button-secondary';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => {
        deleteSession(game, session.id);
    });

    item.append(editButton, deleteButton);
    return item;
}

function createGameCard(game) {
    // Games added before sessions existed may not have the list yet.
    if (!game.sessions) {
        game.sessions = [];
    }

    const card = document.createElement('article');
    card.className = 'game-card';

    const img = document.createElement('img');
    if (game.cover) {
        img.src = game.cover;
    } else {
        img.src = 'assets/img/no-cover.jpg';
    }
    img.alt = `Cover of ${game.name}`;

    const body = document.createElement('div');
    body.className = 'game-card-body';

    const title = document.createElement('h2');
    title.textContent = game.name;

    const hours = document.createElement('p');
    hours.textContent = `${totalHours(game)} h played · ${game.sessions.length} sessions`;

    const sessionList = document.createElement('ul');
    sessionList.className = 'session-list';
    for (const session of game.sessions) {
        sessionList.append(createSessionItem(game, session));
    }

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const logButton = document.createElement('button');
    logButton.className = 'button log-button';
    logButton.textContent = 'Log session';
    logButton.addEventListener('click', () => {
        openSessionForm(game, null);
    });

    const removeButton = document.createElement('button');
    removeButton.className = 'button button-secondary';
    removeButton.textContent = 'Remove game';
    removeButton.addEventListener('click', () => {
        removeGame(game.id);
    });

    actions.append(logButton, removeButton);
    body.append(title, hours, sessionList, actions);
    card.append(img, body);
    return card;
}

function renderGames() {
    gameList.textContent = '';

    if (collection.games.length === 0) {
        emptyMessage.textContent = 'No games yet. Find some in the Explorer and add them to this collection.';
    } else {
        emptyMessage.textContent = '';
    }

    for (const game of collection.games) {
        gameList.append(createGameCard(game));
    }
}

function render() {
    renderHeader();
    renderGames();
}

function openSessionForm(game, session) {
    currentGame = game;
    sessionGameName.textContent = game.name;

    if (session === null) {
        editingSessionId = null;
        sessionFormTitle.textContent = 'Log session';
        dateInput.value = '';
        hoursInput.value = '';
        notesInput.value = '';
    } else {
        editingSessionId = session.id;
        sessionFormTitle.textContent = 'Edit session';
        dateInput.value = session.date;
        hoursInput.value = session.hours;
        notesInput.value = session.notes;
    }

    sessionPanel.classList.toggle('is-hidden', false);
}

function closeSessionForm() {
    dateInput.value = '';
    hoursInput.value = '';
    notesInput.value = '';
    currentGame = null;
    editingSessionId = null;
    sessionPanel.classList.toggle('is-hidden', true);
}

function deleteSession(game, sessionId) {
    game.sessions = game.sessions.filter(s => s.id !== sessionId);
    save();
    render();
}

function removeGame(gameId) {
    collection.games = collection.games.filter(g => g.id !== gameId);
    save();
    render();
}

function handleSessionSubmit(event) {
    // Stop the form from reloading the page.
    event.preventDefault();

    const date = dateInput.value;
    const hours = Number(hoursInput.value);
    const notes = notesInput.value;

    if (editingSessionId === null) {
        currentGame.sessions.push({
            id: nextSessionId(currentGame.sessions),
            date: date,
            hours: hours,
            notes: notes
        });
    } else {
        const session = currentGame.sessions.find(s => s.id === editingSessionId);
        session.date = date;
        session.hours = hours;
        session.notes = notes;
    }

    save();
    render();
    closeSessionForm();
}

if (collection === undefined) {
    nameHeading.textContent = 'Collection not found';
    info.textContent = 'Go back to your library and choose a collection.';
    addGamesLink.classList.toggle('is-hidden', true);
} else {
    cancelButton.addEventListener('click', closeSessionForm);
    sessionForm.addEventListener('submit', handleSessionSubmit);
    render();
}