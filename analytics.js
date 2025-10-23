// Analytics and Usage Tracking for E-Governance Portal
// Tracks user interactions, service usage, and provides insights

class AnalyticsTracker {
    constructor() {
        this.sessionId = this.generateSessionId();
        this.startTime = Date.now();
        this.events = [];
        this.serviceUsage = {};
        this.languageUsage = {};
        this.themeUsage = {};
        
        this.init();
    }

    init() {
        this.trackPageView();
        this.setupEventListeners();
        this.trackPerformance();
    }

    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    trackPageView() {
        this.trackEvent('page_view', {
            page: window.location.pathname,
            referrer: document.referrer,
            userAgent: navigator.userAgent,
            language: navigator.language,
            timestamp: new Date().toISOString()
        });
    }

    setupEventListeners() {
        // Track service interactions
        document.addEventListener('click', (e) => {
            if (e.target.closest('.service-card')) {
                const serviceCard = e.target.closest('.service-card');
                const service = serviceCard.dataset.service;
                const category = serviceCard.dataset.category;
                
                this.trackEvent('service_card_click', {
                    service: service,
                    category: category,
                    action: e.target.tagName.toLowerCase()
                });
            }
        });

        // Track external link clicks
        document.addEventListener('click', (e) => {
            if (e.target.closest('.external-link')) {
                const link = e.target.closest('.external-link');
                this.trackEvent('external_link_click', {
                    url: link.href,
                    service: link.closest('.service-card')?.dataset.service
                });
            }
        });

        // Track chat interactions
        document.addEventListener('click', (e) => {
            if (e.target.id === 'startChatBtn' || e.target.id === 'sendBtn') {
                this.trackEvent('chat_interaction', {
                    action: e.target.id,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // Track language changes
        document.addEventListener('change', (e) => {
            if (e.target.id === 'languageSelect') {
                this.trackEvent('language_change', {
                    from: this.currentLanguage || 'en',
                    to: e.target.value
                });
                this.currentLanguage = e.target.value;
            }
        });

        // Track theme changes
        document.addEventListener('click', (e) => {
            if (e.target.id === 'themeToggle') {
                this.trackEvent('theme_change', {
                    timestamp: new Date().toISOString()
                });
            }
        });

        // Track category filtering
        document.addEventListener('click', (e) => {
            if (e.target.closest('.category-btn')) {
                const category = e.target.dataset.category;
                this.trackEvent('category_filter', {
                    category: category,
                    timestamp: new Date().toISOString()
                });
            }
        });
    }

    trackEvent(eventName, data = {}) {
        const event = {
            event: eventName,
            sessionId: this.sessionId,
            timestamp: new Date().toISOString(),
            data: data
        };

        this.events.push(event);
        
        // Update specific counters
        this.updateCounters(eventName, data);
        
        // Store in localStorage for persistence
        this.saveToLocalStorage();
        
        // Send to analytics service (in production)
        this.sendToAnalytics(event);
    }

    updateCounters(eventName, data) {
        // Service usage tracking
        if (eventName === 'service_card_click' && data.service) {
            this.serviceUsage[data.service] = (this.serviceUsage[data.service] || 0) + 1;
        }

        // Language usage tracking
        if (eventName === 'language_change' && data.to) {
            this.languageUsage[data.to] = (this.languageUsage[data.to] || 0) + 1;
        }

        // Theme usage tracking
        if (eventName === 'theme_change') {
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
            this.themeUsage[currentTheme] = (this.themeUsage[currentTheme] || 0) + 1;
        }
    }

    trackPerformance() {
        // Track page load performance
        window.addEventListener('load', () => {
            const loadTime = Date.now() - this.startTime;
            this.trackEvent('page_load_performance', {
                loadTime: loadTime,
                connectionType: navigator.connection?.effectiveType || 'unknown'
            });
        });

        // Track Core Web Vitals
        this.trackCoreWebVitals();
    }

    trackCoreWebVitals() {
        // Largest Contentful Paint (LCP)
        if ('PerformanceObserver' in window) {
            const lcpObserver = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                const lastEntry = entries[entries.length - 1];
                this.trackEvent('core_web_vital', {
                    metric: 'LCP',
                    value: lastEntry.startTime
                });
            });
            lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

            // First Input Delay (FID)
            const fidObserver = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                entries.forEach(entry => {
                    this.trackEvent('core_web_vital', {
                        metric: 'FID',
                        value: entry.processingStart - entry.startTime
                    });
                });
            });
            fidObserver.observe({ entryTypes: ['first-input'] });

            // Cumulative Layout Shift (CLS)
            let clsValue = 0;
            const clsObserver = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                entries.forEach(entry => {
                    if (!entry.hadRecentInput) {
                        clsValue += entry.value;
                    }
                });
                this.trackEvent('core_web_vital', {
                    metric: 'CLS',
                    value: clsValue
                });
            });
            clsObserver.observe({ entryTypes: ['layout-shift'] });
        }
    }

    saveToLocalStorage() {
        const analyticsData = {
            sessionId: this.sessionId,
            events: this.events.slice(-100), // Keep last 100 events
            serviceUsage: this.serviceUsage,
            languageUsage: this.languageUsage,
            themeUsage: this.themeUsage,
            lastUpdated: new Date().toISOString()
        };

        localStorage.setItem('egovernance_analytics', JSON.stringify(analyticsData));
    }

    sendToAnalytics(event) {
        // In production, this would send data to your analytics service
        console.log('Analytics Event:', event);
        
        // Example: Send to Google Analytics, Mixpanel, or custom endpoint
        // gtag('event', event.event, event.data);
    }

    getAnalyticsSummary() {
        const sessionDuration = Date.now() - this.startTime;
        const totalEvents = this.events.length;
        
        return {
            sessionId: this.sessionId,
            sessionDuration: sessionDuration,
            totalEvents: totalEvents,
            serviceUsage: this.serviceUsage,
            languageUsage: this.languageUsage,
            themeUsage: this.themeUsage,
            mostUsedService: this.getMostUsedService(),
            mostUsedLanguage: this.getMostUsedLanguage(),
            mostUsedTheme: this.getMostUsedTheme()
        };
    }

    getMostUsedService() {
        return Object.keys(this.serviceUsage).reduce((a, b) => 
            this.serviceUsage[a] > this.serviceUsage[b] ? a : b, 'none'
        );
    }

    getMostUsedLanguage() {
        return Object.keys(this.languageUsage).reduce((a, b) => 
            this.languageUsage[a] > this.languageUsage[b] ? a : b, 'en'
        );
    }

    getMostUsedTheme() {
        return Object.keys(this.themeUsage).reduce((a, b) => 
            this.themeUsage[a] > this.themeUsage[b] ? a : b, 'light'
        );
    }

    exportAnalytics() {
        const summary = this.getAnalyticsSummary();
        const dataStr = JSON.stringify(summary, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `egovernance_analytics_${this.sessionId}.json`;
        link.click();
    }

    // Public method to get insights
    getInsights() {
        const summary = this.getAnalyticsSummary();
        
        return {
            userEngagement: {
                sessionDuration: Math.round(summary.sessionDuration / 1000),
                totalInteractions: summary.totalEvents,
                engagementLevel: this.calculateEngagementLevel(summary)
            },
            servicePreferences: {
                mostUsed: summary.mostUsedService,
                allUsage: summary.serviceUsage
            },
            accessibility: {
                preferredLanguage: summary.mostUsedLanguage,
                preferredTheme: summary.mostUsedTheme
            },
            recommendations: this.generateRecommendations(summary)
        };
    }

    calculateEngagementLevel(summary) {
        const duration = summary.sessionDuration / 1000; // in seconds
        const interactions = summary.totalEvents;
        
        if (duration > 300 && interactions > 10) return 'high';
        if (duration > 120 && interactions > 5) return 'medium';
        return 'low';
    }

    generateRecommendations(summary) {
        const recommendations = [];
        
        if (summary.mostUsedService === 'none') {
            recommendations.push('Consider exploring our popular services like Aadhaar or Birth Certificate');
        }
        
        if (summary.sessionDuration < 30000) { // Less than 30 seconds
            recommendations.push('Take your time to explore our AI assistant for personalized guidance');
        }
        
        if (Object.keys(summary.serviceUsage).length === 1) {
            recommendations.push('Check out other government services in different categories');
        }
        
        return recommendations;
    }
}

// Initialize analytics when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.analytics = new AnalyticsTracker();
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.AnalyticsTracker = AnalyticsTracker;
}
