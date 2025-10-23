// Gemini AI Integration for E-Governance Assistant Portal
// Provides intelligent, context-aware responses for government services

class GeminiAIService {
    constructor() {
        this.apiKey = CONFIG.GEMINI_API_KEY;
        this.apiUrl = CONFIG.GEMINI_API_URL;
        this.chatHistory = [];
        this.isProcessing = false;
        
        this.init();
    }

    init() {
        // Check if API key is configured
        if (!this.apiKey || this.apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
            console.warn('Gemini API key not configured. Using fallback responses.');
            this.useFallback = true;
        } else {
            this.useFallback = false;
        }
    }

    async generateResponse(userMessage, context = {}) {
        if (this.useFallback) {
            return this.getFallbackResponse(userMessage, context);
        }

        try {
            this.isProcessing = true;
            
            // Prepare the prompt with context
            const prompt = this.buildPrompt(userMessage, context);
            
            // Call Gemini API
            const response = await this.callGeminiAPI(prompt);
            
            // Process and return response
            const processedResponse = this.processResponse(response);
            
            // Add to chat history
            this.addToHistory(userMessage, processedResponse);
            
            return processedResponse;
            
        } catch (error) {
            console.error('Gemini AI Error:', error);
            return this.getFallbackResponse(userMessage, context);
        } finally {
            this.isProcessing = false;
        }
    }

    buildPrompt(userMessage, context) {
        const systemPrompt = `You are an AI assistant for the Indian E-Governance Portal. You help citizens with government services like Aadhaar, PAN, Passport, Driving License, Voter ID, Pension, Subsidies, Ration Card, EPF, and GST.

Key Guidelines:
1. Be helpful, friendly, and empathetic
2. Provide accurate information about Indian government services
3. Guide users through step-by-step processes
4. Mention required documents, processing times, and fees when relevant
5. Use simple, clear language that's easy to understand
6. If asked about a specific service, provide detailed guidance
7. Always encourage users to visit official government websites for applications
8. Be culturally sensitive and respectful
9. If you don't know something, admit it and suggest contacting official helplines

Current Context:
- User Language: ${context.language || 'English'}
- Current Service: ${context.currentService || 'None'}
- User is logged in: ${context.isLoggedIn || false}

Previous conversation:
${this.getChatHistory()}

User Message: ${userMessage}

Please provide a helpful, accurate response in a conversational tone.`;

        return systemPrompt;
    }

    async callGeminiAPI(prompt) {
        const requestBody = {
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 1024,
            },
            safetySettings: [
                {
                    category: "HARM_CATEGORY_HARASSMENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_HATE_SPEECH",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                },
                {
                    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                    threshold: "BLOCK_MEDIUM_AND_ABOVE"
                }
            ]
        };

