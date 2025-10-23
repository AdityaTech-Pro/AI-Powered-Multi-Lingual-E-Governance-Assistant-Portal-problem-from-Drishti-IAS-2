// Service Status Tracking Component
// Real-time tracking of government service applications

class ServiceStatusTracker {
    constructor() {
        this.services = {
            'birth-certificate': {
                name: 'Birth Certificate',
                status: 'processing',
                submittedDate: '2024-01-15',
                estimatedCompletion: '2024-01-22',
                currentStep: 'Document Verification',
                steps: [
                    { name: 'Application Submitted', completed: true, date: '2024-01-15' },
                    { name: 'Document Verification', completed: false, date: null },
                    { name: 'Approval', completed: false, date: null },
                    { name: 'Certificate Generation', completed: false, date: null },
                    { name: 'Ready for Download', completed: false, date: null }
                ]
            },
            'aadhaar': {
                name: 'Aadhaar Card',
                status: 'approved',
                submittedDate: '2024-01-10',
                estimatedCompletion: '2024-01-17',
                currentStep: 'Ready for Collection',
                steps: [
                    { name: 'Application Submitted', completed: true, date: '2024-01-10' },
                    { name: 'Biometric Verification', completed: true, date: '2024-01-12' },
                    { name: 'Document Verification', completed: true, date: '2024-01-14' },
                    { name: 'Approval', completed: true, date: '2024-01-16' },
                    { name: 'Card Generation', completed: true, date: '2024-01-17' },
                    { name: 'Ready for Collection', completed: true, date: '2024-01-17' }
                ]
            },
            'pension': {
                name: 'Pension Scheme',
                status: 'under-review',
                submittedDate: '2024-01-20',
                estimatedCompletion: '2024-02-05',
                currentStep: 'Eligibility Check',
                steps: [
                    { name: 'Application Submitted', completed: true, date: '2024-01-20' },
                    { name: 'Eligibility Check', completed: false, date: null },
                    { name: 'Document Verification', completed: false, date: null },
                    { name: 'Approval', completed: false, date: null },
                    { name: 'Pension Processing', completed: false, date: null }
                ]
            }
        };
        
        this.init();
    }

    init() {
        this.createStatusModal();
        this.setupEventListeners();
        this.startStatusUpdates();
    }

