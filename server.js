const express = require('express');
const puppeteer = require('puppeteer');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Store active automation sessions
const sessions = {};

// Platform URLs
const PLATFORMS = {
    maths: 'https://maths.sparx-learning.com',
    science: 'https://science.sparx-learning.com',
    reader: 'https://reader.sparx-learning.com'
};

// Human-like delay helper
function humanDelay(min, max) {
    const delay = Math.random() * (max - min) + min;
    return new Promise(resolve => setTimeout(resolve, delay));
}

// Human-like typing helper
async function humanType(page, selector, text) {
    await page.focus(selector);
    await page.click(selector);
    for (const char of text) {
        await page.keyboard.type(char);
        await humanDelay(50, 150);
    }
}

// Login to Sparx
async function loginToSparx(platform, school, username, password) {
    const browser = await puppeteer.launch({
        headless: false,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    
    // Set user agent to avoid detection
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    try {
        console.log(`Navigating to ${PLATFORMS[platform]}...`);
        await page.goto(PLATFORMS[platform], { waitUntil: 'networkidle2' });
        await humanDelay(2000, 4000);
        
        // Try to find and select school
        try {
            const schoolInput = await page.$('input[type="text"], input[name*="school"]');
            if (schoolInput) {
                console.log('Entering school name...');
                await humanType(page, 'input[type="text"], input[name*="school"]', school);
                await humanDelay(1000, 2000);
                
                // Click continue
                const continueButton = await page.$('button[type="submit"], button:contains("Continue")');
                if (continueButton) {
                    await continueButton.click();
                    await humanDelay(2000, 3000);
                }
            }
        } catch (e) {
            console.log('School selection not found or not required');
        }
        
        // Enter username
        console.log('Entering username...');
        await humanType(page, 'input[type="text"], input[name*="username"], input[name*="user"]', username);
        await humanDelay(1000, 2000);
        
        // Enter password
        console.log('Entering password...');
        await humanType(page, 'input[type="password"]', password);
        await humanDelay(1000, 2000);
        
        // Click login
        console.log('Clicking login...');
        const loginButton = await page.$('button[type="submit"], button:contains("Log in")');
        if (loginButton) {
            await loginButton.click();
        } else {
            await page.keyboard.press('Enter');
        }
        
        await humanDelay(3000, 5000);
        
        // Check if login was successful
        const currentUrl = page.url();
        if (currentUrl.includes('login') || currentUrl.includes('error')) {
            throw new Error('Login failed - check credentials');
        }
        
        console.log('Login successful!');
        return { browser, page, success: true };
        
    } catch (error) {
        console.error('Login error:', error);
        await browser.close();
        return { browser: null, page: null, success: false, error: error.message };
    }
}

// Automate homework
async function automateHomework(page, platform, taskType, sessionId) {
    try {
        console.log(`Starting automation for ${platform} - ${taskType}`);
        
        // Navigate to homework section
        console.log('Looking for homework section...');
        await humanDelay(2000, 3000);
        
        // Try to find homework link
        const homeworkLink = await page.$('a[href*="homework"], a:contains("Homework")');
        if (homeworkLink) {
            await homeworkLink.click();
            await humanDelay(2000, 3000);
        }
        
        // Simulate working through questions
        let questionCount = 0;
        const maxQuestions = 10; // Safety limit
        
        while (questionCount < maxQuestions && sessions[sessionId]?.active) {
            try {
                console.log(`Processing question ${questionCount + 1}...`);
                
                // Human reading/thinking time
                await humanDelay(5000, 15000);
                
                // Look for question elements
                const questionElement = await page.$('.question, [class*="question"], [data-question]');
                
                if (questionElement) {
                    // Extract question text
                    const questionText = await page.evaluate(el => el.textContent, questionElement);
                    console.log('Question:', questionText.substring(0, 100) + '...');
                    
                    // Look for answer input
                    const answerInput = await page.$('input[type="text"], input[type="number"], textarea');
                    
                    if (answerInput) {
                        // For demo, we'll just type a placeholder answer
                        // In production, you'd use AI/math solver here
                        await answerInput.click();
                        await humanDelay(500, 1000);
                        
                        // This is where you'd integrate AI to solve the question
                        // For now, we'll just type something
                        await page.keyboard.type('42'); // Placeholder answer
                        await humanDelay(1000, 2000);
                        
                        // Look for submit button
                        const submitButton = await page.$('button[type="submit"], button:contains("Submit"), button:contains("Check")');
                        if (submitButton) {
                            await submitButton.click();
                            await humanDelay(2000, 4000);
                        }
                    }
                }
                
                questionCount++;
                
                // Update progress
                if (sessions[sessionId]) {
                    sessions[sessionId].progress = (questionCount / maxQuestions) * 100;
                    sessions[sessionId].currentQuestion = questionCount;
                }
                
            } catch (e) {
                console.log('Error processing question:', e.message);
                break;
            }
        }
        
        console.log(`Completed ${questionCount} questions`);
        return { success: true, questionsCompleted: questionCount };
        
    } catch (error) {
        console.error('Automation error:', error);
        return { success: false, error: error.message };
    }
}

// API Routes

app.post('/api/login', async (req, res) => {
    const { platform, school, username, password } = req.body;
    
    if (!platform || !username || !password) {
        return res.status(400).json({ success: false, error: 'Missing required fields' });
    }
    
    const sessionId = Date.now().toString();
    const result = await loginToSparx(platform, school, username, password);
    
    if (result.success) {
        sessions[sessionId] = {
            browser: result.browser,
            page: result.page,
            platform,
            active: true,
            progress: 0,
            currentQuestion: 0
        };
        return res.json({ success: true, sessionId });
    } else {
        return res.status(401).json({ success: false, error: result.error });
    }
});

app.post('/api/start-automation', async (req, res) => {
    const { sessionId, taskType } = req.body;
    
    if (!sessions[sessionId]) {
        return res.status(404).json({ success: false, error: 'Session not found' });
    }
    
    const session = sessions[sessionId];
    
    // Start automation in background
    automateHomework(session.page, session.platform, taskType, sessionId)
        .then(result => {
            session.active = false;
            session.completed = true;
            session.result = result;
        })
        .catch(error => {
            session.active = false;
            session.error = error.message;
        });
    
    res.json({ success: true, message: 'Automation started' });
});

app.get('/api/progress/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const session = sessions[sessionId];
    
    if (!session) {
        return res.status(404).json({ success: false, error: 'Session not found' });
    }
    
    res.json({
        success: true,
        progress: session.progress || 0,
        currentQuestion: session.currentQuestion || 0,
        active: session.active,
        completed: session.completed,
        error: session.error
    });
});

app.post('/api/stop/:sessionId', async (req, res) => {
    const { sessionId } = req.params;
    const session = sessions[sessionId];
    
    if (!session) {
        return res.status(404).json({ success: false, error: 'Session not found' });
    }
    
    session.active = false;
    
    if (session.browser) {
        await session.browser.close();
    }
    
    delete sessions[sessionId];
    
    res.json({ success: true, message: 'Automation stopped' });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('Open sparx_automation.html in your browser');
});
