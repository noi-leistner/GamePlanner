const contactForm = document.querySelector('#contact-form');
const firstNameInput = document.querySelector('#first-name');
const lastNameInput = document.querySelector('#last-name');
const emailInput = document.querySelector('#contact-email');
const messageInput = document.querySelector('#contact-message');
const submitButton = document.querySelector('#contact-submit');
const statusText = document.querySelector('#contact-status');

const EMAILJS_URL = 'https://api.emailjs.com/api/v1.0/email/send';

//sends one email with the EmailJS REST API
async function sendEmail(templateId, params) {
    const response = await fetch(EMAILJS_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            service_id: EMAILJS_SERVICE_ID,
            template_id: templateId,
            user_id: EMAILJS_PUBLIC_KEY,
            template_params: params
        })
    });

    //fetch does not fail on HTTP errors like 400 or 403, so check manually.
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
}

function clearForm() {
    firstNameInput.value = '';
    lastNameInput.value = '';
    emailInput.value = '';
    messageInput.value = '';
}

async function handleContactSubmit(event) {
    //stop the form from reloading the page.
    event.preventDefault();

    //these names must match the {{variables}} in the EmailJS templates.
    const params = {
        first_name: firstNameInput.value,
        last_name: lastNameInput.value,
        email: emailInput.value,
        message: messageInput.value
    };

    //block the button so the message can't be sent twice.
    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';
    statusText.textContent = '';

    try {
        await sendEmail(EMAILJS_TEAM_TEMPLATE, params);     //email to the team
        await sendEmail(EMAILJS_REPLY_TEMPLATE, params);    //confirmation to user

        statusText.textContent = `Thanks ${params.first_name}! We got your message and sent you a confirmation email.`;
        clearForm();
    } catch (error) {
        console.error(error);
        statusText.textContent = 'Could not send your message. Please try again later.';
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Send message';
    }
}

contactForm.addEventListener('submit', handleContactSubmit);