    createStatusModal() {
        const modalHTML = `
            <div class="modal" id="statusModal">
                <div class="modal-content status-modal">
                    <div class="modal-header">
                        <h3 data-translate="service_status">Service Status</h3>
                        <button class="modal-close" id="statusModalClose">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div class="status-summary" id="statusSummary">
                            <!-- Status summary will be populated here -->
                        </div>
                        <div class="status-timeline" id="statusTimeline">
                            <!-- Timeline will be populated here -->
                        </div>
                        <div class="status-actions">
                            <button class="btn btn-primary" id="downloadCertificate" style="display: none;">
                                <i class="fas fa-download"></i>
                                <span data-translate="download_certificate">Download Certificate</span>
                            </button>
                            <button class="btn btn-outline" id="trackAnother">
                                <i class="fas fa-search"></i>
                                <span data-translate="track_another">Track Another Service</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    setupEventListeners() {
        // Status modal close
        document.getElementById('statusModalClose').addEventListener('click', () => {
            this.closeStatusModal();
        });

        // Download certificate
        document.getElementById('downloadCertificate').addEventListener('click', () => {
            this.downloadCertificate();
        });

        // Track another service
        document.getElementById('trackAnother').addEventListener('click', () => {
            this.trackAnotherService();
        });

        // Close modal on outside click
        document.getElementById('statusModal').addEventListener('click', (e) => {
            if (e.target.id === 'statusModal') {
                this.closeStatusModal();
            }
        });
    }

    showServiceStatus(serviceId) {
        const service = this.services[serviceId];
        if (!service) {
            this.showNotification('Service not found', 'error');
            return;
        }

        this.currentService = serviceId;
        this.updateStatusDisplay(service);
        this.openStatusModal();
    }

    updateStatusDisplay(service) {
        const statusSummary = document.getElementById('statusSummary');
        const statusTimeline = document.getElementById('statusTimeline');
        const downloadBtn = document.getElementById('downloadCertificate');

        // Update status summary
        statusSummary.innerHTML = `
            <div class="status-card">
                <div class="status-header">
                    <h4>${service.name}</h4>
                    <span class="status-badge status-${service.status}">${this.getStatusText(service.status)}</span>
                </div>
                <div class="status-details">
                    <div class="status-item">
                        <i class="fas fa-calendar"></i>
                        <span><strong>Submitted:</strong> ${this.formatDate(service.submittedDate)}</span>
                    </div>
                    <div class="status-item">
                        <i class="fas fa-clock"></i>
                        <span><strong>Estimated Completion:</strong> ${this.formatDate(service.estimatedCompletion)}</span>
                    </div>
                    <div class="status-item">
                        <i class="fas fa-tasks"></i>
                        <span><strong>Current Step:</strong> ${service.currentStep}</span>
                    </div>
                </div>
            </div>
        `;

        // Update timeline
        statusTimeline.innerHTML = `
            <h5 data-translate="progress_timeline">Progress Timeline</h5>
            <div class="timeline">
                ${service.steps.map((step, index) => `
                    <div class="timeline-item ${step.completed ? 'completed' : ''} ${index === this.getCurrentStepIndex(service) ? 'current' : ''}">
                        <div class="timeline-marker">
                            <i class="fas ${step.completed ? 'fa-check' : 'fa-clock'}"></i>
                        </div>
                        <div class="timeline-content">
                            <h6>${step.name}</h6>
                            ${step.date ? `<small>${this.formatDate(step.date)}</small>` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        // Show/hide download button
        if (service.status === 'approved' || service.status === 'completed') {
            downloadBtn.style.display = 'inline-flex';
        } else {
            downloadBtn.style.display = 'none';
        }
    }

    getStatusText(status) {
        const statusTexts = {
            'submitted': 'Submitted',
            'processing': 'Processing',
            'under-review': 'Under Review',
            'approved': 'Approved',
            'completed': 'Completed',
            'rejected': 'Rejected'
        };
        return statusTexts[status] || 'Unknown';
    }

    getCurrentStepIndex(service) {
        return service.steps.findIndex(step => !step.completed);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    openStatusModal() {
        const modal = document.getElementById('statusModal');
        modal.classList.add('active');
        modal.style.display = 'flex';
    }

    closeStatusModal() {
        const modal = document.getElementById('statusModal');
        modal.classList.remove('active');
        modal.style.display = 'none';
    }

    downloadCertificate() {
        // Simulate certificate download
        this.showNotification('Certificate download started...', 'success');
        
        // In a real application, this would trigger an actual download
        setTimeout(() => {
            this.showNotification('Certificate downloaded successfully!', 'success');
        }, 2000);
    }

    trackAnotherService() {
        this.closeStatusModal();
        // Open service selection or search
        this.showServiceSearch();
    }

    showServiceSearch() {
        const searchHTML = `
            <div class="modal" id="serviceSearchModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 data-translate="track_service">Track Service</h3>
                        <button class="modal-close" id="serviceSearchClose">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div class="search-form">
                            <div class="form-group">
                                <label for="applicationNumber" data-translate="application_number">Application Number</label>
                                <input type="text" id="applicationNumber" placeholder="Enter your application number">
                            </div>
                            <div class="form-group">
                                <label for="mobileNumber" data-translate="mobile_number">Mobile Number</label>
                                <input type="tel" id="mobileNumber" placeholder="Enter your mobile number">
                            </div>
                            <button class="btn btn-primary" id="searchService">
                                <i class="fas fa-search"></i>
                                <span data-translate="search">Search</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', searchHTML);
        
        // Setup event listeners for search modal
        document.getElementById('serviceSearchClose').addEventListener('click', () => {
            this.closeServiceSearch();
        });
        
        document.getElementById('searchService').addEventListener('click', () => {
            this.searchService();
        });
        
        // Close on outside click
        document.getElementById('serviceSearchModal').addEventListener('click', (e) => {
            if (e.target.id === 'serviceSearchModal') {
                this.closeServiceSearch();
            }
        });
    }

    closeServiceSearch() {
        const modal = document.getElementById('serviceSearchModal');
        if (modal) {
            modal.remove();
        }
    }

    searchService() {
        const applicationNumber = document.getElementById('applicationNumber').value;
        const mobileNumber = document.getElementById('mobileNumber').value;
        
        if (!applicationNumber && !mobileNumber) {
            this.showNotification('Please enter application number or mobile number', 'error');
            return;
        }
        
        // Simulate service search
        this.showNotification('Searching for your service...', 'info');
        
        setTimeout(() => {
            // In a real application, this would search actual records
            const foundService = Object.keys(this.services)[0]; // Simulate finding a service
            this.closeServiceSearch();
            this.showServiceStatus(foundService);
        }, 1500);
    }

    startStatusUpdates() {
        // Simulate real-time status updates
        setInterval(() => {
            this.updateServiceStatuses();
        }, 30000); // Update every 30 seconds
    }

    updateServiceStatuses() {
        // Simulate status changes
        Object.keys(this.services).forEach(serviceId => {
            const service = this.services[serviceId];
            if (service.status === 'processing' && Math.random() < 0.1) {
                // 10% chance of status update
                this.advanceServiceStatus(serviceId);
            }
        });
    }

    advanceServiceStatus(serviceId) {
        const service = this.services[serviceId];
        const currentStepIndex = this.getCurrentStepIndex(service);
        
        if (currentStepIndex < service.steps.length) {
            service.steps[currentStepIndex].completed = true;
            service.steps[currentStepIndex].date = new Date().toISOString().split('T')[0];
            
            if (currentStepIndex + 1 < service.steps.length) {
                service.currentStep = service.steps[currentStepIndex + 1].name;
            } else {
                service.status = 'completed';
                service.currentStep = 'Completed';
            }
            
            // Notify user if they're currently viewing this service
            if (this.currentService === serviceId) {
                this.updateStatusDisplay(service);
                this.showNotification(`Status updated: ${service.currentStep}`, 'info');
            }
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Get current theme
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        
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
        
        // Set background color based on type and theme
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
}

// Add CSS for status tracking components
const statusStyles = `
    .status-modal .modal-content {
        max-width: 600px;
    }
    
    .status-card {
        background: var(--light-gray);
        border-radius: var(--radius-lg);
        padding: var(--spacing-6);
        margin-bottom: var(--spacing-6);
    }
    
    .status-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: var(--spacing-4);
    }
    
    .status-header h4 {
        margin: 0;
        color: var(--text-dark);
    }
    
    .status-badge {
        padding: var(--spacing-1) var(--spacing-3);
        border-radius: var(--radius-md);
        font-size: var(--font-size-sm);
        font-weight: 500;
        text-transform: uppercase;
    }
    
    .status-submitted { background: var(--warning); color: white; }
    .status-processing { background: var(--primary-blue); color: white; }
    .status-under-review { background: var(--saffron); color: white; }
    .status-approved { background: var(--success); color: white; }
    .status-completed { background: var(--success); color: white; }
    .status-rejected { background: var(--error); color: white; }
    
    .status-details {
        display: grid;
        gap: var(--spacing-3);
    }
    
    .status-item {
        display: flex;
        align-items: center;
        gap: var(--spacing-2);
        color: var(--medium-gray);
    }
    
    .status-item i {
        color: var(--primary-blue);
        width: 16px;
    }
    
    .timeline {
        position: relative;
        padding-left: var(--spacing-6);
    }
    
    .timeline::before {
        content: '';
        position: absolute;
        left: 15px;
        top: 0;
        bottom: 0;
        width: 2px;
        background: var(--border-color);
    }
    
    .timeline-item {
        position: relative;
        margin-bottom: var(--spacing-6);
        padding-left: var(--spacing-6);
    }
    
    .timeline-item.completed .timeline-marker {
        background: var(--success);
        color: white;
    }
    
    .timeline-item.current .timeline-marker {
        background: var(--primary-blue);
        color: white;
        animation: pulse 2s infinite;
    }
    
    .timeline-marker {
        position: absolute;
        left: -15px;
        top: 0;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: var(--border-color);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: var(--font-size-sm);
    }
    
    .timeline-content h6 {
        margin: 0 0 var(--spacing-1) 0;
        color: var(--text-dark);
    }
    
    .timeline-content small {
        color: var(--medium-gray);
    }
    
    .status-actions {
        display: flex;
        gap: var(--spacing-3);
        justify-content: center;
        margin-top: var(--spacing-6);
    }
    
    .search-form {
        max-width: 400px;
        margin: 0 auto;
    }
    
    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.7; }
    }
`;

// Add styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = statusStyles;
document.head.appendChild(styleSheet);

// Export for use in main script
if (typeof window !== 'undefined') {
    window.ServiceStatusTracker = ServiceStatusTracker;
}
