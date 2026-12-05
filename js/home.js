const testimonials = document.querySelectorAll('.testimonial');
const prevButton = document.querySelector('.carousel-btn.prev');
const nextButton = document.querySelector('.carousel-btn.next');

let current = 0;

function showTestimonial(index) {
    let newIndex = index;

    if (newIndex < 0) {
        newIndex = testimonials.length - 1;
    } else if (newIndex >= testimonials.length) {
        newIndex = 0;
    }

    testimonials[current].classList.toggle('active', false);
    current = newIndex;
    testimonials[current].classList.toggle('active', true);
}

function showPrevious() {
    showTestimonial(current - 1);
}

function showNext() {
    showTestimonial(current + 1);
}

prevButton.addEventListener('click', showPrevious);
nextButton.addEventListener('click', showNext);