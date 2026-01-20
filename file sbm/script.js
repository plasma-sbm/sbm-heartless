// script.js for SBM Heartless Website

// DOM Elements
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const publishButton = document.getElementById('publish-article');
const saveDraftButton = document.getElementById('save-draft');
const clearButton = document.getElementById('clear-form');
const articlesContainer = document.querySelector('.articles-container');
const articlesPlaceholder = document.getElementById('articles-placeholder');
const defaultArticle = document.getElementById('default-article');
const successModal = document.getElementById('success-modal');
const closeModal = document.querySelector('.close-modal');
const modalOk = document.getElementById('modal-ok');
const articleTitle = document.getElementById('article-title');
const articleContent = document.getElementById('article-content');
const articleTags = document.getElementById('article-tags');

// Current year for footer
document.getElementById('current-year').textContent = new Date().getFullYear();

// Menu Toggle
menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    menuToggle.innerHTML = navLinks.classList.contains('active') 
        ? '<i class="fas fa-times"></i>' 
        : '<i class="fas fa-bars"></i>';
});

// Close menu when clicking on a link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
    });
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
        navLinks.classList.remove('active');
        menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
    }
});

// Initialize articles from localStorage on page load
document.addEventListener('DOMContentLoaded', () => {
    loadArticles();
    loadDraft();
    
    // Add typing effect to hero text
    addTypingEffect();
    
    // Add floating effect to elements
    enhanceFloatingElements();
});

// Load articles from localStorage
function loadArticles() {
    let articles = JSON.parse(localStorage.getItem('sbm-heartless-articles')) || [];
    
    if (articles.length > 0) {
        articlesPlaceholder.style.display = 'none';
        if (defaultArticle) {
            defaultArticle.style.display = 'none';
        }
        
        // Sort articles by timestamp (newest first)
        articles.sort((a, b) => b.timestamp - a.timestamp);
        
        // Add each article to the page
        articles.forEach(article => {
            addArticleToPage(article);
        });
    } else {
        articlesPlaceholder.style.display = 'block';
        if (defaultArticle) {
            defaultArticle.style.display = 'block';
        }
    }
}

// Load draft from localStorage
function loadDraft() {
    const draft = JSON.parse(localStorage.getItem('sbm-heartless-draft'));
    if (draft) {
        articleTitle.value = draft.title || '';
        articleContent.value = draft.content || '';
        articleTags.value = draft.tags || '';
        
        // Show draft loaded notification
        showToast('Draft loaded from last session', 'info');
    }
}

// Publish Article
publishButton.addEventListener('click', () => {
    const title = articleTitle.value.trim();
    const content = articleContent.value.trim();
    const tags = articleTags.value.trim();
    
    if (!title || !content) {
        showToast('Please add a title and some content to your article', 'error');
        return;
    }
    
    // Create article object
    const article = {
        id: Date.now(),
        title,
        content,
        tags: tags ? tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : ['Uncategorized'],
        date: new Date().toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }),
        timestamp: Date.now()
    };
    
    // Save to localStorage
    saveArticle(article);
    
    // Add to the page
    addArticleToPage(article);
    
    // Show success modal with random message
    const messages = [
        "Thought preserved in the void.",
        "Your pain has been documented.",
        "The darkness has heard you.",
        "Another fragment of your soul saved.",
        "Your truth has been recorded."
    ];
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    document.querySelector('#success-modal h3').textContent = 'Thought Preserved';
    document.querySelector('#success-modal p').textContent = randomMessage;
    successModal.style.display = 'flex';
    
    // Clear form
    clearForm();
    
    // Clear draft
    localStorage.removeItem('sbm-heartless-draft');
    
    // Add visual effect
    addPublishEffect();
});

// Save Draft
saveDraftButton.addEventListener('click', () => {
    const title = articleTitle.value.trim();
    const content = articleContent.value.trim();
    const tags = articleTags.value.trim();
    
    if (!title && !content && !tags) {
        showToast('There is nothing to save.', 'warning');
        return;
    }
    
    // Save to localStorage
    const draft = {
        title,
        content,
        tags,
        savedAt: new Date().toLocaleTimeString()
    };
    
    localStorage.setItem('sbm-heartless-draft', JSON.stringify(draft));
    
    // Show notification
    showToast('Fragment saved for later', 'success');
    
    // Add visual effect
    addSaveEffect();
});

