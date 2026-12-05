//hamburger button and the list of links it opens and closes
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('#nav-links');


function toggleMenu() {
    const isOpen = navLinks.classList.toggle('open');

    if (isOpen) {
        menuButton.textContent = '✕';
        menuButton.setAttribute('aria-expanded', 'true');
        menuButton.setAttribute('aria-label', 'Close menu');
    } else {
        menuButton.textContent = '☰';
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open menu');
    }
}

menuButton.addEventListener('click', toggleMenu);