// AI-Powered Multi-Lingual E-Governance Assistant Portal
// Main JavaScript functionality

class EGovernancePortal {
    constructor() {
        this.currentLanguage = 'en';
        this.isRecording = false;
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.chatHistory = [];
        this.currentService = null;
        this.isLoggedIn = false;
        this.currentTheme = 'light';
        this.geminiAI = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupSpeechRecognition();
        this.loadTranslations();
        this.setupAccessibility();
        this.initializeServiceWorkflows();
        this.initializeServiceStatusTracker();
        this.initializeTheme();
        this.initializeGeminiAI();
    }

    setupEventListeners() {
        // Language selector
        document.getElementById('languageSelect').addEventListener('change', (e) => {
            this.changeLanguage(e.target.value);
        });

        // Chat functionality
        document.getElementById('startChatBtn').addEventListener('click', () => {
            this.openChat();
        });

        document.getElementById('chatClose').addEventListener('click', () => {
            this.closeChat();
        });

        document.getElementById('sendBtn').addEventListener('click', () => {
            this.sendMessage();
        });

        document.getElementById('chatInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Voice functionality
        document.getElementById('voiceAssistantBtn').addEventListener('click', () => {
            this.startVoiceAssistant();
        });

        document.getElementById('voiceBtn').addEventListener('click', () => {
            this.toggleVoiceRecording();
        });

        // Login functionality
        document.getElementById('loginBtn').addEventListener('click', () => {
            this.openLoginModal();
        });

        document.getElementById('modalClose').addEventListener('click', () => {
            this.closeModal('loginModal');
        });

        document.getElementById('aadhaarLogin').addEventListener('click', () => {
            this.openModal('aadhaarModal');
        });

        document.getElementById('mobileLogin').addEventListener('click', () => {
            this.openModal('mobileModal');
        });

        // Service cards
        document.querySelectorAll('.service-card').forEach(card => {
            card.addEventListener('click', (e) => {
                // Don't trigger if clicking on external link or button
                if (e.target.closest('.external-link') || e.target.closest('button')) {
                    return;
                }
                const service = card.dataset.service;
                this.startServiceWorkflow(service);
            });
        });

        // External links
        document.querySelectorAll('.external-link').forEach(link => {
            link.addEventListener('click', (e) => {
                this.handleExternalLink(e, link);
            });
        });

        // Service category filtering
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filterServicesByCategory(e.target.dataset.category);
            });
        });

        // Form submissions
        document.getElementById('aadhaarForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAadhaarLogin();
        });

        document.getElementById('mobileForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleMobileLogin();
        });

        // Live chat
        document.getElementById('liveChatBtn').addEventListener('click', () => {
            this.openChat();
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                this.closeModal(modal.id);
            });
        });

        // Close modals on outside click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });
    }

    setupSpeechRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = this.getLanguageCode();

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.handleVoiceInput(transcript);
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.showNotification('Voice recognition error. Please try again.', 'error');
            };

            this.recognition.onend = () => {
                this.isRecording = false;
                this.updateVoiceButton();
            };
        }
    }

    setupAccessibility() {
        // Add ARIA labels and roles
        document.querySelectorAll('[data-translate]').forEach(element => {
            if (!element.getAttribute('aria-label')) {
                element.setAttribute('aria-label', element.textContent);
            }
        });

        // Keyboard navigation for service cards
        document.querySelectorAll('.service-card').forEach(card => {
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            
            card.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    card.click();
                }
            });
        });

        // Announce page changes to screen readers
        const announcer = document.createElement('div');
        announcer.setAttribute('aria-live', 'polite');
        announcer.setAttribute('aria-atomic', 'true');
        announcer.className = 'sr-only';
        document.body.appendChild(announcer);
        this.announcer = announcer;
    }

    loadTranslations() {
        this.translations = {
            en: {
                // Header
                login: 'Login',
                
                // Hero
                hero_title: 'Your Digital Government Assistant',
                hero_subtitle: 'Access government services easily in your language with AI-powered guidance',
                start_chat: 'Start Chat',
                voice_assistant: 'Voice Assistant',
                chat_example_user: 'I need help with my birth certificate',
                chat_example_bot: 'I\'ll help you apply for your birth certificate. Let me guide you through the process step by step.',
                
                // Services
                popular_services: 'Popular Government Services',
                birth_certificate: 'Birth Certificate',
                birth_certificate_desc: 'Apply for birth certificate online',
                aadhaar_card: 'Aadhaar Card',
                aadhaar_desc: 'Update or apply for Aadhaar',
                pension_scheme: 'Pension Scheme',
                pension_desc: 'Apply for government pension',
                subsidy_status: 'Subsidy Status',
                subsidy_desc: 'Check your subsidy status',
                ration_card: 'Ration Card',
                ration_desc: 'Apply for ration card',
                voter_id: 'Voter ID',
                voter_desc: 'Register for voter ID',
                get_started: 'Get Started',
                
                // Chat
                ai_assistant: 'AI Assistant',
                welcome_message: 'Hello! I\'m your AI assistant. How can I help you with government services today?',
                type_message: 'Type your message...',
                
                // Login
                login_title: 'Login to Your Account',
                login_aadhaar: 'Login with Aadhaar',
                login_mobile: 'Login with Mobile',
                aadhaar_login_title: 'Aadhaar Login',
                aadhaar_number: 'Aadhaar Number',
                mobile_login_title: 'Mobile Login',
                mobile_number: 'Mobile Number',
                send_otp: 'Send OTP',
                
                // Help
                need_help: 'Need Help?',
                call_helpline: 'Call Helpline',
                call_desc: 'Speak with our support team',
                call_now: 'Call Now',
                live_chat: 'Live Chat',
                chat_desc: 'Chat with our support team',
                faq: 'FAQ',
                faq_desc: 'Find answers to common questions',
                view_faq: 'View FAQ',
                
                // Footer
                about_us: 'About Us',
                about_desc: 'Making government services accessible to all citizens through AI-powered assistance.',
                quick_links: 'Quick Links',
                privacy_policy: 'Privacy Policy',
                terms_service: 'Terms of Service',
                accessibility: 'Accessibility',
                contact_us: 'Contact Us',
                contact_info: 'Email: support@egovernance.gov.in<br>Phone: 1800-123-4567',
                copyright: '© 2024 E-Governance Assistant Portal. All rights reserved.'
            },
            hi: {
                login: 'लॉगिन',
                hero_title: 'आपका डिजिटल सरकारी सहायक',
                hero_subtitle: 'AI-संचालित मार्गदर्शन के साथ अपनी भाषा में सरकारी सेवाओं तक आसान पहुंच',
                start_chat: 'चैट शुरू करें',
                voice_assistant: 'वॉइस असिस्टेंट',
                chat_example_user: 'मुझे अपने जन्म प्रमाण पत्र में मदद चाहिए',
                chat_example_bot: 'मैं आपकी जन्म प्रमाण पत्र के लिए आवेदन में मदद करूंगा। मैं आपको प्रक्रिया के माध्यम से चरणबद्ध तरीके से मार्गदर्शन दूंगा।',
                popular_services: 'लोकप्रिय सरकारी सेवाएं',
                birth_certificate: 'जन्म प्रमाण पत्र',
                birth_certificate_desc: 'ऑनलाइन जन्म प्रमाण पत्र के लिए आवेदन करें',
                aadhaar_card: 'आधार कार्ड',
                aadhaar_desc: 'आधार अपडेट या आवेदन करें',
                pension_scheme: 'पेंशन योजना',
                pension_desc: 'सरकारी पेंशन के लिए आवेदन करें',
                subsidy_status: 'सब्सिडी स्थिति',
                subsidy_desc: 'अपनी सब्सिडी स्थिति जांचें',
                ration_card: 'राशन कार्ड',
                ration_desc: 'राशन कार्ड के लिए आवेदन करें',
                voter_id: 'वोटर आईडी',
                voter_desc: 'वोटर आईडी के लिए पंजीकरण करें',
                get_started: 'शुरू करें',
                ai_assistant: 'AI सहायक',
                welcome_message: 'नमस्ते! मैं आपका AI सहायक हूं। आज मैं आपकी सरकारी सेवाओं में कैसे मदद कर सकता हूं?',
                type_message: 'अपना संदेश टाइप करें...',
                login_title: 'अपने खाते में लॉगिन करें',
                login_aadhaar: 'आधार से लॉगिन करें',
                login_mobile: 'मोबाइल से लॉगिन करें',
                aadhaar_login_title: 'आधार लॉगिन',
                aadhaar_number: 'आधार नंबर',
                mobile_login_title: 'मोबाइल लॉगिन',
                mobile_number: 'मोबाइल नंबर',
                send_otp: 'OTP भेजें',
                need_help: 'मदद चाहिए?',
                call_helpline: 'हेल्पलाइन पर कॉल करें',
                call_desc: 'हमारी सहायता टीम से बात करें',
                call_now: 'अभी कॉल करें',
                live_chat: 'लाइव चैट',
                chat_desc: 'हमारी सहायता टीम से चैट करें',
                faq: 'अक्सर पूछे जाने वाले प्रश्न',
                faq_desc: 'सामान्य प्रश्नों के उत्तर खोजें',
                view_faq: 'FAQ देखें',
                about_us: 'हमारे बारे में',
                about_desc: 'AI-संचालित सहायता के माध्यम से सभी नागरिकों के लिए सरकारी सेवाओं को सुलभ बनाना।',
                quick_links: 'त्वरित लिंक',
                privacy_policy: 'गोपनीयता नीति',
                terms_service: 'सेवा की शर्तें',
                accessibility: 'पहुंच योग्यता',
                contact_us: 'संपर्क करें',
                contact_info: 'ईमेल: support@egovernance.gov.in<br>फोन: 1800-123-4567',
                copyright: '© 2024 ई-गवर्नेंस असिस्टेंट पोर्टल। सभी अधिकार सुरक्षित।'
            }
            // Additional languages can be added here
        };
    }

    changeLanguage(langCode) {
        this.currentLanguage = langCode;
        this.updateLanguage();
        this.setupSpeechRecognition(); // Update speech recognition language
        
        // Announce language change
        this.announceToScreenReader(`Language changed to ${this.getLanguageName(langCode)}`);
    }

    updateLanguage() {
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            if (this.translations[this.currentLanguage] && this.translations[this.currentLanguage][key]) {
                element.textContent = this.translations[this.currentLanguage][key];
            }
        });

        // Update placeholder text
        document.querySelectorAll('[data-translate-placeholder]').forEach(element => {
            const key = element.getAttribute('data-translate-placeholder');
            if (this.translations[this.currentLanguage] && this.translations[this.currentLanguage][key]) {
                element.placeholder = this.translations[this.currentLanguage][key];
            }
        });

        // Update document language
        document.documentElement.lang = this.currentLanguage;
    }

    getLanguageCode() {
        const languageMap = {
            'en': 'en-US',
            'hi': 'hi-IN',
            'ta': 'ta-IN',
            'bn': 'bn-IN',
            'mr': 'mr-IN',
            'te': 'te-IN',
            'gu': 'gu-IN',
            'kn': 'kn-IN',
            'ml': 'ml-IN',
            'pa': 'pa-IN'
        };
        return languageMap[this.currentLanguage] || 'en-US';
    }

    getLanguageName(langCode) {
        const languageNames = {
            'en': 'English',
            'hi': 'हिन्दी',
            'ta': 'தமிழ்',
            'bn': 'বাংলা',
            'mr': 'मराठी',
            'te': 'తెలుగు',
            'gu': 'ગુજરાતી',
            'kn': 'ಕನ್ನಡ',
            'ml': 'മലയാളം',
            'pa': 'ਪੰਜਾਬੀ'
        };
        return languageNames[langCode] || 'English';
    }

    openChat() {
        const chatContainer = document.getElementById('chatContainer');
        chatContainer.classList.add('active');
        chatContainer.style.display = 'flex';
        
        // Focus on input
        setTimeout(() => {
            document.getElementById('chatInput').focus();
        }, 100);
        
        this.announceToScreenReader('Chat opened');
    }

    closeChat() {
        const chatContainer = document.getElementById('chatContainer');
        chatContainer.classList.remove('active');
        chatContainer.style.display = 'none';
        
        this.announceToScreenReader('Chat closed');
    }

    sendMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        
        if (message) {
            this.addMessage(message, 'user');
            input.value = '';
            
            // Get AI response (now async)
            this.handleAIResponse(message);
        }
    }

    addMessage(content, sender) {
        const chatMessages = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = content;
        
        messageDiv.appendChild(contentDiv);
        chatMessages.appendChild(contentDiv);
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Store in chat history
        this.chatHistory.push({ content, sender, timestamp: new Date() });
    }

    async handleAIResponse(userMessage) {
        // Show typing indicator
        this.showTypingIndicator();
        
        try {
            // Prepare context for AI
            const context = {
                language: this.currentLanguage,
                currentService: this.currentService,
                isLoggedIn: this.isLoggedIn,
                userAgent: navigator.userAgent,
                timestamp: new Date().toISOString()
            };
            
            // Get response from Gemini AI
            const response = await this.geminiAI.generateResponse(userMessage, context);
            
            // Remove typing indicator
            this.hideTypingIndicator();
            
            // Add response to chat
            this.addMessage(response, 'assistant');
            
            // Speak response if voice is enabled
            if (this.isVoiceEnabled) {
                this.speak(response);
            }
            
        } catch (error) {
            console.error('AI Response Error:', error);
            
            // Remove typing indicator
            this.hideTypingIndicator();
            
            // Fallback to basic responses
            const responses = this.getAIResponses(userMessage);
            const response = responses[Math.floor(Math.random() * responses.length)];
            
            this.addMessage(response, 'assistant');
            
            // Show error notification
            this.showNotification('AI service temporarily unavailable. Using basic responses.', 'warning');
        }
    }

    getAIResponses(userMessage) {
        const message = userMessage.toLowerCase();
        
        if (message.includes('birth certificate') || message.includes('जन्म प्रमाण पत्र')) {
            return [
                'I\'ll help you apply for your birth certificate. Let me guide you through the process step by step.',
                'To apply for a birth certificate, you\'ll need to provide some personal details. Let\'s start with your full name.',
                'Birth certificate application is a simple process. I\'ll walk you through each step.'
            ];
        } else if (message.includes('aadhaar') || message.includes('आधार')) {
            return [
                'I can help you with Aadhaar services. Would you like to update your details or apply for a new Aadhaar?',
                'For Aadhaar services, I\'ll need to verify your identity first. Let\'s start with your Aadhaar number.',
                'Aadhaar services include updates, corrections, and new applications. What would you like to do?'
            ];
        } else if (message.includes('pan') || message.includes('पैन')) {
            return [
                'I\'ll help you with PAN card services. Would you like to apply for a new PAN or update existing details?',
                'For PAN card application, I\'ll need your personal details and address. Let\'s start the process.',
                'PAN card is essential for financial transactions. I\'ll guide you through the application process.'
            ];
        } else if (message.includes('passport') || message.includes('पासपोर्ट')) {
            return [
                'I can help you with passport services. What type of passport do you need - fresh or renewal?',
                'For passport application, you\'ll need to provide identity and address proof. Let\'s get started.',
                'Passport services include fresh applications, renewals, and corrections. What do you need?'
            ];
        } else if (message.includes('driving license') || message.includes('ड्राइविंग लाइसेंस')) {
            return [
                'I\'ll help you with driving license services. Do you need a learner\'s license or permanent license?',
                'For driving license, you\'ll need to provide age proof and medical certificate. Let\'s start.',
                'Driving license application requires specific documents. I\'ll guide you through the process.'
            ];
        } else if (message.includes('pension') || message.includes('पेंशन')) {
            return [
                'I\'ll help you apply for government pension schemes. Let me check your eligibility first.',
                'For pension applications, you\'ll need to provide age proof and other documents. Let\'s start the process.',
                'There are various pension schemes available. I\'ll help you find the right one for you.'
            ];
        } else if (message.includes('subsidy') || message.includes('सब्सिडी')) {
            return [
                'I can help you check your subsidy status. Please provide your Aadhaar number or mobile number.',
                'To check subsidy status, I\'ll need to verify your identity. Let\'s start with your details.',
                'Subsidy status can be checked for various schemes. Which subsidy are you looking for?'
            ];
        } else if (message.includes('epf') || message.includes('ईपीएफ')) {
            return [
                'I can help you with EPF services. Would you like to check your EPF balance or claim benefits?',
                'For EPF services, you\'ll need your UAN number. Let\'s start with verification.',
                'EPF services include balance checking, claim processing, and KYC updates. What do you need?'
            ];
        } else if (message.includes('gst') || message.includes('जीएसटी')) {
            return [
                'I\'ll help you with GST services. Are you looking to register for GST or file returns?',
                'For GST services, you\'ll need your business details and PAN. Let\'s start the process.',
                'GST services include registration, return filing, and compliance. What assistance do you need?'
            ];
        } else if (message.includes('help') || message.includes('मदद')) {
            return [
                'I\'m here to help! What government service do you need assistance with?',
                'I can help you with various government services. Just tell me what you need.',
                'Feel free to ask me anything about government services. I\'m here to guide you.'
            ];
        } else {
            return [
                'I understand you need help. Could you please tell me which specific government service you\'re looking for?',
                'I\'m here to assist you with government services. What would you like to do today?',
                'Let me help you navigate government services. What specific service do you need?'
            ];
        }
    }

    startVoiceAssistant() {
        if (this.recognition) {
            this.recognition.start();
            this.isRecording = true;
            this.updateVoiceButton();
            this.showNotification('Listening... Speak now', 'info');
        } else {
            this.showNotification('Voice recognition not supported in your browser', 'error');
        }
    }

    toggleVoiceRecording() {
        if (this.isRecording) {
            this.recognition.stop();
        } else {
            this.startVoiceAssistant();
        }
    }

    handleVoiceInput(transcript) {
        this.addMessage(transcript, 'user');
        this.handleAIResponse(transcript);
        this.showNotification('Voice input received', 'success');
    }

    updateVoiceButton() {
        const voiceBtn = document.getElementById('voiceBtn');
        if (this.isRecording) {
            voiceBtn.classList.add('recording');
            voiceBtn.innerHTML = '<i class="fas fa-stop"></i>';
        } else {
            voiceBtn.classList.remove('recording');
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        }
    }

    speak(text) {
        if (this.synthesis) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = this.getLanguageCode();
            utterance.rate = 0.9;
            utterance.pitch = 1;
            this.synthesis.speak(utterance);
        }
    }

    openLoginModal() {
        this.openModal('loginModal');
    }

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.add('active');
        modal.style.display = 'flex';
        
        // Focus on first input
        const firstInput = modal.querySelector('input');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('active');
        modal.style.display = 'none';
    }

    handleAadhaarLogin() {
        const aadhaarNumber = document.getElementById('aadhaarNumber').value;
        
        if (this.validateAadhaar(aadhaarNumber)) {
            this.showNotification('OTP sent to your registered mobile number', 'success');
            this.closeModal('aadhaarModal');
            // Simulate OTP verification
            setTimeout(() => {
                this.isLoggedIn = true;
                this.updateLoginStatus();
                this.showNotification('Successfully logged in with Aadhaar', 'success');
            }, 2000);
        } else {
            this.showNotification('Please enter a valid 12-digit Aadhaar number', 'error');
        }
    }

    handleMobileLogin() {
        const mobileNumber = document.getElementById('mobileNumber').value;
        
        if (this.validateMobile(mobileNumber)) {
            this.showNotification('OTP sent to your mobile number', 'success');
            this.closeModal('mobileModal');
            // Simulate OTP verification
            setTimeout(() => {
                this.isLoggedIn = true;
                this.updateLoginStatus();
                this.showNotification('Successfully logged in with mobile', 'success');
            }, 2000);
        } else {
            this.showNotification('Please enter a valid 10-digit mobile number', 'error');
        }
    }

    validateAadhaar(aadhaar) {
        return /^\d{12}$/.test(aadhaar);
    }

    validateMobile(mobile) {
        return /^\d{10}$/.test(mobile);
    }

    updateLoginStatus() {
        const loginBtn = document.getElementById('loginBtn');
        if (this.isLoggedIn) {
            loginBtn.innerHTML = '<i class="fas fa-user-check"></i><span data-translate="logged_in">Logged In</span>';
            loginBtn.style.background = 'var(--success)';
        } else {
            loginBtn.innerHTML = '<i class="fas fa-user"></i><span data-translate="login">Login</span>';
            loginBtn.style.background = 'var(--primary-blue)';
        }
    }

    startServiceWorkflow(service) {
        this.currentService = service;
        this.openChat();
        
        const serviceMessages = {
            'birth-certificate': 'I\'ll help you apply for your birth certificate. Let\'s start with your personal details.',
            'aadhaar': 'I can help you with Aadhaar services. What would you like to do - update details or apply for new Aadhaar?',
            'pension': 'I\'ll help you with pension schemes. Let me check your eligibility first.',
            'subsidy': 'I can help you check your subsidy status. Please provide your Aadhaar or mobile number.',
            'ration-card': 'I\'ll help you apply for a ration card. Let\'s start with your family details.',
            'voter-id': 'I can help you register for voter ID. Let\'s begin with your personal information.',
            'pan-card': 'I\'ll help you with PAN card services. Let\'s start with your personal and address details.',
            'passport': 'I can help you with passport services. What type of passport do you need?',
            'driving-license': 'I\'ll help you with driving license services. Let\'s start with your personal details.',
            'epf': 'I can help you with EPF services. Let\'s start with your UAN verification.',
            'gst': 'I\'ll help you with GST services. Let\'s begin with your business details.'
        };
        
        this.addMessage(serviceMessages[service] || 'I\'ll help you with this service. Let\'s get started.', 'assistant');
    }

    initializeServiceWorkflows() {
        // Initialize service-specific workflows
        this.serviceWorkflows = {
            'birth-certificate': {
                steps: [
                    { question: 'What is your full name?', field: 'fullName', required: true },
                    { question: 'What is your date of birth?', field: 'dateOfBirth', required: true },
                    { question: 'What is your place of birth?', field: 'placeOfBirth', required: true },
                    { question: 'What are your parents\' names?', field: 'parentsNames', required: true }
                ]
            },
            'aadhaar': {
                steps: [
                    { question: 'What is your Aadhaar number?', field: 'aadhaarNumber', required: true },
                    { question: 'What would you like to do - update details or apply for new Aadhaar?', field: 'action', required: true }
                ]
            },
            'pan-card': {
                steps: [
                    { question: 'What is your full name?', field: 'fullName', required: true },
                    { question: 'What is your date of birth?', field: 'dateOfBirth', required: true },
                    { question: 'What is your father\'s name?', field: 'fatherName', required: true },
                    { question: 'What is your address?', field: 'address', required: true }
                ]
            },
            'passport': {
                steps: [
                    { question: 'What type of passport do you need?', field: 'passportType', required: true },
                    { question: 'What is your full name?', field: 'fullName', required: true },
                    { question: 'What is your date of birth?', field: 'dateOfBirth', required: true },
                    { question: 'What is your place of birth?', field: 'placeOfBirth', required: true }
                ]
            },
            'driving-license': {
                steps: [
                    { question: 'What type of license do you need?', field: 'licenseType', required: true },
                    { question: 'What is your full name?', field: 'fullName', required: true },
                    { question: 'What is your date of birth?', field: 'dateOfBirth', required: true },
                    { question: 'Do you have a learner\'s license?', field: 'hasLearnerLicense', required: true }
                ]
            }
        };

        // Government services data with official URLs
        this.governmentServices = {
            'birth-certificate': {
                name: 'Birth Certificate',
                url: 'https://crsorgi.gov.in/web/index.php/auth/login',
                description: 'Apply for birth certificate online',
                category: 'Identity Documents'
            },
            'aadhaar': {
                name: 'Aadhaar Card',
                url: 'https://uidai.gov.in/',
                description: 'Update or apply for Aadhaar',
                category: 'Identity Documents'
            },
            'pension': {
                name: 'Pension Scheme',
                url: 'https://pensionersportal.gov.in/',
                description: 'Apply for government pension',
                category: 'Social Security'
            },
            'subsidy': {
                name: 'Subsidy Status',
                url: 'https://pmkisan.gov.in/',
                description: 'Check your subsidy status',
                category: 'Financial Services'
            },
            'ration-card': {
                name: 'Ration Card',
                url: 'https://nfsa.gov.in/',
                description: 'Apply for ration card',
                category: 'Food Security'
            },
            'voter-id': {
                name: 'Voter ID',
                url: 'https://www.nvsp.in/',
                description: 'Register for voter ID',
                category: 'Civic Services'
            },
            'pan-card': {
                name: 'PAN Card',
                url: 'https://www.incometax.gov.in/iec/foportal/help/individual/return-preparation/pan',
                description: 'Apply for or update PAN card',
                category: 'Identity Documents'
            },
            'passport': {
                name: 'Passport',
                url: 'https://portal2.passportindia.gov.in/',
                description: 'Apply for passport services',
                category: 'Travel Documents'
            },
            'driving-license': {
                name: 'Driving License',
                url: 'https://parivahan.gov.in/',
                description: 'Apply for driving license',
                category: 'Transportation'
            },
            'epf': {
                name: 'EPF Services',
                url: 'https://www.epfindia.gov.in/',
                description: 'Employee Provident Fund services',
                category: 'Financial Services'
            },
            'gst': {
                name: 'GST Services',
                url: 'https://www.gst.gov.in/',
                description: 'Goods and Services Tax portal',
                category: 'Business Services'
            }
        };
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Get current theme
        const currentTheme = this.currentTheme || 'light';
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: '8px',
            color: currentTheme === 'dark' ? '#1e293b' : 'white',
            fontWeight: '500',
            zIndex: '9999',
            maxWidth: '300px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease'
        });
        
        // Set background color based on type
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        // Add border for dark mode
        if (currentTheme === 'dark') {
            notification.style.border = '1px solid #475569';
        }
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    announceToScreenReader(message) {
        if (this.announcer) {
            this.announcer.textContent = message;
        }
    }

    initializeServiceStatusTracker() {
        // Initialize service status tracker
        this.serviceStatusTracker = new ServiceStatusTracker();
        
        // Add status tracking button to service cards
        document.querySelectorAll('.service-card').forEach(card => {
            const statusBtn = document.createElement('button');
            statusBtn.className = 'btn btn-outline status-btn';
            statusBtn.innerHTML = '<i class="fas fa-search"></i><span data-translate="track_status">Track Status</span>';
            statusBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.trackServiceStatus(card.dataset.service);
            });
            
            // Insert into service-actions div
            const serviceActions = card.querySelector('.service-actions');
            if (serviceActions) {
                serviceActions.insertBefore(statusBtn, serviceActions.firstChild);
            } else {
                card.appendChild(statusBtn);
            }
        });
    }

    trackServiceStatus(serviceId) {
        if (this.serviceStatusTracker) {
            this.serviceStatusTracker.showServiceStatus(serviceId);
        }
    }

    initializeTheme() {
        // Check for saved theme preference or default to system preference
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme) {
            this.currentTheme = savedTheme;
        } else if (systemPrefersDark) {
            this.currentTheme = 'dark';
        } else {
            this.currentTheme = 'light';
        }
        
        this.applyTheme();
        this.updateThemeButton();
        
        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('theme')) {
                this.currentTheme = e.matches ? 'dark' : 'light';
                this.applyTheme();
                this.updateThemeButton();
            }
        });
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        this.updateThemeButton();
        this.saveThemePreference();
        
        // Announce theme change to screen readers
        const themeText = this.currentTheme === 'dark' ? 'Dark mode enabled' : 'Light mode enabled';
        this.announceToScreenReader(themeText);
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        
        // Update meta theme-color for mobile browsers
        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
            metaThemeColor.setAttribute('content', this.currentTheme === 'dark' ? '#0f172a' : '#ffffff');
        } else {
            const meta = document.createElement('meta');
            meta.name = 'theme-color';
            meta.content = this.currentTheme === 'dark' ? '#0f172a' : '#ffffff';
            document.head.appendChild(meta);
        }
    }

    updateThemeButton() {
        const themeIcon = document.getElementById('themeIcon');
        const themeText = document.querySelector('.theme-text');
        
        if (this.currentTheme === 'dark') {
            themeIcon.className = 'fas fa-sun';
            if (themeText) {
                themeText.textContent = this.getTranslation('light_mode');
            }
        } else {
            themeIcon.className = 'fas fa-moon';
            if (themeText) {
                themeText.textContent = this.getTranslation('dark_mode');
            }
        }
    }

    saveThemePreference() {
        localStorage.setItem('theme', this.currentTheme);
    }

    getTranslation(key) {
        if (this.translations[this.currentLanguage] && this.translations[this.currentLanguage][key]) {
            return this.translations[this.currentLanguage][key];
        }
        return this.translations['en'][key] || key;
    }

    handleExternalLink(e, link) {
        e.preventDefault();
        
        const url = link.href;
        const serviceName = link.closest('.service-card').querySelector('h3').textContent;
        
        // Show confirmation dialog
        const confirmMessage = this.getTranslation('external_link_warning').replace('{service}', serviceName);
        
        if (confirm(confirmMessage)) {
            // Open in new tab with security measures
            const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
            
            if (newWindow) {
                // Track external link click
                this.trackExternalLinkClick(serviceName, url);
                this.showNotification(this.getTranslation('external_link_opened'), 'success');
            } else {
                this.showNotification(this.getTranslation('popup_blocked'), 'error');
            }
        }
    }

    trackExternalLinkClick(serviceName, url) {
        // In a real application, this would send analytics data
        console.log(`External link clicked: ${serviceName} - ${url}`);
        
        // Store in localStorage for analytics
        const clicks = JSON.parse(localStorage.getItem('externalLinkClicks') || '[]');
        clicks.push({
            service: serviceName,
            url: url,
            timestamp: new Date().toISOString(),
            language: this.currentLanguage
        });
        localStorage.setItem('externalLinkClicks', JSON.stringify(clicks));
    }

    filterServicesByCategory(category) {
        // Update active category button
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-category="${category}"]`).classList.add('active');
        
        // Filter service cards
        const serviceCards = document.querySelectorAll('.service-card');
        
        serviceCards.forEach(card => {
            const cardCategory = card.dataset.category;
            
            if (category === 'all' || cardCategory === category) {
                card.classList.remove('hidden', 'filtered-out');
                card.style.display = 'block';
            } else {
                card.classList.add('filtered-out');
                setTimeout(() => {
                    card.classList.add('hidden');
                }, 300);
            }
        });
        
        // Announce filter change to screen readers
        const categoryName = this.getTranslation(`category_${category}`) || category;
        this.announceToScreenReader(`Filtered services by ${categoryName}`);
    }

    initializeGeminiAI() {
        // Initialize Gemini AI service
        this.geminiAI = new GeminiAIService();
        
        // Add AI status indicator to chat header
        this.addAIStatusIndicator();
        
        // Show AI status notification
        if (this.geminiAI.isAIPlugin()) {
            this.showNotification('AI Assistant powered by Gemini AI is ready!', 'success');
        } else {
            this.showNotification('AI Assistant is running in basic mode. Configure API key for enhanced responses.', 'info');
        }
    }

    addAIStatusIndicator() {
        const chatHeader = document.querySelector('.chat-header');
        if (chatHeader && !document.getElementById('aiStatusIndicator')) {
            const statusIndicator = document.createElement('div');
            statusIndicator.id = 'aiStatusIndicator';
            statusIndicator.className = 'ai-status-indicator';
            statusIndicator.innerHTML = `
                <div class="ai-status-dot ${this.geminiAI.isAIPlugin() ? 'active' : 'basic'}"></div>
                <span class="ai-status-text">${this.geminiAI.isAIPlugin() ? 'AI Powered' : 'Basic Mode'}</span>
            `;
            chatHeader.appendChild(statusIndicator);
        }
    }

    showTypingIndicator() {
        const chatMessages = document.getElementById('chatMessages');
        
        // Remove existing typing indicator
        this.hideTypingIndicator();
        
        // Create typing indicator
        const typingDiv = document.createElement('div');
        typingDiv.id = 'typingIndicator';
        typingDiv.className = 'message assistant typing-indicator';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.innerHTML = `
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
            <span class="typing-text">AI is thinking...</span>
        `;
        
        typingDiv.appendChild(contentDiv);
        chatMessages.appendChild(typingDiv);
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    updateAIStatus() {
        const statusIndicator = document.getElementById('aiStatusIndicator');
        if (statusIndicator) {
            const dot = statusIndicator.querySelector('.ai-status-dot');
            const text = statusIndicator.querySelector('.ai-status-text');
            
            if (this.geminiAI.isAIPlugin()) {
                dot.className = 'ai-status-dot active';
                text.textContent = 'AI Powered';
            } else {
                dot.className = 'ai-status-dot basic';
                text.textContent = 'Basic Mode';
            }
        }
    }

    // Enhanced voice input handling with AI
    handleVoiceInput(transcript) {
        this.addMessage(transcript, 'user');
        
        // Show processing indicator for voice input
        this.showNotification('Processing your voice input...', 'info');
        
        // Handle AI response
        this.handleAIResponse(transcript);
    }

    // Enhanced service workflow with AI context
    startServiceWorkflow(service) {
        this.currentService = service;
        this.openChat();
        
        // Get AI-powered service introduction
        const serviceInfo = CONFIG.SERVICES[service];
        if (serviceInfo && this.geminiAI.isAIPlugin()) {
            const context = {
                language: this.currentLanguage,
                currentService: service,
                isLoggedIn: this.isLoggedIn
            };
            
            this.geminiAI.generateResponse(
                `I need help with ${serviceInfo.name}. Can you guide me through the process?`,
                context
            ).then(response => {
                this.addMessage(response, 'assistant');
            }).catch(() => {
                // Fallback to basic response
                this.addMessage(serviceMessages[service] || 'I\'ll help you with this service. Let\'s get started.', 'assistant');
            });
        } else {
            // Fallback to basic response
            const serviceMessages = {
                'birth-certificate': 'I\'ll help you apply for your birth certificate. Let\'s start with your personal details.',
                'aadhaar': 'I can help you with Aadhaar services. What would you like to do - update details or apply for new Aadhaar?',
                'pension': 'I\'ll help you with pension schemes. Let me check your eligibility first.',
                'subsidy': 'I can help you check your subsidy status. Please provide your Aadhaar or mobile number.',
                'ration-card': 'I\'ll help you apply for a ration card. Let\'s start with your family details.',
                'voter-id': 'I can help you register for voter ID. Let\'s begin with your personal information.',
                'pan-card': 'I\'ll help you with PAN card services. Let\'s start with your personal and address details.',
                'passport': 'I can help you with passport services. What type of passport do you need?',
                'driving-license': 'I\'ll help you with driving license services. Let\'s start with your personal details.',
                'epf': 'I can help you with EPF services. Let\'s start with your UAN verification.',
                'gst': 'I\'ll help you with GST services. Let\'s begin with your business details.'
            };
            
            this.addMessage(serviceMessages[service] || 'I\'ll help you with this service. Let\'s get started.', 'assistant');
        }
    }
}

// Initialize the portal when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new EGovernancePortal();
});

// Add CSS for screen reader only content
const style = document.createElement('style');
style.textContent = `
    .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
    }
    
    .notification {
        font-family: var(--font-family);
    }
`;
document.head.appendChild(style);
