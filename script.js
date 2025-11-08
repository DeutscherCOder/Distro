// Main JavaScript functionality
class LinuxHub {
    constructor() {
        this.currentLanguage = 'en';
        this.filteredDistributions = [...linuxDistributions];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderDistributions();
        this.populateCompareSelects();
        this.setupAI();
        this.setupLanguageSwitcher();
        this.setupNavigation();
    }

    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilter(e.target.dataset.filter));
        });

        // Modal close
        document.querySelector('.close').addEventListener('click', () => this.closeModal());
        window.addEventListener('click', (e) => {
            if (e.target === document.getElementById('distroModal')) {
                this.closeModal();
            }
        });

        // Compare selects
        document.getElementById('compare1').addEventListener('change', () => this.updateComparison());
        document.getElementById('compare2').addEventListener('change', () => this.updateComparison());
    }

    setupNavigation() {
        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Mobile navigation toggle
        const navToggle = document.querySelector('.nav-toggle');
        const navLinks = document.querySelector('.nav-links');
        
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    setupLanguageSwitcher() {
        const languageSelect = document.getElementById('languageSelect');
        languageSelect.addEventListener('change', (e) => {
            this.currentLanguage = e.target.value;
            updateTranslations(this.currentLanguage);
            this.renderDistributions(); // Re-render to update button text
        });
    }

    handleSearch(query) {
        const searchTerm = query.toLowerCase();
        this.filteredDistributions = linuxDistributions.filter(distro => 
            distro.name.toLowerCase().includes(searchTerm) ||
            distro.description.toLowerCase().includes(searchTerm) ||
            distro.features.some(feature => feature.toLowerCase().includes(searchTerm)) ||
            distro.desktopEnvironment.toLowerCase().includes(searchTerm)
        );
        this.renderDistributions();
    }

    handleFilter(filter) {
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');

        // Filter distributions
        if (filter === 'all') {
            this.filteredDistributions = [...linuxDistributions];
        } else {
            this.filteredDistributions = linuxDistributions.filter(distro => 
                distro.category.includes(filter)
            );
        }
        this.renderDistributions();
    }

    renderDistributions() {
        const grid = document.getElementById('distributionsGrid');
        grid.innerHTML = '';

        this.filteredDistributions.forEach(distro => {
            const card = this.createDistributionCard(distro);
            grid.appendChild(card);
        });

        // Add animation delay for staggered effect
        const cards = grid.querySelectorAll('.distro-card');
        cards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
            card.classList.add('fade-in');
        });
    }

    createDistributionCard(distro) {
        const card = document.createElement('div');
        card.className = 'distro-card glass-card';
        card.innerHTML = `
            <div class="distro-header">
                <div class="distro-logo">${distro.logo}</div>
                <div class="distro-info">
                    <h3>${distro.name}</h3>
                    <span class="version">${distro.version}</span>
                </div>
            </div>
            <p class="distro-description">${distro.description}</p>
            <div class="distro-features">
                ${distro.features.map(feature => `<span class="feature-tag">${feature}</span>`).join('')}
            </div>
            <div class="distro-specs">
                <div class="spec-item">
                    <i class="fas fa-desktop"></i>
                    <span>${distro.desktopEnvironment}</span>
                </div>
                <div class="spec-item">
                    <i class="fas fa-box"></i>
                    <span>${distro.packageManager}</span>
                </div>
                <div class="spec-item">
                    <i class="fas fa-shield-alt"></i>
                    <span>${distro.secureBootSupport ? translate('supported', this.currentLanguage) : translate('not_supported', this.currentLanguage)}</span>
                </div>
                <div class="spec-item">
                    <i class="fas fa-microchip"></i>
                    <span>${distro.architecture.join(', ')}</span>
                </div>
            </div>
            <div class="distro-actions">
                <a href="${distro.downloadUrl}" target="_blank" class="download-btn">
                    <i class="fas fa-download"></i> ${translate('download', this.currentLanguage)}
                </a>
                <button class="info-btn" onclick="linuxHub.showDistroDetails('${distro.id}')">
                    <i class="fas fa-info-circle"></i>
                </button>
            </div>
        `;
        return card;
    }

    showDistroDetails(distroId) {
        const distro = linuxDistributions.find(d => d.id === distroId);
        if (!distro) return;

        const modal = document.getElementById('distroModal');
        const content = document.getElementById('modalContent');
        
        content.innerHTML = `
            <div class="distro-detail-header">
                <div class="distro-logo" style="font-size: 3rem;">${distro.logo}</div>
                <div>
                    <h2>${distro.name} ${distro.version}</h2>
                    <p class="distro-tagline">${distro.description}</p>
                </div>
            </div>
            
            <div class="detail-grid">
                <div class="detail-section">
                    <h3><i class="fas fa-info-circle"></i> ${translate('system_requirements', this.currentLanguage)}</h3>
                    <ul>
                        <li><strong>${translate('ram', this.currentLanguage)}:</strong> ${distro.systemRequirements.ram}</li>
                        <li><strong>${translate('storage', this.currentLanguage)}:</strong> ${distro.systemRequirements.storage}</li>
                        <li><strong>${translate('processor', this.currentLanguage)}:</strong> ${distro.systemRequirements.processor}</li>
                    </ul>
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-cog"></i> Technical Details</h3>
                    <ul>
                        <li><strong>${translate('desktop_environment', this.currentLanguage)}:</strong> ${distro.desktopEnvironment}</li>
                        <li><strong>${translate('package_manager', this.currentLanguage)}:</strong> ${distro.packageManager}</li>
                        <li><strong>${translate('init_system', this.currentLanguage)}:</strong> ${distro.initSystem}</li>
                        <li><strong>${translate('based_on', this.currentLanguage)}:</strong> ${distro.basedOn}</li>
                    </ul>
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-calendar"></i> Release Information</h3>
                    <ul>
                        <li><strong>${translate('release_date', this.currentLanguage)}:</strong> ${distro.releaseDate}</li>
                        <li><strong>${translate('support_until', this.currentLanguage)}:</strong> ${distro.supportUntil}</li>
                        <li><strong>${translate('architecture', this.currentLanguage)}:</strong> ${distro.architecture.join(', ')}</li>
                        <li><strong>${translate('secure_boot', this.currentLanguage)}:</strong> ${distro.secureBootSupport ? translate('supported', this.currentLanguage) : translate('not_supported', this.currentLanguage)}</li>
                    </ul>
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-star"></i> ${translate('features', this.currentLanguage)}</h3>
                    <div class="feature-list">
                        ${distro.features.map(feature => `<span class="feature-tag">${feature}</span>`).join('')}
                    </div>
                </div>
            </div>
            
            <div class="detail-actions">
                <a href="${distro.downloadUrl}" target="_blank" class="btn-primary">
                    <i class="fas fa-download"></i> ${translate('download', this.currentLanguage)}
                </a>
                <a href="${distro.officialSite}" target="_blank" class="btn-secondary">
                    <i class="fas fa-external-link-alt"></i> ${translate('official_site', this.currentLanguage)}
                </a>
            </div>
        `;
        
        modal.style.display = 'block';
    }

    closeModal() {
        document.getElementById('distroModal').style.display = 'none';
    }

    populateCompareSelects() {
        const select1 = document.getElementById('compare1');
        const select2 = document.getElementById('compare2');
        
        linuxDistributions.forEach(distro => {
            const option1 = new Option(`${distro.name} ${distro.version}`, distro.id);
            const option2 = new Option(`${distro.name} ${distro.version}`, distro.id);
            select1.appendChild(option1);
            select2.appendChild(option2);
        });
    }

    updateComparison() {
        const distro1Id = document.getElementById('compare1').value;
        const distro2Id = document.getElementById('compare2').value;
        const resultDiv = document.getElementById('comparisonResult');

        if (!distro1Id || !distro2Id) {
            resultDiv.innerHTML = '';
            return;
        }

        const distro1 = linuxDistributions.find(d => d.id === distro1Id);
        const distro2 = linuxDistributions.find(d => d.id === distro2Id);

        resultDiv.innerHTML = `
            <div class="compare-item">
                <h4>${distro1.logo} ${distro1.name}</h4>
                <div class="compare-features">
                    <div class="compare-feature">
                        <span>${translate('desktop_environment', this.currentLanguage)}</span>
                        <span>${distro1.desktopEnvironment}</span>
                    </div>
                    <div class="compare-feature">
                        <span>${translate('package_manager', this.currentLanguage)}</span>
                        <span>${distro1.packageManager}</span>
                    </div>
                    <div class="compare-feature">
                        <span>${translate('ram', this.currentLanguage)}</span>
                        <span>${distro1.systemRequirements.ram}</span>
                    </div>
                    <div class="compare-feature">
                        <span>${translate('storage', this.currentLanguage)}</span>
                        <span>${distro1.systemRequirements.storage}</span>
                    </div>
                    <div class="compare-feature">
                        <span>${translate('secure_boot', this.currentLanguage)}</span>
                        <span>${distro1.secureBootSupport ? '✅' : '❌'}</span>
                    </div>
                    <div class="compare-feature">
                        <span>${translate('based_on', this.currentLanguage)}</span>
                        <span>${distro1.basedOn}</span>
                    </div>
                </div>
            </div>
            <div class="compare-item">
                <h4>${distro2.logo} ${distro2.name}</h4>
                <div class="compare-features">
                    <div class="compare-feature">
                        <span>${translate('desktop_environment', this.currentLanguage)}</span>
                        <span>${distro2.desktopEnvironment}</span>
                    </div>
                    <div class="compare-feature">
                        <span>${translate('package_manager', this.currentLanguage)}</span>
                        <span>${distro2.packageManager}</span>
                    </div>
                    <div class="compare-feature">
                        <span>${translate('ram', this.currentLanguage)}</span>
                        <span>${distro2.systemRequirements.ram}</span>
                    </div>
                    <div class="compare-feature">
                        <span>${translate('storage', this.currentLanguage)}</span>
                        <span>${distro2.systemRequirements.storage}</span>
                    </div>
                    <div class="compare-feature">
                        <span>${translate('secure_boot', this.currentLanguage)}</span>
                        <span>${distro2.secureBootSupport ? '✅' : '❌'}</span>
                    </div>
                    <div class="compare-feature">
                        <span>${translate('based_on', this.currentLanguage)}</span>
                        <span>${distro2.basedOn}</span>
                    </div>
                </div>
            </div>
        `;
    }

    setupAI() {
        const aiInput = document.getElementById('aiInput');
        const aiSend = document.getElementById('aiSend');
        const aiChat = document.getElementById('aiChat');

        const sendMessage = () => {
            const message = aiInput.value.trim();
            if (!message) return;

            this.addMessageToChat('user', message);
            aiInput.value = '';
            
            this.processAIQuery(message);
        };

        aiSend.addEventListener('click', sendMessage);
        aiInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }

    addMessageToChat(sender, message) {
        const aiChat = document.getElementById('aiChat');
        const messageDiv = document.createElement('div');
        messageDiv.className = `ai-message ${sender === 'user' ? 'user-message' : ''}`;
        
        if (sender === 'user') {
            messageDiv.innerHTML = `<div class="message-content">${message}</div>`;
        } else {
            messageDiv.innerHTML = `
                <i class="fas fa-robot"></i>
                <p>${message}</p>
            `;
        }
        
        aiChat.appendChild(messageDiv);
        aiChat.scrollTop = aiChat.scrollHeight;
    }

    async processAIQuery(query) {
        this.showLoading();
        
        try {
            // First, try to answer from local knowledge
            const localAnswer = this.getLocalAnswer(query);
            if (localAnswer) {
                this.addMessageToChat('ai', localAnswer);
                this.hideLoading();
                return;
            }

            // Use web search with optional API key
            const apiKey = document.getElementById('apiKey').value.trim();
            const webAnswer = await this.searchWeb(query, apiKey);
            this.addMessageToChat('ai', webAnswer);
        } catch (error) {
            this.addMessageToChat('ai', 'Sorry, I encountered an error processing your request. Please try again.');
        }
        
        this.hideLoading();
    }

    getLocalAnswer(query) {
        const lowerQuery = query.toLowerCase();
        
        // Check for specific distribution queries
        const mentionedDistro = linuxDistributions.find(distro => 
            lowerQuery.includes(distro.name.toLowerCase())
        );
        
        if (mentionedDistro) {
            return `${mentionedDistro.name} is ${mentionedDistro.description} It uses ${mentionedDistro.desktopEnvironment} as its desktop environment and ${mentionedDistro.packageManager} as its package manager. Key features include: ${mentionedDistro.features.join(', ')}. You can download it from: ${mentionedDistro.downloadUrl}`;
        }

        // General queries
        if (lowerQuery.includes('beginner') || lowerQuery.includes('new to linux')) {
            const beginnerDistros = linuxDistributions.filter(d => d.category.includes('beginner'));
            return `For beginners, I recommend: ${beginnerDistros.slice(0, 3).map(d => d.name).join(', ')}. These distributions are user-friendly and have great community support.`;
        }

        if (lowerQuery.includes('gaming')) {
            const gamingDistros = linuxDistributions.filter(d => d.category.includes('gaming'));
            return `For gaming, consider: ${gamingDistros.map(d => d.name).join(', ')}. These distributions come with gaming optimizations and better hardware support.`;
        }

        if (lowerQuery.includes('server')) {
            const serverDistros = linuxDistributions.filter(d => d.category.includes('server'));
            return `For servers, I recommend: ${serverDistros.map(d => d.name).join(', ')}. These are stable, secure, and designed for server environments.`;
        }

        return null;
    }

    async searchWeb(query, apiKey) {
        try {
            // Enhanced search with API key
            if (apiKey) {
                const enhancedResult = await this.enhancedWebSearch(query, apiKey);
                if (enhancedResult) return enhancedResult;
            }
            
            // Free search methods
            const freeResult = await this.freeWebSearch(query);
            return freeResult;
            
        } catch (error) {
            console.error('Search error:', error);
            return `Search temporarily unavailable. Here's what I know from my database: ${this.getLocalAnswer(query) || 'Ask me about specific Linux distributions!'}`;
        }
    }
    
    async enhancedWebSearch(query, apiKey) {
        const searchQuery = `${query} linux distribution 2024`;
        
        // Try Serper API first
        try {
            const response = await fetch('https://google.serper.dev/search', {
                method: 'POST',
                headers: {
                    'X-API-KEY': apiKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    q: searchQuery,
                    num: 3
                })
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.organic && data.organic.length > 0) {
                    const results = data.organic.slice(0, 2).map(result => 
                        `${result.snippet} (${result.link})`
                    ).join('\n\n');
                    return `🔍 Latest web results:\n\n${results}`;
                }
            }
        } catch (e) {
            console.log('Serper failed, trying SerpAPI...');
        }
        
        // Try SerpAPI
        try {
            const response = await fetch(`https://serpapi.com/search.json?engine=google&q=${encodeURIComponent(searchQuery)}&api_key=${apiKey}&num=3`);
            
            if (response.ok) {
                const data = await response.json();
                if (data.organic_results && data.organic_results.length > 0) {
                    const results = data.organic_results.slice(0, 2).map(result => 
                        `${result.snippet} (${result.link})`
                    ).join('\n\n');
                    return `🔍 Latest web results:\n\n${results}`;
                }
            }
        } catch (e) {
            console.log('SerpAPI failed, trying Bing...');
        }
        
        // Try Bing Search API
        try {
            const response = await fetch(`https://api.bing.microsoft.com/v7.0/search?q=${encodeURIComponent(searchQuery)}&count=3`, {
                headers: {
                    'Ocp-Apim-Subscription-Key': apiKey
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.webPages && data.webPages.value && data.webPages.value.length > 0) {
                    const results = data.webPages.value.slice(0, 2).map(result => 
                        `${result.snippet} (${result.url})`
                    ).join('\n\n');
                    return `🔍 Latest web results:\n\n${results}`;
                }
            }
        } catch (e) {
            console.log('Bing failed');
        }
        
        return null;
    }
    
    async freeWebSearch(query) {
        const searchQuery = `${query} linux`;
        
        // Try multiple free sources
        const sources = [
            () => this.searchWikipedia(query),
            () => this.searchReddit(searchQuery),
            () => this.searchHackerNews(searchQuery)
        ];
        
        for (const source of sources) {
            try {
                const result = await source();
                if (result) return result;
            } catch (e) {
                continue;
            }
        }
        
        return `I searched multiple sources but couldn't find current information about "${query}". Here's what I know from my database: ${this.getLocalAnswer(query) || 'Ask me about specific Linux distributions like Ubuntu, Fedora, or Arch!'}`;
    }
    
    async searchWikipedia(query) {
        try {
            const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`);
            const data = await response.json();
            
            if (data.extract && data.extract.length > 50) {
                return `📖 Wikipedia: ${data.extract}\n\nSource: ${data.content_urls?.desktop?.page || 'Wikipedia'}`;
            }
        } catch (e) {
            return null;
        }
    }
    
    async searchReddit(query) {
        try {
            const response = await fetch(`https://www.reddit.com/search.json?q=${encodeURIComponent(query)}&limit=3&sort=relevance`);
            const data = await response.json();
            
            if (data.data && data.data.children && data.data.children.length > 0) {
                const post = data.data.children[0].data;
                return `💬 Reddit discussion: ${post.title}\n\n${post.selftext ? post.selftext.substring(0, 300) + '...' : 'Check the discussion for more details.'}\n\nSource: reddit.com${post.permalink}`;
            }
        } catch (e) {
            return null;
        }
    }
    
    async searchHackerNews(query) {
        try {
            const response = await fetch(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=2`);
            const data = await response.json();
            
            if (data.hits && data.hits.length > 0) {
                const hit = data.hits[0];
                return `🔥 Hacker News: ${hit.title}\n\n${hit.url ? `Link: ${hit.url}` : ''}\n\nDiscussion: https://news.ycombinator.com/item?id=${hit.objectID}`;
            }
        } catch (e) {
            return null;
        }
    }

    showLoading() {
        document.getElementById('loadingSpinner').style.display = 'flex';
    }

    hideLoading() {
        document.getElementById('loadingSpinner').style.display = 'none';
    }
}