// Clear Form
clearButton.addEventListener('click', () => {
    if (articleTitle.value.trim() || articleContent.value.trim() || articleTags.value.trim()) {
        if (confirm('Are you sure you want to erase everything? This cannot be undone.')) {
            clearForm();
            showToast('Form cleared', 'info');
            
            // Clear draft from localStorage
            localStorage.removeItem('sbm-heartless-draft');
        }
    } else {
        showToast('Form is already empty', 'info');
    }
});

// Close Modal
closeModal.addEventListener('click', () => {
    successModal.style.display = 'none';
});

modalOk.addEventListener('click', () => {
    successModal.style.display = 'none';
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === successModal) {
        successModal.style.display = 'none';
    }
});

// Auto-save draft every 30 seconds
setInterval(() => {
    const title = articleTitle.value.trim();
    const content = articleContent.value.trim();
    const tags = articleTags.value.trim();
    
    if (title || content || tags) {
        const draft = {
            title,
            content,
            tags,
            savedAt: new Date().toLocaleTimeString()
        };
        
        localStorage.setItem('sbm-heartless-draft', JSON.stringify(draft));
        
        // Show auto-save indicator
        const autoSaveIndicator = document.getElementById('auto-save-indicator');
        if (!autoSaveIndicator) {
            const indicator = document.createElement('div');
            indicator.id = 'auto-save-indicator';
            indicator.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: rgba(255, 71, 87, 0.9);
                color: white;
                padding: 5px 10px;
                border-radius: 4px;
                font-size: 0.8rem;
                font-family: 'Roboto Mono', monospace;
                z-index: 1000;
                opacity: 0;
                transition: opacity 0.3s;
            `;
            document.body.appendChild(indicator);
        }
        
        const indicator = document.getElementById('auto-save-indicator');
        indicator.textContent = 'Auto-saved';
        indicator.style.opacity = '1';
        
        setTimeout(() => {
            indicator.style.opacity = '0';
        }, 1000);
    }
}, 30000); // 30 seconds

// Function to save article to localStorage
function saveArticle(article) {
    let articles = JSON.parse(localStorage.getItem('sbm-heartless-articles')) || [];
    articles.unshift(article); // Add new article to the beginning
    localStorage.setItem('sbm-heartless-articles', JSON.stringify(articles));
}

// Function to add article to the page
function addArticleToPage(article) {
    // Hide placeholder if it's visible
    articlesPlaceholder.style.display = 'none';
    
    // Hide default article
    if (defaultArticle) {
        defaultArticle.style.display = 'none';
    }
    
    // Create article card
    const articleCard = document.createElement('div');
    articleCard.className = 'article-card';
    articleCard.dataset.id = article.id;
    
    // Create tags HTML
    let tagsHtml = '';
    if (article.tags && article.tags.length > 0) {
        article.tags.forEach(tag => {
            tagsHtml += `<span class="article-tag">${tag}</span>`;
        });
    }
    
    // Format content with paragraphs
    const formattedContent = article.content
        .split('\n')
        .filter(para => para.trim().length > 0)
        .map(para => `<p>${para}</p>`)
        .join('');
    
    // Set article content
    articleCard.innerHTML = `
        <div class="article-header">
            <h3>${article.title}</h3>
            <span class="article-date">${article.date}</span>
        </div>
        <div class="article-content">
            ${formattedContent}
        </div>
        <div class="article-footer">
            ${tagsHtml}
            <button class="delete-article" title="Delete this thought">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    // Add delete functionality
    const deleteButton = articleCard.querySelector('.delete-article');
    deleteButton.addEventListener('click', function(e) {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this thought forever?')) {
            deleteArticle(article.id);
            
            // Add fade out animation
            articleCard.style.opacity = '0';
            articleCard.style.transform = 'translateY(20px)';
            articleCard.style.transition = 'all 0.5s ease';
            
            setTimeout(() => {
                articleCard.remove();
                
                // Show placeholder if no articles left
                const remainingArticles = document.querySelectorAll('.article-card:not(#default-article)').length;
                if (remainingArticles === 0) {
                    articlesPlaceholder.style.display = 'block';
                    if (defaultArticle) {
                        defaultArticle.style.display = 'block';
                    }
                }
            }, 500);
            
            showToast('Thought deleted', 'warning');
        }
    });
    
    // Add click effect
    articleCard.addEventListener('click', function(e) {
        if (!e.target.closest('.delete-article')) {
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 200);
        }
    });
    
    // Add to page (at the beginning) with fade-in animation
    articleCard.style.opacity = '0';
    articleCard.style.transform = 'translateY(30px)';
    articlesContainer.prepend(articleCard);
    
    // Trigger animation
    setTimeout(() => {
        articleCard.style.opacity = '1';
        articleCard.style.transform = 'translateY(0)';
        articleCard.style.transition = 'all 0.6s ease';
    }, 50);
}

// Function to delete article from localStorage
function deleteArticle(id) {
    let articles = JSON.parse(localStorage.getItem('sbm-heartless-articles')) || [];
    articles = articles.filter(article => article.id != id);
    localStorage.setItem('sbm-heartless-articles', JSON.stringify(articles));
}

// Function to clear the form
function clearForm() {
    articleTitle.value = '';
    articleContent.value = '';
    articleTags.value = '';
    
    // Reset focus
    articleTitle.focus();
}

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

// Toast notification function
function showToast(message, type = 'info') {
    // Remove existing toasts
    const existingToasts = document.querySelectorAll('.toast');
    existingToasts.forEach(toast => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    });
    
    // Create toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    // Style the toast
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 8px;
        color: white;
        font-family: 'Roboto Mono', monospace;
        font-size: 0.9rem;
        z-index: 9999;
        opacity: 0;
        transform: translateX(100px);
        transition: all 0.3s ease;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.1);
    `;
    
    // Set color based on type
    const colors = {
        success: 'rgba(76, 175, 80, 0.9)',
        error: 'rgba(244, 67, 54, 0.9)',
        warning: 'rgba(255, 152, 0, 0.9)',
        info: 'rgba(33, 150, 243, 0.9)'
    };
    
    toast.style.backgroundColor = colors[type] || colors.info;
    
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(0)';
    }, 10);
    
    // Remove after 4 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 4000);
}

// Add typing effect to hero text
function addTypingEffect() {
    const heroText = document.querySelector('.hero-text');
    if (!heroText) return;
    
    const originalText = heroText.textContent;
    heroText.textContent = '';
    
    let i = 0;
    const speed = 30; // typing speed in ms
    
    function typeWriter() {
        if (i < originalText.length) {
            heroText.textContent += originalText.charAt(i);
            i++;
            setTimeout(typeWriter, speed);
        }
    }
    
    // Start typing after a short delay
    setTimeout(typeWriter, 1000);
}

// Add visual effects to floating elements
function enhanceFloatingElements() {
    const floatingElements = document.querySelectorAll('.floating-element');
    
    floatingElements.forEach((element, index) => {
        // Add random rotation
        const randomRotation = Math.random() * 20 - 10;
        element.style.transform = `rotate(${randomRotation}deg)`;
        
        // Add glow effect on hover
        element.addEventListener('mouseenter', () => {
            element.style.boxShadow = '0 0 30px rgba(255, 71, 87, 0.6)';
            element.style.transform = `scale(1.1) rotate(${randomRotation}deg)`;
        });
        
        element.addEventListener('mouseleave', () => {
            element.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.3)';
            element.style.transform = `rotate(${randomRotation}deg)`;
        });
    });
}

// Add visual effect when publishing
function addPublishEffect() {
    // Create fire effect
    const fireEffect = document.createElement('div');
    fireEffect.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 100px;
        height: 100px;
        background: radial-gradient(circle, rgba(255,71,87,0.8) 0%, rgba(255,71,87,0) 70%);
        border-radius: 50%;
        z-index: 9998;
        pointer-events: none;
        opacity: 0;
    `;
    
    document.body.appendChild(fireEffect);
    
    // Animate
    fireEffect.animate([
        { opacity: 0, transform: 'translate(-50%, -50%) scale(0)' },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1.5)' },
        { opacity: 0, transform: 'translate(-50%, -50%) scale(2)' }
    ], {
        duration: 800,
        easing: 'ease-out'
    });
    
    // Remove after animation
    setTimeout(() => {
        if (fireEffect.parentNode) {
            fireEffect.parentNode.removeChild(fireEffect);
        }
    }, 800);
}

