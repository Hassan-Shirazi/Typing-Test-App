 // DOM Elements
        const promptText = document.getElementById('prompt-text');
        const userInput = document.getElementById('user-input');
        const resultsScreen = document.getElementById('results-screen');
        const restartBtn = document.getElementById('restart-btn');
        const themeToggle = document.getElementById('theme-toggle');
        const progressBar = document.getElementById('progress-bar');
        
        // Stats elements
        const wpmValue = document.getElementById('wpm-value');
        const accuracyValue = document.getElementById('accuracy-value');
        const timerValue = document.getElementById('timer-value');
        const bestWpm = document.getElementById('best-wpm');
        
        // Results elements
        const finalWpm = document.getElementById('final-wpm');
        const finalAccuracy = document.getElementById('final-accuracy');
        const finalTime = document.getElementById('final-time');
        const finalChars = document.getElementById('final-chars');
        
        // Duration buttons
        const durationButtons = document.querySelectorAll('.duration-btn');
        
        // Application state
        let state = {
            testDuration: 60,
            timeLeft: 60,
            timer: null,
            isTestActive: false,
            startTime: null,
            correctChars: 0,
            totalChars: 0,
            currentPrompt: '',
            wordsTyped: 0,
            bestScore: localStorage.getItem('bestWpm') || 0
        };

        // Professional passages for typing assessment
        const passages = [
            "The pursuit of excellence in professional environments requires consistent dedication and meticulous attention to detail. Organizations that foster continuous improvement typically achieve superior results.",
            "Effective communication remains the cornerstone of successful business operations. Clear articulation of objectives and expectations ensures alignment across all organizational levels and departments.",
            "Technological innovation continues to transform global industries, creating unprecedented opportunities for growth while simultaneously presenting complex challenges that demand strategic solutions.",
            "Leadership development programs significantly enhance organizational capacity by cultivating essential competencies such as strategic thinking, emotional intelligence, and change management capabilities.",
            "Sustainable business practices not only benefit environmental conservation efforts but also generate substantial economic advantages through improved efficiency and enhanced brand reputation.",
            "Data-driven decision making has become increasingly crucial in contemporary business landscapes, enabling organizations to optimize performance and maintain competitive market positioning.",
            "Professional development initiatives contribute substantially to employee engagement and retention, while simultaneously strengthening organizational knowledge capital and operational expertise.",
            "Global economic integration necessitates sophisticated understanding of international markets, cross-cultural communication protocols, and adaptive business strategy formulation.",
            "Quality assurance processes ensure consistent delivery of products and services that meet or exceed customer expectations, thereby building lasting client relationships and brand loyalty.",
            "Strategic planning enables organizations to anticipate market trends, allocate resources effectively, and navigate complex business environments with confidence and precision."
        ];

        // Initialize the application
        function init() {
            // Load best score from localStorage
            updateBestScore();
            
            // Set up event listeners
            userInput.addEventListener('input', handleInput);
            restartBtn.addEventListener('click', resetTest);
            themeToggle.addEventListener('click', toggleTheme);
            
            // Set up duration buttons
            durationButtons.forEach(button => {
                button.addEventListener('click', () => {
                    // Remove active class from all buttons
                    durationButtons.forEach(btn => btn.classList.remove('active'));
                    // Add active class to clicked button
                    button.classList.add('active');
                    // Update test duration
                    state.testDuration = parseInt(button.dataset.duration);
                    state.timeLeft = state.testDuration;
                    timerValue.textContent = state.timeLeft;
                    resetTest();
                });
            });
            
            // Initialize with a random passage
            loadNewPassage();
        }

        // Load a new random passage
        function loadNewPassage() {
            const randomIndex = Math.floor(Math.random() * passages.length);
            state.currentPrompt = passages[randomIndex];
            renderPrompt();
        }

        // Render the prompt text with highlighting
        function renderPrompt() {
            const userText = userInput.value;
            let promptHTML = '';
            
            for (let i = 0; i < state.currentPrompt.length; i++) {
                if (i < userText.length) {
                    if (userText[i] === state.currentPrompt[i]) {
                        promptHTML += `<span class="correct">${state.currentPrompt[i]}</span>`;
                    } else {
                        promptHTML += `<span class="incorrect">${state.currentPrompt[i]}</span>`;
                    }
                } else if (i === userText.length) {
                    promptHTML += `<span class="current-word">${state.currentPrompt[i]}</span>`;
                } else {
                    promptHTML += state.currentPrompt[i];
                }
            }
            
            promptText.innerHTML = promptHTML;
        }

        // Handle user input
        function handleInput(e) {
            const text = e.target.value;
            
            // Start the test on first input
            if (!state.isTestActive && text.length > 0) {
                startTest();
            }
            
            // Update character counts
            updateCharacterStats(text);
            
            // Update prompt highlighting
            renderPrompt();
            
            // Calculate and update WPM
            updateWPM();
            
            // Check if user has typed the entire passage
            if (text.length >= state.currentPrompt.length) {
                loadNewPassage();
                userInput.value = '';
            }
        }

        // Start the typing test
        function startTest() {
            state.isTestActive = true;
            state.startTime = new Date();
            
            // Start the countdown timer
            state.timer = setInterval(() => {
                state.timeLeft--;
                timerValue.textContent = state.timeLeft;
                
                // Update progress bar
                const progressPercentage = ((state.testDuration - state.timeLeft) / state.testDuration) * 100;
                progressBar.style.width = `${progressPercentage}%`;
                
                // End test when time runs out
                if (state.timeLeft <= 0) {
                    endTest();
                }
            }, 1000);
        }

        // Update character statistics
        function updateCharacterStats(text) {
            state.totalChars = text.length;
            state.correctChars = 0;
            
            for (let i = 0; i < text.length; i++) {
                if (text[i] === state.currentPrompt[i]) {
                    state.correctChars++;
                }
            }
            
            // Update accuracy
            const accuracy = state.totalChars > 0 ? Math.round((state.correctChars / state.totalChars) * 100) : 100;
            accuracyValue.textContent = `${accuracy}%`;
        }

        // Update WPM calculation
        function updateWPM() {
            if (!state.startTime) return;
            
            const currentTime = new Date();
            const timeElapsed = (currentTime - state.startTime) / 1000 / 60; // Convert to minutes
            
            // Calculate WPM (assuming 5 characters per word)
            const wpm = Math.round((state.correctChars / 5) / timeElapsed);
            wpmValue.textContent = isFinite(wpm) ? wpm : 0;
        }

        // End the typing test
        function endTest() {
            clearInterval(state.timer);
            state.isTestActive = false;
            userInput.disabled = true;
            
            // Calculate final stats
            const finalWpmValue = parseInt(wpmValue.textContent);
            const finalAccuracyValue = accuracyValue.textContent;
            
            // Update best score if needed
            if (finalWpmValue > state.bestScore) {
                state.bestScore = finalWpmValue;
                localStorage.setItem('bestWpm', state.bestScore);
                updateBestScore();
            }
            
            // Display final results
            finalWpm.textContent = finalWpmValue;
            finalAccuracy.textContent = finalAccuracyValue;
            finalTime.textContent = `${state.testDuration}s`;
            finalChars.textContent = state.totalChars;
            
            // Show results screen
            resultsScreen.style.display = 'block';
        }

        // Reset the test
        function resetTest() {
            clearInterval(state.timer);
            
            // Reset state
            state.timeLeft = state.testDuration;
            state.isTestActive = false;
            state.startTime = null;
            state.correctChars = 0;
            state.totalChars = 0;
            state.wordsTyped = 0;
            
            // Reset UI
            userInput.value = '';
            userInput.disabled = false;
            timerValue.textContent = state.timeLeft;
            wpmValue.textContent = '0';
            accuracyValue.textContent = '100%';
            progressBar.style.width = '0%';
            
            // Hide results screen
            resultsScreen.style.display = 'none';
            
            // Load a new passage
            loadNewPassage();
            
            // Focus on input
            userInput.focus();
        }

        // Update best score display
        function updateBestScore() {
            bestWpm.textContent = state.bestScore;
        }

        // Toggle between light and dark mode
        function toggleTheme() {
            document.body.classList.toggle('dark-mode');
            themeToggle.innerHTML = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
            themeToggle.setAttribute('aria-label', 
                document.body.classList.contains('dark-mode') ? 'Switch to light mode' : 'Switch to dark mode');
        }

        // Initialize the app when DOM is loaded
        document.addEventListener('DOMContentLoaded', init);