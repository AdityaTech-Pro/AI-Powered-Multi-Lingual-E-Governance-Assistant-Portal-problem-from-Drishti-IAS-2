// Configuration for AI-Powered Multi-Lingual E-Governance Assistant Portal
// API Keys and Configuration Settings

const CONFIG = {
    // Gemini AI Configuration
    GEMINI_API_KEY: 'YOUR_GEMINI_API_KEY_HERE', // Replace with your actual API key
    GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
    
    // API Configuration
    API_TIMEOUT: 30000, // 30 seconds
    MAX_RETRIES: 3,
    
    // Chat Configuration
    MAX_CHAT_HISTORY: 10, // Keep last 10 messages for context
    RESPONSE_DELAY: 1000, // 1 second delay for realistic typing effect
    
    // Service Configuration
    SERVICES: {
        'birth-certificate': {
            name: 'Birth Certificate',
            category: 'Identity Documents',
            description: 'Apply for birth certificate online',
            url: 'https://crsorgi.gov.in/web/index.php/auth/login',
            requiredDocuments: ['Identity Proof', 'Address Proof', 'Birth Proof'],
            processingTime: '7-15 days',
            fees: '₹50-200'
        },
        'aadhaar': {
            name: 'Aadhaar Card',
            category: 'Identity Documents',
            description: 'Update or apply for Aadhaar',
            url: 'https://uidai.gov.in/',
            requiredDocuments: ['Identity Proof', 'Address Proof', 'Date of Birth Proof'],
            processingTime: '15-30 days',
            fees: 'Free'
        },
        'pan-card': {
            name: 'PAN Card',
            category: 'Identity Documents',
            description: 'Apply for or update PAN card',
            url: 'https://www.incometax.gov.in/iec/foportal/help/individual/return-preparation/pan',
            requiredDocuments: ['Identity Proof', 'Address Proof', 'Date of Birth Proof'],
            processingTime: '7-15 days',
            fees: '₹93-107'
        },
        'passport': {
            name: 'Passport',
            category: 'Identity Documents',
            description: 'Apply for passport services',
            url: 'https://portal2.passportindia.gov.in/',
            requiredDocuments: ['Identity Proof', 'Address Proof', 'Date of Birth Proof', 'Passport Size Photos'],
            processingTime: '30-45 days',
            fees: '₹1,500-3,500'
        },
        'driving-license': {
            name: 'Driving License',
            category: 'Civic Services',
            description: 'Apply for driving license',
            url: 'https://parivahan.gov.in/',
            requiredDocuments: ['Age Proof', 'Address Proof', 'Medical Certificate', 'Learner License'],
            processingTime: '15-30 days',
            fees: '₹200-500'
        },
        'voter-id': {
            name: 'Voter ID',
            category: 'Civic Services',
            description: 'Register for voter ID',
            url: 'https://www.nvsp.in/',
            requiredDocuments: ['Identity Proof', 'Address Proof', 'Age Proof'],
            processingTime: '15-30 days',
            fees: 'Free'
        },
        'pension': {
            name: 'Pension Scheme',
            category: 'Social Security',
            description: 'Apply for government pension',
            url: 'https://pensionersportal.gov.in/',
            requiredDocuments: ['Age Proof', 'Identity Proof', 'Bank Details', 'Service Certificate'],
            processingTime: '30-60 days',
            fees: 'Free'
        },
        'subsidy': {
            name: 'Subsidy Status',
            category: 'Financial Services',
            description: 'Check your subsidy status',
            url: 'https://pmkisan.gov.in/',
            requiredDocuments: ['Aadhaar Number', 'Bank Account Details'],
            processingTime: 'Immediate',
            fees: 'Free'
        },
        'ration-card': {
            name: 'Ration Card',
            category: 'Social Security',
            description: 'Apply for ration card',
            url: 'https://nfsa.gov.in/',
            requiredDocuments: ['Identity Proof', 'Address Proof', 'Family Details', 'Income Certificate'],
            processingTime: '15-30 days',
            fees: 'Free'
        },
        'epf': {
            name: 'EPF Services',
            category: 'Financial Services',
            description: 'Employee Provident Fund services',
            url: 'https://www.epfindia.gov.in/',
            requiredDocuments: ['UAN Number', 'Aadhaar Number', 'Bank Details'],
            processingTime: '7-15 days',
            fees: 'Free'
        },
        'gst': {
            name: 'GST Services',
            category: 'Financial Services',
            description: 'Goods and Services Tax portal',
            url: 'https://www.gst.gov.in/',
            requiredDocuments: ['PAN Card', 'Aadhaar Number', 'Business Details', 'Bank Details'],
            processingTime: '7-15 days',
            fees: 'Free'
        }
    },
    
    // AI Response Templates
    AI_RESPONSES: {
        WELCOME: [
            "Hello! I'm your AI assistant for government services. How can I help you today?",
            "Welcome! I'm here to guide you through various government services. What do you need help with?",
            "Hi there! I can help you with government services like Aadhaar, PAN, Passport, and more. What would you like to know?"
        ],
        SERVICE_HELP: [
            "I'll help you with {service}. Let me guide you through the process step by step.",
            "Great choice! {service} is an important document. I'll walk you through the application process.",
            "I can definitely help you with {service}. Let's start with the basic requirements."
        ],
        DOCUMENT_HELP: [
            "For {service}, you'll need the following documents: {documents}",
            "Here are the required documents for {service}: {documents}",
            "To apply for {service}, make sure you have: {documents}"
        ],
        PROCESSING_INFO: [
            "The processing time for {service} is typically {time} and the fees are {fees}.",
            "Usually, {service} takes {time} to process and costs {fees}.",
            "For {service}, expect a processing time of {time} with fees of {fees}."
        ]
    }
};

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.CONFIG = CONFIG;
} else if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
