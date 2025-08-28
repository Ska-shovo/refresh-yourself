// Global variables
let currentTimer = null;
let meditationTime = 0;
let isMeditating = false;
let meditationStats = {
    totalTime: 0,
    sessions: 0,
    calmScore: 0
};

// Meditation quotes
const meditationQuotes = [
    "Breathe in calm, breathe out stress.",
    "Your mind is a universe, let it shine.",
    "Peace begins with a single breath.",
    "In stillness, find your strength.",
    "Every breath is a new beginning.",
    "Let go of what you cannot control.",
    "Find peace in the present moment.",
    "Your breath is your anchor to now.",
    "Calm mind, peaceful heart.",
    "Embrace the silence within."
];

// AI responses for different meditation durations
const aiResponses = {
    short: [
        "Great start! Even 10 seconds of mindfulness can make a difference. Try adding a few more seconds tomorrow! 🌟",
        "Short sessions are perfect for beginners. You're building a wonderful habit! ✨",
        "Every moment of peace counts. Well done on taking this time for yourself! 🌌"
    ],
    medium: [
        "Excellent focus! 30 seconds shows real commitment to your practice. 🌟",
        "You're developing great concentration skills. Consider trying 1 minute next time! ✨",
        "Wonderful progress! Your mind is learning to find calm more easily. 🌌"
    ],
    long: [
        "Outstanding dedication! Longer sessions like this build deep inner peace. 🌟",
        "You're mastering the art of meditation. Your calm score is definitely improving! ✨",
        "This level of focus is impressive. You're unlocking your inner cosmos! 🌌"
    ]
};

// DOM elements
const elements = {
    landingPage: document.getElementById('landing-page'),
    meditationScreen: document.getElementById('meditation-screen'),
    dashboard: document.getElementById('dashboard'),
    timerModal: document.getElementById('timer-modal'),
    timerDisplay: document.getElementById('timer-display'),
    currentQuote: document.getElementById('current-quote'),
    startMeditation: document.getElementById('start-meditation'),
    stopMeditation: document.getElementById('stop-meditation'),
    closeModal: document.getElementById('close-modal'),
    timerButtons: document.querySelectorAll('.timer-btn'),
    customTimeInput: document.getElementById('custom-time-input'),
    customMinutes: document.getElementById('custom-minutes'),
    customSeconds: document.getElementById('custom-seconds'),
    startCustom: document.getElementById('start-custom'),
    backToMeditation: document.getElementById('back-to-meditation'),
    totalTime: document.getElementById('total-time'),
    totalSessions: document.getElementById('total-sessions'),
    calmScore: document.getElementById('calm-score'),
    aiMessage: document.getElementById('ai-message'),
    chatBubble: document.getElementById('chat-bubble'),
    chatWindow: document.getElementById('chat-window'),
    chatMessages: document.getElementById('chat-messages'),
    chatInput: document.getElementById('chat-input'),
    sendMessage: document.getElementById('send-message'),
    closeChat: document.getElementById('close-chat'),
    infoButton: document.getElementById('info-button'),
    infoModal: document.getElementById('info-modal'),
    closeInfo: document.getElementById('close-info'),
    backgroundMusic: document.getElementById('background-music'),
    relaxMusic: document.getElementById('relax-music')
};

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadStats();
    createStarField();
    createShootingStars();
    createClouds();
    addClickSounds();
    startRelaxMusic();
});

function initializeApp() {
    // Event listeners
    elements.startMeditation.addEventListener('click', showTimerModal);
    elements.closeModal.addEventListener('click', hideTimerModal);
    elements.stopMeditation.addEventListener('click', stopMeditation);
    elements.backToMeditation.addEventListener('click', showLandingPage);
    elements.chatBubble.addEventListener('click', toggleChat);
    elements.closeChat.addEventListener('click', hideChat);
    elements.sendMessage.addEventListener('click', sendMessage);
    elements.chatInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') sendMessage();
    });
    elements.infoButton.addEventListener('click', showInfoModal);
    elements.closeInfo.addEventListener('click', hideInfoModal);
    
    // Timer button listeners
    elements.timerButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const time = this.dataset.time;
            if (time === 'custom') {
                showCustomInput();
            } else {
                startMeditation(parseInt(time));
            }
        });
    });
    
    elements.startCustom.addEventListener('click', startCustomMeditation);
    
    // Close modals when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === elements.timerModal) hideTimerModal();
        if (e.target === elements.infoModal) hideInfoModal();
    });
}

