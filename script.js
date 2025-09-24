// Medicine Dashboard JavaScript
class MedicineDashboard {
    constructor() {
        this.medicines = JSON.parse(localStorage.getItem('medicines')) || [];
        this.currentEditId = null;
        this.currentDeleteId = null;
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        
        this.initializeTheme();
        this.initializeAuth();
        this.initializeElements();
        this.attachEventListeners();
        
        if (this.isLoggedIn) {
            this.showDashboard();
            this.renderMedicines();
            this.updateCounts();
        } else {
            this.showLogin();
        }
    }

    initializeElements() {
        // Form elements
        this.form = document.getElementById('medicineForm');
        this.formTitle = document.getElementById('formTitle');
        this.submitBtn = document.getElementById('submitBtn');
        this.cancelBtn = document.getElementById('cancelBtn');
        this.closeForm = document.getElementById('closeForm');
        
        // Input elements
        this.medicineNameInput = document.getElementById('medicineName');
        this.dosageInput = document.getElementById('dosage');
        this.timingInput = document.getElementById('timing');
        
        // Search and filter elements
        this.searchBox = document.getElementById('searchBox');
        this.filterStatus = document.getElementById('filterStatus');
        this.sortBy = document.getElementById('sortBy');
        
        // Display elements
        this.medicineList = document.getElementById('medicineList');
        this.emptyState = document.getElementById('emptyState');
        this.medicineCount = document.getElementById('medicineCount');
        this.takenCount = document.getElementById('takenCount');
        this.pendingCount = document.getElementById('pendingCount');
        
        // Modal elements
        this.deleteModal = document.getElementById('deleteModal');
        this.deleteMedicineName = document.getElementById('deleteMedicineName');
        this.confirmDelete = document.getElementById('confirmDelete');
        this.cancelDelete = document.getElementById('cancelDelete');
        
        // Toast container
        this.toastContainer = document.getElementById('toastContainer');
        
        // Theme toggle (dashboard)
        this.themeToggle = document.getElementById('themeToggle');
        this.lightLabel = document.querySelector('.light-label');
        this.darkLabel = document.querySelector('.dark-label');
        
        // Theme toggle (login page)
        this.loginThemeToggle = document.getElementById('loginThemeToggle');
        this.loginLightLabel = document.querySelector('.login-theme-toggle .light-label');
        this.loginDarkLabel = document.querySelector('.login-theme-toggle .dark-label');
        
        // Authentication elements
        this.loginPage = document.getElementById('loginPage');
        this.dashboardPage = document.getElementById('dashboardPage');
        this.loginForm = document.getElementById('loginForm');
        this.usernameInput = document.getElementById('username');
        this.passwordInput = document.getElementById('password');
        this.logoutBtn = document.getElementById('logoutBtn');
    }

    attachEventListeners() {
        // Form events
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        this.cancelBtn.addEventListener('click', () => this.cancelEdit());
        this.closeForm.addEventListener('click', () => this.cancelEdit());
        
        // Search and filter events
        this.searchBox.addEventListener('input', () => this.filterAndRenderMedicines());
        this.filterStatus.addEventListener('change', () => this.filterAndRenderMedicines());
        this.sortBy.addEventListener('change', () => this.filterAndRenderMedicines());
        
        // Modal events
        this.confirmDelete.addEventListener('click', () => this.deleteMedicine());
        this.cancelDelete.addEventListener('click', () => this.hideDeleteModal());
        
        // Theme toggle events (dashboard)
        if (this.themeToggle) {
            this.themeToggle.addEventListener('click', () => this.toggleTheme());
            this.lightLabel.addEventListener('click', () => this.setTheme('light'));
            this.darkLabel.addEventListener('click', () => this.setTheme('dark'));
        }
        
        // Theme toggle events (login page)
        if (this.loginThemeToggle) {
            this.loginThemeToggle.addEventListener('click', () => this.toggleTheme());
            this.loginLightLabel.addEventListener('click', () => this.setTheme('light'));
            this.loginDarkLabel.addEventListener('click', () => this.setTheme('dark'));
        }
        
        // Authentication events
        this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        this.logoutBtn.addEventListener('click', () => this.handleLogout());
        
        // Click outside modal to close
        this.deleteModal.addEventListener('click', (e) => {
            if (e.target === this.deleteModal) {
                this.hideDeleteModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideDeleteModal();
                this.cancelEdit();
            }
        });
    }

    initializeTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        this.updateThemeToggle();
    }

    initializeAuth() {
        // Set up authentication state
        this.credentials = {
            username: 'admin',
            password: 'admin'
        };
    }

    handleLogin(e) {
        e.preventDefault();
        
        const username = this.usernameInput.value.trim();
        const password = this.passwordInput.value.trim();
        
        if (username === this.credentials.username && password === this.credentials.password) {
            this.isLoggedIn = true;
            localStorage.setItem('isLoggedIn', 'true');
            this.showDashboard();
            this.renderMedicines();
            this.updateCounts();
            this.showToast('Welcome! Login successful', 'success');
        } else {
            this.showToast('Invalid username or password', 'error');
            this.passwordInput.value = '';
            this.passwordInput.focus();
        }
    }

    handleLogout() {
        this.isLoggedIn = false;
        localStorage.removeItem('isLoggedIn');
        this.showLogin();
        this.showToast('Logged out successfully', 'info');
        
        // Clear form data
        this.usernameInput.value = '';
        this.passwordInput.value = '';
    }

    showLogin() {
        this.loginPage.style.display = 'flex';
        this.dashboardPage.style.display = 'none';
        
        // Focus on username input
        setTimeout(() => {
            this.usernameInput.focus();
        }, 100);
    }

    showDashboard() {
        this.loginPage.style.display = 'none';
        this.dashboardPage.style.display = 'block';
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme();
    }

    setTheme(theme) {
        if (this.currentTheme !== theme) {
            this.currentTheme = theme;
            this.applyTheme();
        }
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        localStorage.setItem('theme', this.currentTheme);
        this.updateThemeToggle();
        
        const themeName = this.currentTheme === 'dark' ? 'Dark' : 'Light';
        this.showToast(`Switched to ${themeName} mode`, 'info');
    }

    updateThemeToggle() {
        // The CSS handles the visual transition automatically
        // based on the data-theme attribute
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    handleFormSubmit(e) {
        e.preventDefault();
        
        const name = this.medicineNameInput.value.trim();
        const dosage = this.dosageInput.value.trim();
        const timing = this.timingInput.value;
        
        if (!name || !dosage || !timing) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        if (this.currentEditId) {
            this.updateMedicine(this.currentEditId, name, dosage, timing);
        } else {
            this.addMedicine(name, dosage, timing);
        }
    }

    addMedicine(name, dosage, timing) {
        const medicine = {
            id: this.generateId(),
            name,
            dosage,
            timing,
            taken: false,
            dateAdded: new Date().toISOString(),
            lastTaken: null
        };

        this.medicines.push(medicine);
        this.saveMedicines();
        this.renderMedicines();
        this.updateCounts();
        this.resetForm();
        
        this.showToast(`${name} added successfully!`, 'success');
    }

    updateMedicine(id, name, dosage, timing) {
        const medicineIndex = this.medicines.findIndex(med => med.id === id);
        if (medicineIndex !== -1) {
            this.medicines[medicineIndex] = {
                ...this.medicines[medicineIndex],
                name,
                dosage,
                timing
            };
            
            this.saveMedicines();
            this.renderMedicines();
            this.resetForm();
            
            this.showToast(`${name} updated successfully!`, 'success');
        }
    }

    editMedicine(id) {
        const medicine = this.medicines.find(med => med.id === id);
        if (medicine) {
            this.currentEditId = id;
            
            this.medicineNameInput.value = medicine.name;
            this.dosageInput.value = medicine.dosage;
            this.timingInput.value = medicine.timing;
            
            this.formTitle.innerHTML = '<i class="fas fa-edit"></i> Edit Medicine';
            this.submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Medicine';
            this.cancelBtn.style.display = 'flex';
            this.closeForm.style.display = 'flex';
            
            // Scroll to form
            this.form.scrollIntoView({ behavior: 'smooth' });
            this.medicineNameInput.focus();
        }
    }

    showDeleteModal(id) {
        const medicine = this.medicines.find(med => med.id === id);
        if (medicine) {
            this.currentDeleteId = id;
            this.deleteMedicineName.textContent = medicine.name;
            this.deleteModal.classList.add('show');
        }
    }

    hideDeleteModal() {
        this.deleteModal.classList.remove('show');
        this.currentDeleteId = null;
    }

    deleteMedicine() {
        if (this.currentDeleteId) {
            const medicineIndex = this.medicines.findIndex(med => med.id === this.currentDeleteId);
            if (medicineIndex !== -1) {
                const medicineName = this.medicines[medicineIndex].name;
                this.medicines.splice(medicineIndex, 1);
                
                this.saveMedicines();
                this.renderMedicines();
                this.updateCounts();
                this.hideDeleteModal();
                
                this.showToast(`${medicineName} deleted successfully!`, 'success');
            }
        }
    }

    toggleMedicineTaken(id) {
        const medicine = this.medicines.find(med => med.id === id);
        if (medicine) {
            medicine.taken = !medicine.taken;
            medicine.lastTaken = medicine.taken ? new Date().toISOString() : null;
            
            this.saveMedicines();
            this.renderMedicines();
            this.updateCounts();
            
            const status = medicine.taken ? 'marked as taken' : 'marked as not taken';
            this.showToast(`${medicine.name} ${status}!`, 'info');
        }
    }

    cancelEdit() {
        this.currentEditId = null;
        this.resetForm();
    }

    resetForm() {
        this.form.reset();
        this.formTitle.innerHTML = '<i class="fas fa-plus-circle"></i> Add New Medicine';
        this.submitBtn.innerHTML = '<i class="fas fa-save"></i> Add Medicine';
        this.cancelBtn.style.display = 'none';
        this.closeForm.style.display = 'none';
        this.currentEditId = null;
    }

    saveMedicines() {
        localStorage.setItem('medicines', JSON.stringify(this.medicines));
    }

    getFilteredMedicines() {
        let filtered = [...this.medicines];
        
        // Search filter
        const searchTerm = this.searchBox.value.toLowerCase().trim();
        if (searchTerm) {
            filtered = filtered.filter(med => 
                med.name.toLowerCase().includes(searchTerm) ||
                med.dosage.toLowerCase().includes(searchTerm) ||
                med.timing.toLowerCase().includes(searchTerm)
            );
        }
        
        // Status filter
        const statusFilter = this.filterStatus.value;
        if (statusFilter !== 'all') {
            filtered = filtered.filter(med => 
                statusFilter === 'taken' ? med.taken : !med.taken
            );
        }
        
        // Sort
        const sortBy = this.sortBy.value;
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'dosage':
                    return a.dosage.localeCompare(b.dosage);
                case 'timing':
                    return a.timing.localeCompare(b.timing);
                case 'dateAdded':
                    return new Date(b.dateAdded) - new Date(a.dateAdded);
                default:
                    return 0;
            }
        });
        
        return filtered;
    }

    filterAndRenderMedicines() {
        this.renderMedicines();
    }

    renderMedicines() {
        const filtered = this.getFilteredMedicines();
        
        if (filtered.length === 0) {
            this.medicineList.style.display = 'none';
            this.emptyState.style.display = 'block';
            return;
        }
        
        this.medicineList.style.display = 'grid';
        this.emptyState.style.display = 'none';
        
        this.medicineList.innerHTML = filtered.map(medicine => this.createMedicineHTML(medicine)).join('');
        
        // Attach event listeners to medicine items
        this.attachMedicineEventListeners();
    }

    createMedicineHTML(medicine) {
        const takenClass = medicine.taken ? 'taken' : '';
        const checkedClass = medicine.taken ? 'checked' : '';
        const checkIcon = medicine.taken ? '<i class="fas fa-check"></i>' : '';
        
        const lastTaken = medicine.lastTaken 
            ? new Date(medicine.lastTaken).toLocaleDateString()
            : 'Never';
            
        return `
            <div class="medicine-item ${takenClass}" data-id="${medicine.id}">
                <div class="medicine-header">
                    <div class="medicine-info">
                        <h4 class="medicine-name">
                            <i class="fas fa-capsules"></i>
                            ${medicine.name}
                        </h4>
                    </div>
                    <div class="medicine-actions">
                        <button class="action-btn edit-btn" onclick="dashboard.editMedicine('${medicine.id}')" title="Edit Medicine">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete-btn" onclick="dashboard.showDeleteModal('${medicine.id}')" title="Delete Medicine">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                
                <div class="medicine-details">
                    <span><i class="fas fa-prescription-bottle"></i> ${medicine.dosage}</span>
                    <span><i class="fas fa-clock"></i> ${medicine.timing}</span>
                    <span><i class="fas fa-calendar-alt"></i> Added: ${new Date(medicine.dateAdded).toLocaleDateString()}</span>
                </div>
                
                <div class="medicine-status">
                    <div class="status-checkbox ${checkedClass}" onclick="dashboard.toggleMedicineTaken('${medicine.id}')">
                        ${checkIcon}
                    </div>
                    <span>${medicine.taken ? 'Taken today' : 'Not taken yet'}</span>
                    ${medicine.taken ? `<span style="margin-left: auto; font-size: 12px; color: #28a745;">Last taken: ${lastTaken}</span>` : ''}
                </div>
            </div>
        `;
    }

    attachMedicineEventListeners() {
        // Event listeners are handled via onclick attributes in the HTML
        // This method can be used for additional event listeners if needed
    }

    updateCounts() {
        const totalCount = this.medicines.length;
        const takenCount = this.medicines.filter(med => med.taken).length;
        const pendingCount = totalCount - takenCount;
        
        this.medicineCount.textContent = totalCount;
        this.takenCount.textContent = takenCount;
        this.pendingCount.textContent = pendingCount;
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = this.getToastIcon(type);
        toast.innerHTML = `
            <i class="${icon}"></i>
            <span>${message}</span>
        `;
        
        this.toastContainer.appendChild(toast);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            toast.classList.add('removing');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 4000);
    }

    getToastIcon(type) {
        switch (type) {
            case 'success':
                return 'fas fa-check-circle';
            case 'error':
                return 'fas fa-exclamation-circle';
            case 'info':
                return 'fas fa-info-circle';
            default:
                return 'fas fa-info-circle';
        }
    }

    // Utility method to reset all medicines' taken status (for demo purposes)
    resetAllMedicineStatus() {
        this.medicines.forEach(med => {
            med.taken = false;
            med.lastTaken = null;
        });
        this.saveMedicines();
        this.renderMedicines();
        this.updateCounts();
        this.showToast('All medicines reset to not taken', 'info');
    }

    // Export data (for backup purposes)
    exportData() {
        const dataStr = JSON.stringify(this.medicines, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `medicine-dashboard-backup-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showToast('Data exported successfully!', 'success');
    }

    // Import data (for restore purposes)
    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedMedicines = JSON.parse(e.target.result);
                if (Array.isArray(importedMedicines)) {
                    this.medicines = importedMedicines;
                    this.saveMedicines();
                    this.renderMedicines();
                    this.updateCounts();
                    this.showToast('Data imported successfully!', 'success');
                } else {
                    this.showToast('Invalid file format', 'error');
                }
            } catch (error) {
                this.showToast('Error importing data', 'error');
            }
        };
        reader.readAsText(file);
    }
}

// Initialize the dashboard when the page loads
let dashboard;

document.addEventListener('DOMContentLoaded', () => {
    dashboard = new MedicineDashboard();
    
    // Add some demo data if no medicines exist
    if (dashboard.medicines.length === 0) {
        const demoMedicines = [
            {
                id: 'demo1',
                name: 'Paracetamol',
                dosage: '500mg',
                timing: 'Morning',
                taken: false,
                dateAdded: new Date().toISOString(),
                lastTaken: null
            },
            {
                id: 'demo2',
                name: 'Vitamin D',
                dosage: '1000 IU',
                timing: 'After Meals',
                taken: true,
                dateAdded: new Date(Date.now() - 86400000).toISOString(), // Yesterday
                lastTaken: new Date().toISOString()
            },
            {
                id: 'demo3',
                name: 'Omega-3',
                dosage: '1000mg',
                timing: 'Evening',
                taken: false,
                dateAdded: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
                lastTaken: null
            }
        ];
        
        dashboard.medicines = demoMedicines;
        dashboard.saveMedicines();
        dashboard.renderMedicines();
        dashboard.updateCounts();
        
        dashboard.showToast('Welcome! Demo medicines have been added.', 'info');
    }
});

// Global functions for debugging and additional features
window.resetAllMedicines = () => dashboard.resetAllMedicineStatus();
window.exportMedicineData = () => dashboard.exportData();
window.clearAllData = () => {
    if (confirm('Are you sure you want to clear all medicine data? This cannot be undone.')) {
        localStorage.removeItem('medicines');
        location.reload();
    }
};
