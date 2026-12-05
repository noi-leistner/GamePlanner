const contactForm = document.querySelector('#contact-form');
const firstNameInput = document.querySelector('#first-name');
const lastNameInput = document.querySelector('#last-name');
const emailInput = document.querySelector('#contact-email');
const messageInput = document.querySelector('#contact-message');
const submitBtn = document.querySelector('#contact-submit');
const statusText = document.querySelector('#contact-status');

// sends one email with the EmailJS REST API
async function sendEmail(templateId, params) {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            service_id: EMAILJS_SERVICE_ID,
            template_id: templateId,
            user_id: EMAILJS_PUBLIC_KEY,
            template_params: params
        })
    });
    if (!response.ok) {
        throw new Error(`Email failed: ${response.status}`);
    }
}

contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    // these names must match the {{variables}} in the EmailJS templates
    const params = {
        first_name: firstNameInput.value.trim(),
        last_name: lastNameInput.value.trim(),
        email: emailInput.value.trim(),
        message: messageInput.value.trim()
    };

    // block the button so the message is not sent twice
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    statusText.textContent = '';

    try {
        await sendEmail(EMAILJS_TEAM_TEMPLATE, params); // email to the team
        await sendEmail(EMAILJS_REPLY_TEMPLATE, params); // confirmation to the user
        statusText.textContent = `Thanks ${params.first_name}! We got your message and sent you a confirmation email.`;
        contactForm.reset();
    } catch (error) {
        console.error(error);
        statusText.textContent = 'Could not send your message. Please try again later.';
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send message';
    }
});