// Navigation functions
function showTimerModal() {
    elements.timerModal.classList.add('active');
}

function hideTimerModal() {
    elements.timerModal.classList.remove('active');
    elements.customTimeInput.classList.add('hidden');
}

function showCustomInput() {
    elements.customTimeInput.classList.remove('hidden');
}

function startCustomMeditation() {
    const minutes = parseInt(elements.customMinutes.value) || 0;
    const seconds = parseInt(elements.customSeconds.value) || 0;
    const totalSeconds = minutes * 60 + seconds;
    
    if (totalSeconds > 0) {
        startMeditation(totalSeconds);
    }
}

function startMeditation(seconds) {
    meditationTime = seconds;
    isMeditating = true;
    
    hideTimerModal();
    showMeditationScreen();
    startTimer();
    startBackgroundMusic();
    updateQuote();
    
    // Add wavy animation to tagline
    const tagline = document.querySelector('.tagline');
    if (tagline) {
        tagline.classList.add('meditation-wavy');
    }
    
    // Show typing indicator in chatbot
    showTypingIndicator();
    
    // Schedule AI feedback after meditation
    setTimeout(() => {
        if (isMeditating) {
            hideTypingIndicator();
            showAIFeedback();
        }
    }, seconds * 1000);
}

function startTimer() {
    let timeLeft = meditationTime;
    
    function updateTimer() {
        if (timeLeft <= 0) {
            completeMeditation();
            return;
        }
        
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        elements.timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        timeLeft--;
        currentTimer = setTimeout(updateTimer, 1000);
    }
    
    updateTimer();
}

function completeMeditation() {
    isMeditating = false;
    clearTimeout(currentTimer);
    stopBackgroundMusic();
    
    // Remove wavy animation from tagline
    const tagline = document.querySelector('.tagline');
    if (tagline) {
        tagline.classList.remove('meditation-wavy');
    }
    
    // Update stats
    meditationStats.totalTime += meditationTime;
    meditationStats.sessions++;
    meditationStats.calmScore = Math.min(100, Math.floor(meditationStats.totalTime / 60) * 2);
    
    saveStats();
    showDashboard();
}

function stopMeditation() {
    if (confirm('Are you sure you want to end this session?')) {
        isMeditating = false;
        clearTimeout(currentTimer);
        stopBackgroundMusic();
        
        // Remove wavy animation from tagline
        const tagline = document.querySelector('.tagline');
        if (tagline) {
            tagline.classList.remove('meditation-wavy');
        }
        
        showDashboard();
    }
}

function showMeditationScreen() {
    elements.landingPage.classList.remove('active');
    elements.dashboard.classList.remove('active');
    elements.meditationScreen.classList.add('active');
}

function showDashboard() {
    elements.landingPage.classList.remove('active');
    elements.meditationScreen.classList.remove('active');
    elements.dashboard.classList.add('active');
    updateDashboard();
}

function showLandingPage() {
    elements.meditationScreen.classList.remove('active');
    elements.dashboard.classList.remove('active');
    elements.landingPage.classList.add('active');
    
    // Remove wavy animation from tagline when returning to landing page
    const tagline = document.querySelector('.tagline');
    if (tagline) {
        tagline.classList.remove('meditation-wavy');
    }
}

// Quote system
function updateQuote() {
    if (!isMeditating) return;
    
    const randomQuote = meditationQuotes[Math.floor(Math.random() * meditationQuotes.length)];
    elements.currentQuote.style.opacity = '0';
    
    setTimeout(() => {
        elements.currentQuote.textContent = randomQuote;
        elements.currentQuote.style.opacity = '1';
        
        if (isMeditating) {
            setTimeout(updateQuote, 6000);
        }
    }, 500);
}

// AI Chatbot functions
function toggleChat() {
    if (elements.chatWindow.classList.contains('hidden')) {
        showChat();
    } else {
        hideChat();
    }
}

function showChat() {
    elements.chatWindow.classList.remove('hidden');
    elements.chatInput.focus();
}

function hideChat() {
    elements.chatWindow.classList.add('hidden');
}

function showTypingIndicator() {
    const typingIndicator = elements.chatBubble.querySelector('.typing-indicator');
    typingIndicator.classList.remove('hidden');
}

function hideTypingIndicator() {
    const typingIndicator = elements.chatBubble.querySelector('.typing-indicator');
    typingIndicator.classList.add('hidden');
}

