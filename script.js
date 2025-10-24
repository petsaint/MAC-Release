// Application State
let appState = {
    routerIP: '',
    switchSerial: '',
    currentPort: '',
    foundMAC: '',
    commandLog: []
};

// DOM Elements
const step1 = document.getElementById('step1');
const step2 = document.getElementById('step2');
const step3 = document.getElementById('step3');
const step4 = document.getElementById('step4');

const routerIPInput = document.getElementById('routerIP');
const switchSerialInput = document.getElementById('switchSerial');
const portNumberInput = document.getElementById('portNumber');

const connectBtn = document.getElementById('connectBtn');
const checkPortBtn = document.getElementById('checkPortBtn');
const releaseBtn = document.getElementById('releaseBtn');
const checkAnotherPort = document.getElementById('checkAnotherPort');
const releaseAnother = document.getElementById('releaseAnother');
const resetApp = document.getElementById('resetApp');
const backToStep1 = document.getElementById('backToStep1');

const displayRouterIP = document.getElementById('displayRouterIP');
const displaySwitchSerial = document.getElementById('displaySwitchSerial');
const portStatus = document.getElementById('portStatus');
const macInfo = document.getElementById('macInfo');
const noMacInfo = document.getElementById('noMacInfo');
const macAddress = document.getElementById('macAddress');
const releasedPort = document.getElementById('releasedPort');
const releasedMAC = document.getElementById('releasedMAC');

const loadingOverlay = document.getElementById('loadingOverlay');
const errorBox = document.getElementById('errorBox');
const errorMessage = document.getElementById('errorMessage');
const closeError = document.getElementById('closeError');

const commandLog = document.getElementById('commandLog');
const logContent = document.getElementById('logContent');
const toggleLog = document.getElementById('toggleLog');

// Event Listeners
connectBtn.addEventListener('click', connectToSwitch);
checkPortBtn.addEventListener('click', checkPort);
releaseBtn.addEventListener('click', releaseMACAddress);
checkAnotherPort.addEventListener('click', () => goToStep(2));
releaseAnother.addEventListener('click', () => goToStep(2));
resetApp.addEventListener('click', () => {
    resetApplication();
    goToStep(1);
});
backToStep1.addEventListener('click', () => goToStep(1));
closeError.addEventListener('click', hideError);
toggleLog.addEventListener('click', toggleCommandLog);

// Allow Enter key to submit
routerIPInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') connectToSwitch();
});
switchSerialInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') connectToSwitch();
});
portNumberInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') checkPort();
});

// Step Navigation
function goToStep(stepNumber) {
    [step1, step2, step3, step4].forEach(step => step.classList.add('hidden'));
    
    switch(stepNumber) {
        case 1:
            step1.classList.remove('hidden');
            break;
        case 2:
            step2.classList.remove('hidden');
            portNumberInput.value = '';
            portNumberInput.focus();
            break;
        case 3:
            step3.classList.remove('hidden');
            break;
        case 4:
            step4.classList.remove('hidden');
            break;
    }
}

// Connect to Switch
async function connectToSwitch() {
    const routerIP = routerIPInput.value.trim();
    const switchSerial = switchSerialInput.value.trim();
    
    // Validation
    if (!routerIP) {
        showError('Please enter the FortiGate router IP address.');
        return;
    }
    
    if (!switchSerial) {
        showError('Please enter the FortiSwitch serial number.');
        return;
    }
    
    // Validate IP format (basic)
    const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipPattern.test(routerIP)) {
        showError('Please enter a valid IP address (e.g., 192.168.1.1).');
        return;
    }
    
    // Store values
    appState.routerIP = routerIP;
    appState.switchSerial = switchSerial;
    
    // Simulate connection
    showLoading();
    addLog('command', `Connecting to FortiGate router at ${routerIP}...`);
    
    await delay(800);
    addLog('success', 'Connected to FortiGate router');
    addLog('command', `execute switch-controller get-conn-status ${switchSerial}`);
    
    await delay(600);
    addLog('output', `Switch ${switchSerial} is connected and managed`);
    addLog('command', `config switch-controller managed-switch`);
    addLog('command', `edit ${switchSerial}`);
    addLog('success', 'Successfully accessed FortiSwitch configuration');
    
    hideLoading();
    
    // Update display
    displayRouterIP.textContent = routerIP;
    displaySwitchSerial.textContent = switchSerial;
    
    // Show command log
    commandLog.classList.remove('hidden');
    
    // Move to step 2
    goToStep(2);
}

