document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const modeSelect = document.getElementById('mode-select');
    const lowInput = document.getElementById('low-input');
    const highInput = document.getElementById('high-input');
    const calculateBtn = document.getElementById('calculate-btn');
    
    const outputSection = document.getElementById('output-section');
    const aValueDisplay = document.getElementById('a-value');
    const bValueDisplay = document.getElementById('b-value');
    
    const copyABtn = document.getElementById('copy-a');
    const copyBBtn = document.getElementById('copy-b');
    const copyBothBtn = document.getElementById('copy-both-btn');
    
    const convertModeBtn = document.getElementById('convert-mode-btn');
    const targetModeNum = document.getElementById('target-mode-num');
    
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    // State
    let currentA = null;
    let currentB = null;

    // Functions
    const calculateValues = () => {
        const mode = parseInt(modeSelect.value);
        const low = parseFloat(lowInput.value);
        const high = parseFloat(highInput.value);

        // Validation
        if (isNaN(low) || isNaN(high)) {
            showToast('Please enter both Low and High values', true);
            return;
        }

        if (low >= high) {
            showToast('High value must be strictly greater than Low value', true);
            return;
        }

        // Calculation
        if (mode === 1) {
            // Mode 1: Ax+B (±)
            currentA = (high - low) / 2;
            currentB = (high + low) / 2;
        } else {
            // Mode 2: Ax+B (Positive)
            currentA = high - low;
            currentB = low;
        }

        // Update UI
        updateOutputUI(mode, currentA, currentB);
        outputSection.classList.add('visible');
    };

    const convertMode = () => {
        if (currentA === null || currentB === null) return;

        const currentMode = parseInt(modeSelect.value);
        let newA, newB, newMode;

        if (currentMode === 1) {
            // Convert Mode 1 -> Mode 2
            newA = currentA * 2;
            newB = currentB - currentA;
            newMode = 2;
        } else {
            // Convert Mode 2 -> Mode 1
            newA = currentA / 2;
            newB = currentB + (currentA / 2);
            newMode = 1;
        }

        // Update state
        currentA = newA;
        currentB = newB;
        modeSelect.value = newMode;

        // Update UI
        updateOutputUI(newMode, currentA, currentB);
        showToast(`Converted to Mode ${newMode}`);
    };

    const updateOutputUI = (mode, a, b) => {
        // Format to handle potential floating point precision issues (e.g. 0.1 + 0.2)
        // Format to maximum 6 decimal places, removing trailing zeros
        const formatNumber = (num) => parseFloat(num.toFixed(6));

        aValueDisplay.textContent = formatNumber(a);
        bValueDisplay.textContent = formatNumber(b);

        if (mode === 1) {
            targetModeNum.textContent = '2';
        } else {
            targetModeNum.textContent = '1';
        }
    };

    const copyToClipboard = (text, label) => {
        navigator.clipboard.writeText(text).then(() => {
            showToast(`Copied ${label} to clipboard!`);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            showToast('Failed to copy', true);
        });
    };

    let toastTimeout;
    const showToast = (message, isError = false) => {
        toastMessage.textContent = message;
        if (isError) {
            toast.style.background = 'rgba(239, 68, 68, 0.2)';
            toast.style.color = '#ef4444';
            toast.style.borderColor = 'rgba(239, 68, 68, 0.3)';
            toast.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(239, 68, 68, 0.2)';
        } else {
            toast.style.background = 'rgba(16, 185, 129, 0.2)';
            toast.style.color = '#10B981';
            toast.style.borderColor = 'rgba(16, 185, 129, 0.3)';
            toast.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(16, 185, 129, 0.2)';
        }
        toast.classList.add('show');
        
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    };

    // Event Listeners
    calculateBtn.addEventListener('click', calculateValues);
    
    // Allow enter key to trigger calculation
    [lowInput, highInput].forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') calculateValues();
        });
    });

    modeSelect.addEventListener('change', () => {
        // Clear outputs when changing mode manually to avoid confusion
        // Or we could recalculate automatically:
        if (lowInput.value && highInput.value) {
            calculateValues();
        } else {
            outputSection.classList.remove('visible');
        }
    });

    convertModeBtn.addEventListener('click', convertMode);

    copyABtn.addEventListener('click', () => {
        if (currentA !== null) copyToClipboard(currentA.toString(), 'A');
    });

    copyBBtn.addEventListener('click', () => {
        if (currentB !== null) copyToClipboard(currentB.toString(), 'B');
    });

    copyBothBtn.addEventListener('click', () => {
        if (currentA !== null && currentB !== null) {
            copyToClipboard(`A = ${currentA}\nB = ${currentB}`, 'A and B');
        }
    });
});