        const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        
        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            return data.candidates[0].content.parts[0].text;
        } else {
            throw new Error('Invalid response format from Gemini API');
        }
    }

    processResponse(response) {
        // Clean up the response
        let processedResponse = response.trim();
        
        // Remove any unwanted formatting
        processedResponse = processedResponse.replace(/\*\*(.*?)\*\*/g, '$1');
        processedResponse = processedResponse.replace(/\*(.*?)\*/g, '$1');
        
        // Ensure response ends with proper punctuation
        if (!processedResponse.match(/[.!?]$/)) {
            processedResponse += '.';
        }
        
        return processedResponse;
    }

    getFallbackResponse(userMessage, context) {
        const message = userMessage.toLowerCase();
        const currentService = context.currentService;
        
        // Service-specific responses
        if (currentService && CONFIG.SERVICES[currentService]) {
            const service = CONFIG.SERVICES[currentService];
            return this.getServiceSpecificResponse(service, message);
        }
        
        // General responses based on keywords
        if (message.includes('birth certificate') || message.includes('जन्म प्रमाण पत्र')) {
            return this.getServiceResponse('birth-certificate', message);
        } else if (message.includes('aadhaar') || message.includes('आधार')) {
            return this.getServiceResponse('aadhaar', message);
        } else if (message.includes('pan') || message.includes('पैन')) {
            return this.getServiceResponse('pan-card', message);
        } else if (message.includes('passport') || message.includes('पासपोर्ट')) {
            return this.getServiceResponse('passport', message);
        } else if (message.includes('driving license') || message.includes('ड्राइविंग लाइसेंस')) {
            return this.getServiceResponse('driving-license', message);
        } else if (message.includes('voter') || message.includes('वोटर')) {
            return this.getServiceResponse('voter-id', message);
        } else if (message.includes('pension') || message.includes('पेंशन')) {
            return this.getServiceResponse('pension', message);
        } else if (message.includes('subsidy') || message.includes('सब्सिडी')) {
            return this.getServiceResponse('subsidy', message);
        } else if (message.includes('ration') || message.includes('राशन')) {
            return this.getServiceResponse('ration-card', message);
        } else if (message.includes('epf') || message.includes('ईपीएफ')) {
            return this.getServiceResponse('epf', message);
        } else if (message.includes('gst') || message.includes('जीएसटी')) {
            return this.getServiceResponse('gst', message);
        } else if (message.includes('help') || message.includes('मदद')) {
            return this.getRandomResponse(CONFIG.AI_RESPONSES.WELCOME);
        } else {
            return "I'm here to help you with government services. Could you please tell me which specific service you need assistance with? I can help you with Aadhaar, PAN, Passport, Driving License, Voter ID, and many other government services.";
        }
    }

    getServiceResponse(serviceId, message) {
        const service = CONFIG.SERVICES[serviceId];
        if (!service) return this.getRandomResponse(CONFIG.AI_RESPONSES.WELCOME);
        
        let response = this.getRandomResponse(CONFIG.AI_RESPONSES.SERVICE_HELP).replace('{service}', service.name);
        
        if (message.includes('document') || message.includes('required') || message.includes('कागजात')) {
            const documents = service.requiredDocuments.join(', ');
            response += ' ' + this.getRandomResponse(CONFIG.AI_RESPONSES.DOCUMENT_HELP)
                .replace('{service}', service.name)
                .replace('{documents}', documents);
        }
        
        if (message.includes('time') || message.includes('cost') || message.includes('fees') || message.includes('समय')) {
            response += ' ' + this.getRandomResponse(CONFIG.AI_RESPONSES.PROCESSING_INFO)
                .replace('{service}', service.name)
                .replace('{time}', service.processingTime)
                .replace('{fees}', service.fees);
        }
        
        response += ` You can visit the official website at ${service.url} to start your application.`;
        
        return response;
    }

    getServiceSpecificResponse(service, message) {
        let response = `I'll help you with ${service.name}. `;
        
        if (message.includes('how') || message.includes('कैसे')) {
            response += `Here's how to apply for ${service.name}: `;
            response += `1. Visit the official website: ${service.url} `;
            response += `2. Create an account or login `;
            response += `3. Fill out the application form `;
            response += `4. Upload required documents `;
            response += `5. Pay the applicable fees `;
            response += `6. Submit your application `;
            response += `7. Track your application status `;
        }
        
        if (message.includes('document') || message.includes('कागजात')) {
            response += `Required documents: ${service.requiredDocuments.join(', ')}. `;
        }
        
        if (message.includes('time') || message.includes('समय')) {
            response += `Processing time: ${service.processingTime}. Fees: ${service.fees}. `;
        }
        
        return response;
    }

    getRandomResponse(responses) {
        return responses[Math.floor(Math.random() * responses.length)];
    }

    addToHistory(userMessage, aiResponse) {
        this.chatHistory.push({
            user: userMessage,
            assistant: aiResponse,
            timestamp: new Date().toISOString()
        });
        
        // Keep only last 10 messages
        if (this.chatHistory.length > CONFIG.MAX_CHAT_HISTORY) {
            this.chatHistory = this.chatHistory.slice(-CONFIG.MAX_CHAT_HISTORY);
        }
    }

    getChatHistory() {
        if (this.chatHistory.length === 0) return 'No previous conversation.';
        
        return this.chatHistory.map(msg => 
            `User: ${msg.user}\nAssistant: ${msg.assistant}`
        ).join('\n\n');
    }

    clearHistory() {
        this.chatHistory = [];
    }

    isAIPlugin() {
        return !this.useFallback;
    }

    getProcessingStatus() {
        return this.isProcessing;
    }
}

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.GeminiAIService = GeminiAIService;
} else if (typeof module !== 'undefined' && module.exports) {
    module.exports = GeminiAIService;
}