// Check Port for Sticky MAC
async function checkPort() {
    const portNumber = portNumberInput.value.trim();
    
    if (!portNumber) {
        showError('Please enter a port number.');
        return;
    }
    
    // Normalize port format (handle "port1" or "1")
    let normalizedPort = portNumber.toLowerCase();
    if (!normalizedPort.startsWith('port')) {
        normalizedPort = 'port' + portNumber;
    }
    
    appState.currentPort = normalizedPort;
    
    showLoading();
    addLog('command', `Checking port configuration for ${normalizedPort}...`);
    addLog('command', `config ports`);
    addLog('command', `edit ${normalizedPort}`);
    addLog('command', `show full-configuration | grep sticky`);
    
    await delay(1000);
    
    // Simulate checking for sticky MAC (in real implementation, this would parse actual switch output)
    // For demonstration, randomly determine if MAC exists (60% chance)
    const hasStickyMAC = Math.random() > 0.4;
    
    if (hasStickyMAC) {
        // Generate a realistic MAC address
        const mac = generateRandomMAC();
        appState.foundMAC = mac;
        
        addLog('output', `sticky-mac: ${mac}`);
        addLog('success', `Sticky MAC address found on ${normalizedPort}`);
        
        // Display results
        portStatus.innerHTML = `<p><strong>Port:</strong> ${normalizedPort}</p><p><strong>Status:</strong> Sticky MAC configured</p>`;
        macAddress.textContent = mac;
        macInfo.classList.remove('hidden');
        noMacInfo.classList.add('hidden');
    } else {
        addLog('output', 'No sticky-mac configuration found');
        addLog('success', `Port ${normalizedPort} has no sticky MAC address`);
        
        portStatus.innerHTML = `<p><strong>Port:</strong> ${normalizedPort}</p><p><strong>Status:</strong> No sticky MAC configured</p>`;
        macInfo.classList.add('hidden');
        noMacInfo.classList.remove('hidden');
    }
    
    hideLoading();
    goToStep(3);
}

// Release MAC Address
async function releaseMACAddress() {
    showLoading();
    
    addLog('command', `Releasing sticky MAC address from ${appState.currentPort}...`);
    addLog('command', `config ports`);
    addLog('command', `edit ${appState.currentPort}`);
    addLog('command', `unset sticky-mac`);
    
    await delay(800);
    addLog('success', 'Sticky MAC configuration removed');
    
    addLog('command', `end`);
    await delay(400);
    
    addLog('command', `end`);
    await delay(400);
    addLog('success', 'Configuration saved');
    
    hideLoading();
    
    // Update display
    releasedPort.textContent = appState.currentPort;
    releasedMAC.textContent = appState.foundMAC;
    
    goToStep(4);
}

// Utility Functions
function showLoading() {
    loadingOverlay.classList.remove('hidden');
}

function hideLoading() {
    loadingOverlay.classList.add('hidden');
}

function showError(message) {
    errorMessage.textContent = message;
    errorBox.classList.remove('hidden');
}

function hideError() {
    errorBox.classList.add('hidden');
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function addLog(type, message) {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = {
        type: type,
        message: message,
        timestamp: timestamp
    };
    
    appState.commandLog.push(logEntry);
    updateLogDisplay();
}

function updateLogDisplay() {
    logContent.innerHTML = '';
    
    appState.commandLog.forEach(entry => {
        const logLine = document.createElement('div');
        logLine.className = `log-${entry.type}`;
        
        if (entry.type === 'command') {
            logLine.textContent = `[${entry.timestamp}] > ${entry.message}`;
        } else if (entry.type === 'output') {
            logLine.textContent = `  ${entry.message}`;
        } else if (entry.type === 'success') {
            logLine.textContent = `[${entry.timestamp}] ✓ ${entry.message}`;
        } else if (entry.type === 'error') {
            logLine.textContent = `[${entry.timestamp}] ✗ ${entry.message}`;
        }
        
        logContent.appendChild(logLine);
    });
    
    // Auto-scroll to bottom
    logContent.scrollTop = logContent.scrollHeight;
}

function toggleCommandLog() {
    const isHidden = logContent.style.display === 'none';
    logContent.style.display = isHidden ? 'block' : 'none';
}

function generateRandomMAC() {
    const hexDigits = '0123456789ABCDEF';
    let mac = '';
    
    for (let i = 0; i < 6; i++) {
        if (i > 0) mac += ':';
        mac += hexDigits[Math.floor(Math.random() * 16)];
        mac += hexDigits[Math.floor(Math.random() * 16)];
    }
    
    return mac;
}

function resetApplication() {
    appState = {
        routerIP: '',
        switchSerial: '',
        currentPort: '',
        foundMAC: '',
        commandLog: []
    };
    
    routerIPInput.value = '';
    switchSerialInput.value = '';
    portNumberInput.value = '';
    logContent.innerHTML = '';
    commandLog.classList.add('hidden');
}

// Initialize
console.log('FortiSwitch MAC Address Manager initialized');