// Add visual effect when saving
function addSaveEffect() {
    const saveButton = saveDraftButton;
    
    // Add pulse effect
    saveButton.style.animation = 'pulse 0.5s ease';
    
    setTimeout(() => {
        saveButton.style.animation = '';
    }, 500);
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
    }
    
    .article-card {
        transition: all 0.3s ease;
    }
    
    .delete-article {
        background: rgba(255, 71, 87, 0.1);
        border: 1px solid rgba(255, 71, 87, 0.3);
        color: #ff4757;
        padding: 8px 12px;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.3s;
        font-size: 0.9rem;
        margin-left: auto;
    }
    
    .delete-article:hover {
        background: rgba(255, 71, 87, 0.2);
        transform: scale(1.1);
    }
    
    /* Scrollbar styling */
    ::-webkit-scrollbar {
        width: 10px;
    }
    
    ::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.05);
    }
    
    ::-webkit-scrollbar-thumb {
        background: rgba(255, 71, 87, 0.5);
        border-radius: 5px;
    }
    
    ::-webkit-scrollbar-thumb:hover {
        background: rgba(255, 71, 87, 0.8);
    }
`;
document.head.appendChild(style);

// Add word count to textarea
articleContent.addEventListener('input', function() {
    const wordCount = this.value.trim().split(/\s+/).filter(word => word.length > 0).length;
    
    let wordCountDisplay = document.getElementById('word-count');
    if (!wordCountDisplay) {
        wordCountDisplay = document.createElement('div');
        wordCountDisplay.id = 'word-count';
        wordCountDisplay.style.cssText = `
            position: absolute;
            bottom: 10px;
            right: 10px;
            color: #888;
            font-size: 0.8rem;
            font-family: 'Roboto Mono', monospace;
        `;
        this.parentNode.style.position = 'relative';
        this.parentNode.appendChild(wordCountDisplay);
    }
    
    wordCountDisplay.textContent = `${wordCount} words`;
    
    // Change color based on word count
    if (wordCount === 0) {
        wordCountDisplay.style.color = '#888';
    } else if (wordCount < 100) {
        wordCountDisplay.style.color = '#ff4757';
    } else {
        wordCountDisplay.style.color = '#6c63ff';
    }
});

// Add dark mode toggle (optional feature)
function addDarkModeToggle() {
    const toggleButton = document.createElement('button');
    toggleButton.id = 'dark-mode-toggle';
    toggleButton.innerHTML = '<i class="fas fa-moon"></i>';
    toggleButton.title = 'Toggle Dark Mode';
    toggleButton.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        background: rgba(255, 71, 87, 0.9);
        color: white;
        border: none;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        cursor: pointer;
        z-index: 1000;
        font-size: 1.2rem;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        transition: all 0.3s;
    `;
    
    document.body.appendChild(toggleButton);
    
    // Check for saved theme preference
    const currentTheme = localStorage.getItem('sbm-heartless-theme');
    if (currentTheme === 'light') {
        document.body.classList.add('light-mode');
        toggleButton.innerHTML = '<i class="fas fa-sun"></i>';
    }
    
    toggleButton.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        
        if (document.body.classList.contains('light-mode')) {
            toggleButton.innerHTML = '<i class="fas fa-sun"></i>';
            localStorage.setItem('sbm-heartless-theme', 'light');
            showToast('Light mode activated', 'info');
        } else {
            toggleButton.innerHTML = '<i class="fas fa-moon"></i>';
            localStorage.setItem('sbm-heartless-theme', 'dark');
            showToast('Dark mode activated', 'info');
        }
    });
}

// Uncomment to enable dark mode toggle
// addDarkModeToggle();

// Add CSS for light mode
const lightModeCSS = `
    body.light-mode {
        background-color: #f5f5f5;
        color: #333;
    }
    
    body.light-mode .hero-text,
    body.light-mode .article-content,
    body.light-mode p {
        color: #555;
    }
    
    body.light-mode .navbar {
        background-color: rgba(255, 255, 255, 0.95);
        box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
    }
    
    body.light-mode .article-card {
        background: white;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    }
    
    body.light-mode .write-container {
        background: white;
    }
`;

const lightModeStyle = document.createElement('style');
lightModeStyle.textContent = lightModeCSS;
document.head.appendChild(lightModeStyle);

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + S to save draft
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveDraftButton.click();
    }
    
    // Ctrl/Cmd + Enter to publish
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        publishButton.click();
    }
    
    // Escape to clear form
    if (e.key === 'Escape' && 
        (articleTitle.value.trim() || articleContent.value.trim() || articleTags.value.trim())) {
        e.preventDefault();
        clearButton.click();
    }
});

// Add loading animation for initial load
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});