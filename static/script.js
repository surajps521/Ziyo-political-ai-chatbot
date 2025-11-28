const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const chatForm = document.getElementById('chatForm');
const aiParticlesContainer = document.getElementById('aiParticles');
const canvas = document.getElementById('aiCanvas');
const ctx = canvas.getContext('2d');
const sidebarToggle = document.getElementById('sidebarToggle');
const chatSidebar = document.querySelector('.chat-sidebar');
const sidebarClose = document.getElementById('sidebarClose');
const chatHistoryList = document.getElementById('chatHistoryList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

let chatHistory = [];

function loadChatHistory() {
    const saved = localStorage.getItem('chatHistory');
    if (saved) {
        chatHistory = JSON.parse(saved);
        updateHistoryDisplay();
    }
}

function saveChatHistory() {
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
}

function addToHistory(message, isUser) {
    const timestamp = new Date().toLocaleTimeString();
    const historyItem = {
        message: message.substring(0, 100),
        isUser: isUser,
        time: timestamp,
        fullMessage: message
    };
    
    chatHistory.unshift(historyItem);
    
    if (chatHistory.length > 50) {
        chatHistory.pop();
    }
    
    saveChatHistory();
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    if (chatHistory.length === 0) {
        chatHistoryList.innerHTML = '<p class="no-history">No chat history yet</p>';
        return;
    }
    
    chatHistoryList.innerHTML = chatHistory.map((item, index) => `
        <div class="history-item ${item.isUser ? 'user-item' : 'bot-item'}" title="${item.time}">
            <strong>${item.isUser ? 'You:' : 'AI:'}</strong> ${item.message}${item.message.length === 100 ? '...' : ''}
        </div>
    `).join('');
}

sidebarToggle.addEventListener('click', () => {
    chatSidebar.classList.toggle('active');
});

sidebarClose.addEventListener('click', () => {
    chatSidebar.classList.remove('active');
});

document.addEventListener('click', (e) => {
    if (!chatSidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
        chatSidebar.classList.remove('active');
    }
});

clearHistoryBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all chat history?')) {
        chatHistory = [];
        saveChatHistory();
        updateHistoryDisplay();
    }
});

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let nodes = [];
const nodeCount = 40;

function initializeNodes() {
    nodes = [];
    for (let i = 0; i < nodeCount; i++) {
        nodes.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            radius: Math.random() * 2 + 1,
            opacity: Math.random() * 0.5 + 0.3
        });
    }
}

function drawConnections() {
    const maxDistance = 200;
    
    for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < maxDistance) {
                const opacity = (1 - distance / maxDistance) * 0.3;
                ctx.strokeStyle = `rgba(102, 126, 234, ${opacity})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(nodes[i].x, nodes[i].y);
                ctx.lineTo(nodes[j].x, nodes[j].y);
                ctx.stroke();
            }
        }
    }
}

function drawNodes() {
    nodes.forEach(node => {
        ctx.fillStyle = `rgba(102, 126, 234, ${node.opacity})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = `rgba(102, 126, 234, ${node.opacity * 0.5})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + 2, 0, Math.PI * 2);
        ctx.stroke();
    });
}

function updateNodes() {
    nodes.forEach(node => {
        node.x += node.vx;
        node.y += node.vy;
        
        if (node.x < 0 || node.x > canvas.width) node.vx *= -1;
        if (node.y < 0 || node.y > canvas.height) node.vy *= -1;
        
        node.x = Math.max(0, Math.min(canvas.width, node.x));
        node.y = Math.max(0, Math.min(canvas.height, node.y));
        
        node.opacity += (Math.random() - 0.5) * 0.05;
        node.opacity = Math.max(0.2, Math.min(0.8, node.opacity));
    });
}

function animateNeuralNetwork() {
    ctx.fillStyle = 'rgba(10, 14, 39, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    drawConnections();
    updateNodes();
    drawNodes();
    
    requestAnimationFrame(animateNeuralNetwork);
}

function generateAIParticles() {
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDuration = (Math.random() * 10 + 20) + 's';
        particle.style.animationDelay = Math.random() * 5 + 's';
        particle.style.opacity = Math.random() * 0.7 + 0.3;
        aiParticlesContainer.appendChild(particle);
    }
}

// Handle window resize
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// Function to add a message to the chat
function addMessage(message, isUser) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = message;
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    // Add to history
    addToHistory(message, isUser);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showLoadingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    messageDiv.id = 'loading-message';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content loading';
    contentDiv.innerHTML = '<span></span><span></span><span></span>';
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeLoadingIndicator() {
    const loadingMessage = document.getElementById('loading-message');
    if (loadingMessage) {
        loadingMessage.remove();
    }
}

async function sendMessage(e) {
    e.preventDefault();
    
    const message = userInput.value.trim();
    
    if (!message) {
        return;
    }
    
    addMessage(message, true);
    
    userInput.value = '';
    
    showLoadingIndicator();
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message })
        });
        
        removeLoadingIndicator();
        
        if (!response.ok) {
            const errorData = await response.json();
            addMessage(`Error: ${errorData.error || 'Unable to get response'}`, false);
            return;
        }
        
        const data = await response.json();
        
        addMessage(data.bot_response, false);
        
    } catch (error) {
        removeLoadingIndicator();
        addMessage(`Error: ${error.message}`, false);
    }
}

chatForm.addEventListener('submit', sendMessage);

window.addEventListener('load', () => {
    userInput.focus();
    generateAIParticles();
    initializeNodes();
    animateNeuralNetwork();
    loadChatHistory();
});
