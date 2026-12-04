const MODEL_NAME = 'gemini-flash-lite-latest';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${GEMINI_KEY}`;

//instruction sent with every request
const SYSTEM_PROMPT = 'You are GameGuide, the assistant of GamePlanner+. Your only job is to suggest video games to play next, based on the genres the user likes, how much time they have, or their preferences. Suggest 2 or 3 games with one short sentence each. If the user asks about anything unrelated to choosing a video game, politely say you can only help with game suggestions. Reply in plain text without markdown.';

const messagesBox = document.querySelector('#chat-messages');
const chatForm = document.querySelector('#chat-form');
const chatInput = document.querySelector('#chat-input');
const sendBtn = chatForm.querySelector('button');

//messages from conversation, sent with every request
const history = [];

function addMessage(text, sender) {
    //create chat bubble
    const bubble = document.createElement('div');

    if (sender === 'user') {
        bubble.className = 'message message-user';
    } else {
        bubble.className = 'message message-bot';
    }

    //give bubble text
    bubble.textContent = text;
    messagesBox.append(bubble);
    return bubble;
}

async function askGemini() {
    //send whole conversation to chat and get response
    const response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: history
        })
    });

    //check for errors
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    //check if data has at least one answer
    if (!Array.isArray(data.candidates) || data.candidates.length === 0) {
        throw new Error('Invalid response from Gemini');
    }

    return data.candidates[0].content.parts[0].text;
}

async function handleSubmit(event) {
    event.preventDefault(); //stop form from reloading page

    const text = chatInput.value;
    if (text === '') {
        return;
    }

    //show users message to screen
    addMessage(text, 'user');
    history.push({ role: 'user', parts: [{ text: text }] });
    chatInput.value = '';

    sendBtn.disabled = true;    //block button so same message isnt sent twice
    const typing = addMessage('GameGuide is typing...', 'bot');

    try {
        const reply = await askGemini();
        typing.textContent = reply;
        history.push({ role: 'model', parts: [{ text: reply }] });
    } catch (error) {
        console.error(error);
        typing.textContent = 'Sorry, something went wrong. Please try again.';
        history.pop();      //remove failed
    } finally {
        sendBtn.disabled = false;
    }
}

chatForm.addEventListener('submit', handleSubmit);

addMessage("Hi! I'm GameGuide. What kind of games do you enjoy, and how much time do you have?", 'bot');