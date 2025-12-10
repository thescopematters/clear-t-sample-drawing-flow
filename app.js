// State
const state = {
    structures: [],
    currentView: 'hub', // hub, modal, map-wizard, custom-wizard
    currentStep: 1,
    tempStructure: null
};

// DOM Elements
const app = document.getElementById('app');

// Initialization
function init() {
    render();
}

// Render Router
function render() {
    app.innerHTML = '';
    
    switch (state.currentView) {
        case 'hub':
            renderHub();
            break;
        case 'modal':
            renderHub(); // Keep hub in background
            renderModal();
            break;
        case 'map-wizard':
            renderMapWizard();
            break;
        case 'custom-wizard':
            renderCustomWizard();
            break;
    }
}

// --- Views ---

function renderHeader() {
    return `
        <header class="header">
            <div>
                <h1>Structure Hub</h1>
                <div class="address">3400 Civic Center Blvd, Philadelphia, PA 19104</div>
            </div>
            <div><!-- User profile or other nav --></div>
        </header>
    `;
}

function renderHub() {
    const hasStructures = state.structures.length > 0;
    
    let content = '';
    if (!hasStructures) {
        content = `
            <div class="empty-state">
                <p>No structures defined yet.</p>
                <button class="btn btn-primary" onclick="openModal()">+ Add New Structure</button>
            </div>
        `;
    } else {
        const list = state.structures.map((s, index) => `
            <div class="structure-card">
                <div class="card-info">
                    <h3>${s.name}</h3>
                    <div class="card-meta">
                        <div class="status-badge ${s.status === 'Complete' ? 'status-complete' : 'status-inprogress'}">
                            <span class="status-icon"></span>
                            ${s.status}
                        </div>
                        <span>|</span>
                        <span>Method: ${s.method}</span>
                    </div>
                </div>
                <div class="card-actions">
                    <button class="btn btn-secondary" onclick="editStructure(${index})">Edit</button>
                    <button class="btn btn-secondary" style="color: #EF4444; border-color: #FECACA;" onclick="deleteStructure(${index})">Delete</button>
                </div>
            </div>
        `).join('');
        
        content = `
            <div class="structure-list">
                ${list}
            </div>
            <div class="footer-action">
                <button class="btn btn-primary" onclick="openModal()">+ Add Another Structure</button>
                <button class="btn btn-primary" style="margin-left: 1rem; background-color: #10B981;" ${hasStructures ? '' : 'disabled'}>Finalize Inspection</button>
            </div>
        `;
    }

    app.innerHTML = `
        ${renderHeader()}
        <div class="hub-container">
            <h2 class="section-title">Property Structures</h2>
            ${content}
        </div>
    `;
}