async function sendMessage() {
    const message = elements.chatInput.value.trim();
    if (!message) return;
    
    // Add user message
    addMessage(message, 'user');
    elements.chatInput.value = '';
    
    // Show typing indicator
    showTypingIndicator();
    
    try {
        // Get AI response
        const aiResponse = await generateAIResponse(message);
        hideTypingIndicator();
        addMessage(aiResponse, 'ai');
    } catch (error) {
        console.error('Error getting AI response:', error);
        hideTypingIndicator();
        addMessage("I'm sorry, I'm having trouble responding right now. Please try again later.", 'ai');
    }
}

// Gemini AI API configuration
const GEMINI_API_KEY = 'AIzaSyCEOnaikZoX6xBZUxh4414z0AFHHGHTHQ4';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// Enhanced AI response generation with Gemini API
async function generateAIResponse(userMessage) {
    try {
        // First try to get response from Gemini API
        const aiResponse = await callGeminiAPI(userMessage);
        if (aiResponse) {
            return aiResponse;
        }
    } catch (error) {
        console.log('Gemini API failed, using fallback responses:', error);
    }
    
    // Fallback to predefined responses if API fails
    return getFallbackResponse(userMessage);
}

// Call Gemini API
async function callGeminiAPI(userMessage) {
    try {
        const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `You are Acharya, a wise meditation guide. Respond to this user question about meditation, mindfulness, or general wellness in a helpful, encouraging, and concise way (max 2-3 sentences). User message: ${userMessage}`
                    }]
                }]
            })
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
            const aiText = data.candidates[0].content.parts[0].text;
            return aiText.trim();
        } else {
            throw new Error('Invalid API response format');
        }
    } catch (error) {
        console.error('Gemini API error:', error);
        return null;
    }
}