// Utility functions
function scrollToSection(sectionId) {
    document.getElementById(sectionId).scrollIntoView({
        behavior: 'smooth'
    });
}

function openAIAssistant() {
    scrollToSection('ai-assistant');
    document.getElementById('aiInput').focus();
}

// Initialize the application
let linuxHub;
document.addEventListener('DOMContentLoaded', () => {
    linuxHub = new LinuxHub();
});

// Add CSS animation classes
const style = document.createElement('style');
style.textContent = `
    .fade-in {
        animation: fadeInUp 0.6s ease forwards;
        opacity: 0;
        transform: translateY(30px);
    }
    
    @keyframes fadeInUp {
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .distro-detail-header {
        display: flex;
        align-items: center;
        gap: 2rem;
        margin-bottom: 2rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .distro-tagline {
        color: rgba(255, 255, 255, 0.8);
        font-size: 1.1rem;
        margin-top: 0.5rem;
    }
    
    .detail-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 2rem;
        margin-bottom: 2rem;
    }
    
    .detail-section h3 {
        color: white;
        margin-bottom: 1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .detail-section ul {
        list-style: none;
        padding: 0;
    }
    
    .detail-section li {
        color: rgba(255, 255, 255, 0.9);
        margin-bottom: 0.5rem;
        padding: 0.5rem 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .feature-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
    }
    
    .detail-actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
        margin-top: 2rem;
    }
    
    @media (max-width: 768px) {
        .detail-grid {
            grid-template-columns: 1fr;
        }
        
        .distro-detail-header {
            flex-direction: column;
            text-align: center;
        }
        
        .detail-actions {
            flex-direction: column;
        }
    }
`;
document.head.appendChild(style);