function renderModal() {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal">
            <h2>Add New Structure</h2>
            <div class="form-group">
                <label>Structure Name</label>
                <input type="text" id="structureName" placeholder="e.g., Main House, Shed">
            </div>
            
            <div class="form-group">
                <label>How would you like to draw this structure?</label>
                <div class="method-selection">
                    <div class="method-card" onclick="selectMethod('Google Map Satellite')">
                        <span class="method-icon">🛰️</span>
                        <h3>Google Map Satellite</h3>
                        <p>Draw the perimeter over a satellite image. Best for standard buildings clearly visible from above.</p>
                    </div>
                    <div class="method-card" onclick="selectMethod('Custom Canvas')">
                        <span class="method-icon">✏️</span>
                        <h3>Custom Canvas</h3>
                        <p>Use freehand tools and shapes on a blank grid. Best for complex interiors, basements, or obscured structures.</p>
                    </div>
                </div>
            </div>
            
            <div style="text-align: right; margin-top: 1rem;">
                <button class="btn btn-secondary" onclick="cancelModal()">Cancel</button>
            </div>
        </div>
    `;
    app.appendChild(modal);
}

function renderMapWizard() {
    const steps = ['Locate View', 'Draw Polygon', 'Place Findings', 'Structure Details'];
    const currentStepName = steps[state.currentStep - 1];
    
    let mainContent = '';
    let overlay = '';
    let sidebar = '';

    // Step Logic
    if (state.currentStep === 1) {
        mainContent = `<div class="map-placeholder" style="cursor: move;">[Interactive Satellite Map View]</div>`;
        overlay = `<button class="btn btn-primary" onclick="nextStep()">Confirm View & Start Drawing</button>`;
    } else if (state.currentStep === 2) {
        mainContent = `<div class="map-placeholder" style="cursor: crosshair;">[Map Locked - Drawing Mode]<br>(Click to add points)</div>`;
        overlay = `
            <button class="btn btn-secondary">Undo</button>
            <button class="btn btn-primary" onclick="nextStep()">Save Shape & Continue</button>
        `;
    } else if (state.currentStep === 3) {
        mainContent = `<div class="map-placeholder">[Map with Polygon]<br>(Drag icons here)</div>`;
        sidebar = renderFindingsSidebar();
        overlay = `<button class="btn btn-primary" onclick="nextStep()">Finish Findings</button>`;
    } else if (state.currentStep === 4) {
        mainContent = renderDetailsForm();
    }

    app.innerHTML = `
        <div class="wizard-container">
            <div class="wizard-header">
                <div class="stepper">
                    ${steps.map((s, i) => `
                        <div class="step ${i + 1 === state.currentStep ? 'active' : ''}">
                            <div class="step-number">${i + 1}</div>
                            ${s}
                        </div>
                    `).join('')}
                </div>
                <button class="btn btn-secondary" onclick="cancelWizard()">Exit</button>
            </div>
            <div class="wizard-content">
                ${mainContent}
                ${sidebar}
                ${overlay ? `<div class="wizard-overlay">${overlay}</div>` : ''}
            </div>
        </div>
    `;
}

function renderCustomWizard() {
    const steps = ['Draw Canvas', 'Place Findings', 'Structure Details'];
    
    let mainContent = '';
    let overlay = '';
    let sidebar = '';

    if (state.currentStep === 1) {
        mainContent = `<div class="canvas-placeholder" style="cursor: crosshair;">[Grid Canvas - Drawing Tools Active]</div>`;
        sidebar = `
            <div class="sidebar">
                <h3>Tools</h3>
                <div class="finding-item">✏️ Pencil</div>
                <div class="finding-item">📏 Line</div>
                <div class="finding-item">⬜ Rectangle</div>
            </div>
        `;
        overlay = `<button class="btn btn-primary" onclick="nextStep()">Finished Drawing & Continue</button>`;
    } else if (state.currentStep === 2) {
        mainContent = `<div class="canvas-placeholder">[Canvas Frozen]<br>(Drag icons here)</div>`;
        sidebar = renderFindingsSidebar();
        overlay = `<button class="btn btn-primary" onclick="nextStep()">Finish Findings</button>`;
    } else if (state.currentStep === 3) {
        mainContent = renderDetailsForm();
    }

    app.innerHTML = `
        <div class="wizard-container">
            <div class="wizard-header">
                <div class="stepper">
                    ${steps.map((s, i) => `
                        <div class="step ${i + 1 === state.currentStep ? 'active' : ''}">
                            <div class="step-number">${i + 1}</div>
                            ${s}
                        </div>
                    `).join('')}
                </div>
                <button class="btn btn-secondary" onclick="cancelWizard()">Exit</button>
            </div>
            <div class="wizard-content">
                ${mainContent}
                ${sidebar}
                ${overlay ? `<div class="wizard-overlay">${overlay}</div>` : ''}
            </div>
        </div>
    `;
}

function renderFindingsSidebar() {
    return `
        <div class="sidebar">
            <h3>Findings</h3>
            <div class="finding-item"><span class="finding-icon">⚠️</span> Termite Activity</div>
            <div class="finding-item"><span class="finding-icon">💧</span> Water Damage</div>
            <div class="finding-item"><span class="finding-icon">🍄</span> Mold/Rot</div>
            <div class="finding-item"><span class="finding-icon">🪵</span> Wood Contact</div>
        </div>
    `;
}

function renderDetailsForm() {
    return `
        <div style="overflow-y: auto; height: 100%; background: #F3F4F6;">
            <div class="details-form">
                <h2>Structure Details</h2>
                <div class="form-group">
                    <label>General Structure Notes</label>
                    <textarea placeholder="Enter general observations..."></textarea>
                </div>
                <div class="form-group">
                    <label>Access Issues</label>
                    <input type="text" placeholder="e.g., Locked gate, dog">
                </div>
                <div class="form-group">
                    <label>Estimated Linear Feet</label>
                    <input type="number" placeholder="0">
                </div>
                <div style="text-align: right;">
                    <button class="btn btn-primary" onclick="saveStructure()">Save Structure</button>
                </div>
            </div>
        </div>
    `;
}

// --- Actions ---

window.openModal = function() {
    state.currentView = 'modal';
    render();
};

window.cancelModal = function() {
    state.currentView = 'hub';
    render();
};

window.selectMethod = function(method) {
    const nameInput = document.getElementById('structureName');
    if (!nameInput.value.trim()) {
        alert('Please enter a structure name');
        return;
    }
    
    state.tempStructure = {
        name: nameInput.value,
        method: method,
        status: 'In Progress'
    };
    
    state.currentStep = 1;
    if (method === 'Google Map Satellite') {
        state.currentView = 'map-wizard';
    } else {
        state.currentView = 'custom-wizard';
    }
    render();
};

window.nextStep = function() {
    state.currentStep++;
    render();
};

window.cancelWizard = function() {
    if (confirm('Are you sure you want to exit? Unsaved progress will be lost.')) {
        state.currentView = 'hub';
        state.tempStructure = null;
        render();
    }
};

window.saveStructure = function() {
    state.tempStructure.status = 'Complete';
    state.structures.push(state.tempStructure);
    state.tempStructure = null;
    state.currentView = 'hub';
    render();
};

window.deleteStructure = function(index) {
    if (confirm('Delete this structure?')) {
        state.structures.splice(index, 1);
        render();
    }
};

window.editStructure = function(index) {
    // For prototype, just reopen the wizard at step 1
    const s = state.structures[index];
    state.tempStructure = { ...s };
    state.currentStep = 1;
    if (s.method === 'Google Map Satellite') {
        state.currentView = 'map-wizard';
    } else {
        state.currentView = 'custom-wizard';
    }
    render();
};

// Start
init();