// Fallback responses if API fails
function getFallbackResponse(userMessage) {
    const lowerMessage = userMessage.toLowerCase();
    
    // Meditation related responses
    if (lowerMessage.includes('meditation') || lowerMessage.includes('meditate')) {
        const responses = [
            "Meditation is a wonderful practice for finding inner peace. Start with short sessions and gradually increase the duration. Remember, consistency is key! 🌟",
            "Meditation helps you connect with your inner self. Try focusing on your breath and letting thoughts pass like clouds. ☁️",
            "Great question! Meditation is about being present in the moment. Even 5 minutes daily can transform your life! ✨"
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    } 
    
    // Breathing related responses
    else if (lowerMessage.includes('breath') || lowerMessage.includes('breathing')) {
        const responses = [
            "Focus on your breath - it's your anchor to the present moment. Inhale deeply, exhale slowly. Let each breath bring you closer to calm. 🌬️",
            "Breathing is the foundation of meditation. Try counting your breaths: inhale for 4, hold for 4, exhale for 6. 🧘‍♀️",
            "Your breath is always with you. Use it as a tool to find peace whenever you feel stressed or overwhelmed. 💫"
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    } 
    
    // Stress and anxiety responses
    else if (lowerMessage.includes('stress') || lowerMessage.includes('anxiety') || lowerMessage.includes('worried')) {
        const responses = [
            "Stress and anxiety are natural, but meditation can help you manage them. Try focusing on your breath and letting thoughts pass like clouds. ☁️",
            "When you feel stressed, take a moment to breathe deeply. Remember, this too shall pass. You're stronger than you think! 💪",
            "Stress is your body's way of responding to challenges. Meditation helps you respond with calmness instead of reactivity. 🌸"
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    } 
    
    // Focus and concentration responses
    else if (lowerMessage.includes('focus') || lowerMessage.includes('concentration') || lowerMessage.includes('distracted')) {
        const responses = [
            "Improving focus takes practice. Start with shorter sessions and gradually build up. Your mind is like a muscle - it gets stronger with exercise! 💪",
            "When your mind wanders, gently bring it back to your breath. This is the practice of meditation - returning to the present moment. 🎯",
            "Distractions are normal! Each time you bring your attention back, you're strengthening your focus muscle. Keep going! 🌟"
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    } 
    
    // Time and duration responses
    else if (lowerMessage.includes('time') || lowerMessage.includes('duration') || lowerMessage.includes('how long')) {
        const responses = [
            "The best meditation duration is what works for you! Start with 1-2 minutes and gradually increase. Even 5 minutes daily can make a huge difference! ⏰",
            "Quality over quantity! A focused 5-minute session is better than a distracted 30-minute one. Start small and build up! 🌱",
            "There's no perfect time - morning, noon, or night. The important thing is consistency. Find what fits your schedule! 📅"
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    } 
    
    // General meditation guidance
    else if (lowerMessage.includes('how') || lowerMessage.includes('what') || lowerMessage.includes('why')) {
        const responses = [
            "That's an interesting question! Meditation can help with many aspects of life. Would you like to know more about a specific technique? 🤔",
            "Great question! Meditation is a journey of self-discovery. Each session teaches you something new about yourself. 🌟",
            "Wonderful curiosity! Meditation is about exploring your inner world. What would you like to explore today? ✨"
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    } 
    
    // Default response
    else {
        const responses = [
            "That's fascinating! Meditation can help you explore that topic from a place of calm awareness. 🌌",
            "Interesting thought! In meditation, we learn to observe our thoughts without judgment. Would you like to explore this further? 🧘‍♀️",
            "Thank you for sharing! Meditation helps us see things from different perspectives. Keep exploring! ✨"
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    }
}

function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    messageDiv.appendChild(paragraph);
    
    elements.chatMessages.appendChild(messageDiv);
    elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
}



// AI Feedback system
function showAIFeedback() {
    let response;
    if (meditationTime <= 30) {
        response = aiResponses.short[Math.floor(Math.random() * aiResponses.short.length)];
    } else if (meditationTime <= 120) {
        response = aiResponses.medium[Math.floor(Math.random() * aiResponses.medium.length)];
    } else {
        response = aiResponses.long[Math.floor(Math.random() * aiResponses.long.length)];
    }
    
    elements.aiMessage.textContent = response;
}

// Dashboard functions
function updateDashboard() {
    const totalMinutes = Math.floor(meditationStats.totalTime / 60);
    elements.totalTime.textContent = `${totalMinutes} min`;
    elements.totalSessions.textContent = meditationStats.sessions;
    elements.calmScore.textContent = `${meditationStats.calmScore}%`;
    
    if (meditationStats.sessions > 0) {
        showAIFeedback();
    }
}

// Stats management
function saveStats() {
    localStorage.setItem('meditationStats', JSON.stringify(meditationStats));
}

function loadStats() {
    const saved = localStorage.getItem('meditationStats');
    if (saved) {
        meditationStats = JSON.parse(saved);
        updateDashboard();
    }
}

// Audio functions
function startRelaxMusic() {
    elements.relaxMusic.volume = 0.4;
    elements.relaxMusic.play().catch(e => console.log('Relax music autoplay blocked'));
}

function startBackgroundMusic() {
    // Fade out relax music
    fadeOutAudio(elements.relaxMusic, 2000);
    
    // Fade in meditation music
    elements.backgroundMusic.volume = 0;
    elements.backgroundMusic.play().catch(e => console.log('Meditation music autoplay blocked'));
    fadeInAudio(elements.backgroundMusic, 2000, 0.3);
}

function stopBackgroundMusic() {
    // Fade out meditation music
    fadeOutAudio(elements.backgroundMusic, 3000);
    
    // Fade in relax music after meditation music fades
    setTimeout(() => {
        elements.relaxMusic.volume = 0;
        elements.relaxMusic.play().catch(e => console.log('Relax music play failed'));
        fadeInAudio(elements.relaxMusic, 2000, 0.4);
    }, 1000);
}

function fadeInAudio(audioElement, duration, targetVolume) {
    const startVolume = 0;
    const volumeStep = (targetVolume - startVolume) / (duration / 50);
    let currentVolume = startVolume;
    
    const fadeInterval = setInterval(() => {
        currentVolume += volumeStep;
        if (currentVolume >= targetVolume) {
            audioElement.volume = targetVolume;
            clearInterval(fadeInterval);
        } else {
            audioElement.volume = currentVolume;
        }
    }, 50);
}

function fadeOutAudio(audioElement, duration) {
    const startVolume = audioElement.volume;
    const volumeStep = startVolume / (duration / 50);
    let currentVolume = startVolume;
    
    const fadeInterval = setInterval(() => {
        currentVolume -= volumeStep;
        if (currentVolume <= 0) {
            audioElement.volume = 0;
            audioElement.pause();
            clearInterval(fadeInterval);
        } else {
            audioElement.volume = currentVolume;
        }
    }, 50);
}

function playBellSound() {
    const bellSound = document.getElementById('bell-sound');
    if (bellSound) {
        bellSound.currentTime = 0;
        bellSound.volume = 0.4;
        bellSound.play().catch(e => console.log('Bell sound play failed'));
    }
}

// Add click sound to all interactive elements
function addClickSounds() {
    const interactiveElements = document.querySelectorAll('button, input, .chat-bubble, .info-button, .timer-btn, .modal, .chat-window');
    
    interactiveElements.forEach(element => {
        element.addEventListener('click', playBellSound);
    });
    
    // Also add to document for general clicks
    document.addEventListener('click', function(e) {
        if (e.target.tagName !== 'BODY') {
            playBellSound();
        }
    });
}

// Info modal functions
function showInfoModal() {
    elements.infoModal.classList.add('active');
}

function hideInfoModal() {
    elements.infoModal.classList.remove('active');
}

// Starry night background animation
function createStarField() {
    const starsContainer = document.querySelector('.stars');
    const starCount = 150;
    
    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        const size = Math.random() * 3 + 1;
        star.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation-delay: ${Math.random() * 3}s;
        `;
        starsContainer.appendChild(star);
    }
}

// Create shooting stars
function createShootingStars() {
    const starsContainer = document.querySelector('.stars');
    
    setInterval(() => {
        if (Math.random() > 0.7) {
            const shootingStar = document.createElement('div');
            shootingStar.className = 'shooting-star';
            shootingStar.style.cssText = `
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 50}%;
                animation-delay: 0s;
            `;
            starsContainer.appendChild(shootingStar);
            
            // Remove shooting star after animation
            setTimeout(() => {
                if (shootingStar.parentNode) {
                    shootingStar.parentNode.removeChild(shootingStar);
                }
            }, 3000);
        }
    }, 2000);
}

// Create floating clouds
function createClouds() {
    const cloudsContainer = document.querySelector('.clouds');
    const cloudCount = 5;
    
    for (let i = 0; i < cloudCount; i++) {
        const cloud = document.createElement('div');
        cloud.className = 'cloud';
        const size = Math.random() * 100 + 50;
        cloud.style.cssText = `
            width: ${size}px;
            height: ${size * 0.6}px;
            top: ${Math.random() * 60 + 20}%;
            animation-delay: ${Math.random() * 20}s;
        `;
        
        // Add cloud parts
        const cloudPart1 = document.createElement('div');
        cloudPart1.style.cssText = `
            position: absolute;
            width: ${size * 0.4}px;
            height: ${size * 0.4}px;
            top: ${size * 0.1}px;
            left: ${size * 0.1}px;
        `;
        
        const cloudPart2 = document.createElement('div');
        cloudPart2.style.cssText = `
            position: absolute;
            width: ${size * 0.3}px;
            height: ${size * 0.3}px;
            top: ${size * 0.2}px;
            left: ${size * 0.3}px;
        `;
        
        cloud.appendChild(cloudPart1);
        cloud.appendChild(cloudPart2);
        cloudsContainer.appendChild(cloud);
    }
}



// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        if (elements.timerModal.classList.contains('active')) {
            hideTimerModal();
        } else if (elements.infoModal.classList.contains('active')) {
            hideInfoModal();
        } else if (!elements.chatWindow.classList.contains('hidden')) {
            hideChat();
        }
    }
    
    if (e.key === ' ' && isMeditating) {
        e.preventDefault();
        stopMeditation();
    }
});

// Add touch gestures for mobile
let touchStartY = 0;
let touchEndY = 0;

document.addEventListener('touchstart', function(e) {
    touchStartY = e.changedTouches[0].screenY;
});

document.addEventListener('touchend', function(e) {
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
});

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartY - touchEndY;
    
    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0 && elements.landingPage.classList.contains('active')) {
            // Swipe up on landing page - show timer modal
            showTimerModal();
        } else if (diff < 0 && elements.meditationScreen.classList.contains('active')) {
            // Swipe down on meditation screen - stop meditation
            stopMeditation();
        }
    }
}



// Add loading animation
window.addEventListener('load', function() {
    document.body.classList.add('loaded');
    
    // Add entrance animations
    const title = document.querySelector('.main-title');
    const tagline = document.querySelector('.tagline');
    const button = document.querySelector('.glow-button');
    
    if (title && tagline && button) {
        setTimeout(() => title.style.opacity = '1', 100);
        setTimeout(() => tagline.style.opacity = '1', 300);
        setTimeout(() => button.style.opacity = '1', 500);
    }
});

// Add some ambient sound effects (optional)
function createAmbientSounds() {
    // This would integrate with Web Audio API for more sophisticated soundscapes
    // For now, we'll use the background music element
    console.log('Ambient sounds ready');
}

// Initialize ambient sounds
setTimeout(createAmbientSounds, 2000);
