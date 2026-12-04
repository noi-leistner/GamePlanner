const list = document.querySelector('#collection-list');
const emptyMessage = document.querySelector('#empty-message');
const openFormButton = document.querySelector('#open-form');

const formPanel = document.querySelector('#collection-panel');
const form = document.querySelector('#collection-form');
const formTitle = document.querySelector('#collection-form-title');
const nameInput = document.querySelector('#collection-name');
const typeInput = document.querySelector('#collection-type');
const descriptionInput = document.querySelector('#collection-description');
const cancelButton = document.querySelector('#cancel-form');

let collections = getCollections();
let editingId = null; // null = creating, a number = editing that collection

function nextCollectionId() {
    let biggest = 0;
    for (const collection of collections) {
        if (collection.id > biggest) {
            biggest = collection.id;
        }
    }
    return biggest + 1;
}

function createCovers(collection) {
    const covers = document.createElement('div');
    covers.className = 'collection-covers';

    let count = 0;
    for (const game of collection.games) {
        if (count < 3) {
            const img = document.createElement('img');
            if (game.cover) {
                img.src = game.cover;
            } else {
                img.src = 'assets/img/no-cover.jpg';
            }
            img.alt = game.name;
            covers.append(img);
            count = count + 1;
        }
    }

    return covers;
}

function createCollectionCard(collection) {
    const item = document.createElement('li');
    item.className = 'collection-card';

    // Link to the collection page. Before the browser follows it,
    // the id is saved so collection.html knows which collection to show.
    const title = document.createElement('h2');
    const link = document.createElement('a');
    link.href = 'collection.html';
    link.textContent = collection.name;
    link.addEventListener('click', () => {
        localStorage.setItem('selectedCollectionId', collection.id);
    });
    title.append(link);

    let typeText = collection.type;
    if (!typeText) {
        typeText = 'Custom';
    }
    const type = document.createElement('span');
    type.className = 'collection-type';
    type.textContent = `Type: ${typeText}`;

    const description = document.createElement('p');
    if (collection.description) {
        description.textContent = collection.description;
    } else {
        description.textContent = 'No description';
    }

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const editButton = document.createElement('button');
    editButton.className = 'button button-secondary';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => {
        openForm(collection);
    });

    const deleteButton = document.createElement('button');
    deleteButton.className = 'button button-secondary';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => {
        deleteCollection(collection.id);
    });

    actions.append(editButton, deleteButton);

    if (collection.games.length > 0) {
        item.append(createCovers(collection));
    }
    item.append(title, type, description, actions);
    return item;
}

function renderCollections() {
    list.textContent = '';

    if (collections.length === 0) {
        emptyMessage.textContent = 'No collections yet. Press "Add Collection" to create your first one.';
    } else {
        emptyMessage.textContent = '';
    }

    for (const collection of collections) {
        list.append(createCollectionCard(collection));
    }
}

function deleteCollection(id) {
    collections = collections.filter(c => c.id !== id);
    saveCollections(collections);
    renderCollections();
}

function openForm(collection) {
    if (collection === null) {
        editingId = null;
        formTitle.textContent = 'New collection';
        nameInput.value = '';
        typeInput.value = 'Currently Playing';
        descriptionInput.value = '';
    } else {
        editingId = collection.id;
        formTitle.textContent = 'Edit collection';
        nameInput.value = collection.name;
        if (collection.type) {
            typeInput.value = collection.type;
        } else {
            typeInput.value = 'Custom';
        }
        if (collection.description) {
            descriptionInput.value = collection.description;
        } else {
            descriptionInput.value = '';
        }
    }

    formPanel.classList.toggle('is-hidden', false);
}

function closeForm() {
    nameInput.value = '';
    descriptionInput.value = '';
    editingId = null;
    formPanel.classList.toggle('is-hidden', true);
}

function handleSubmit(event) {
    // Stop the form from reloading the page.
    event.preventDefault();

    if (editingId === null) {
        collections.push({
            id: nextCollectionId(),
            name: nameInput.value,
            type: typeInput.value,
            description: descriptionInput.value,
            games: []
        });
    } else {
        const collection = collections.find(c => c.id === editingId);
        collection.name = nameInput.value;
        collection.type = typeInput.value;
        collection.description = descriptionInput.value;
    }

    saveCollections(collections);
    renderCollections();
    closeForm();
}

openFormButton.addEventListener('click', () => {
    openForm(null);
});
cancelButton.addEventListener('click', closeForm);
form.addEventListener('submit', handleSubmit);

renderCollections();