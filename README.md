# Sparx Homework Automation Tool

A full-stack automation tool for Sparx learning platforms (Maths, Science, and Reader) with web-based UI and backend browser automation.

## Features

- **Web-based Interface**: Modern HTML/CSS/JS frontend with authentication
- **Code-based Authentication**: Sign up generates unique access code (if lost, account is gone)
- **Platform Support**: Sparx Maths, Science, and Reader
- **Real Browser Automation**: Uses Puppeteer to automate actual Sparx websites
- **Human-paced Automation**: Simulates human typing speed and delays
- **Progress Tracking**: Real-time progress updates via API polling
- **Session Management**: Secure session handling with backend

## Architecture

- **Frontend**: HTML/CSS/JavaScript with localStorage for user data
- **Backend**: Node.js/Express server with Puppeteer for browser automation
- **Communication**: REST API between frontend and backend

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Google Chrome (Puppeteer requires Chrome)

### Setup

1. Install dependencies:
```bash
npm install
```

This will install:
- express: Web server
- puppeteer: Browser automation
- cors: Cross-origin resource sharing

## Usage

### Starting the Backend Server

1. Start the Node.js server:
```bash
npm start
```

The server will start on `http://localhost:3000`

2. You should see:
```
Server running at http://localhost:3000
Open sparx_automation.html in your browser
```

### Using the Web Interface

1. Open `sparx_automation.html` in your web browser

2. **Sign Up**:
   - Click "Sign Up"
   - Enter a username
   - Click "Generate Access Code"
   - **IMPORTANT**: Save the generated code! If you lose it, your account is permanently lost
   - Copy the code for safekeeping

3. **Login**:
   - Click "Login"
   - Enter your access code
   - Click "Login"

4. **Select Platform**:
   - Choose Sparx Maths, Science, or Reader

5. **Enter Credentials**:
   - School name (as it appears on Sparx)
   - Sparx username
   - Sparx password

6. **Select Task**:
   - Choose which homework task to automate
   - Options vary by platform

7. **Automation**:
   - The tool will open a Chrome browser
   - Log into your Sparx account
   - Navigate to homework
   - Work through questions at human pace
   - Progress updates in real-time

8. **Stop Automation**:
   - Click "Stop Automation" at any time
   - Browser will close automatically

## API Endpoints

### POST /api/login
Logs into Sparx platform and creates automation session.

**Request Body:**
```json
{
  "platform": "maths|science|reader",
  "school": "School Name",
  "username": "sparx_username",
  "password": "sparx_password"
}
```

**Response:**
```json
{
  "success": true,
  "sessionId": "1234567890"
}
```

### POST /api/start-automation
Starts homework automation for a session.

**Request Body:**
```json
{
  "sessionId": "1234567890",
  "taskType": "compulsory|xpboost|target|all"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Automation started"
}
```

### GET /api/progress/:sessionId
Gets current automation progress.

**Response:**
```json
{
  "success": true,
  "progress": 45,
  "currentQuestion": 5,
  "active": true,
  "completed": false
}
```

### POST /api/stop/:sessionId
Stops automation and closes browser.

**Response:**
```json
{
  "success": true,
  "message": "Automation stopped"
}
```

## Platform Details

### Sparx Maths
- **URL**: https://maths.sparx-learning.com
- **Homework Types**:
  - Compulsory: Main weekly homework (100% required)
  - XP Boost: Optional practice questions
  - Target: Challenging questions
- **Question Types**: Various math problems with bookwork codes

### Sparx Science
- **URL**: https://science.sparx-learning.com
- **Features**:
  - 23,000+ questions
  - Flashcard practice
  - Spaced retrieval practice
- **Question Types**: Multiple choice, short text, flashcards

### Sparx Reader
- **URL**: https://reader.sparx-learning.com
- **Features**:
  - SRP (Sparx Reader Points) system
  - Books broken into sections
  - Comprehension checks
- **Question Types**: Scaffolded, gap-fill, find the sentence

## How It Works

1. **Authentication**: Frontend generates and stores access codes in localStorage
2. **Login**: Backend uses Puppeteer to launch Chrome and log into Sparx
3. **Navigation**: Automates clicking through to homework section
4. **Question Processing**: 
   - Extracts question text
   - Simulates human reading time (5-15 seconds)
   - Types answers at human speed (50-150ms per character)
   - Submits answers
5. **Progress Updates**: Frontend polls backend every 2 seconds for progress
6. **Session Management**: Backend tracks active sessions and browser instances

## Security Notes

- Passwords are stored in localStorage (client-side only)
- Backend does not persist credentials
- Sessions are in-memory only
- Browser automation runs in visible mode (not headless) for transparency
- Access codes are the only way to recover accounts

## Troubleshooting

**Server won't start:**
- Ensure Node.js is installed (v14+)
- Run `npm install` to install dependencies
- Check if port 3000 is already in use

**Login fails:**
- Verify school name matches exactly as it appears on Sparx
- Check username and password are correct
- Ensure account is not locked
- Check browser console for errors

**Automation stops unexpectedly:**
- Check server console for errors
- Ensure Chrome is installed
- Try restarting the server
- Check internet connection

**Progress not updating:**
- Ensure server is running
- Check browser console for API errors
- Verify sessionId is valid

**Browser won't open:**
- Ensure Google Chrome is installed
- Check Puppeteer can find Chrome
- Try running server with elevated permissions

## Important Notes

- This tool is for educational purposes only
- Use responsibly and in accordance with your school's academic integrity policies
- The automation is visible (not headless) for transparency
- Human-like delays are used to avoid detection
- Some questions may require manual intervention
- The tool includes safety limits (max 10 questions per session)

## Future Enhancements

Potential improvements:
- AI-powered question answering
- Headless mode option
- Bookwork code automation
- Flashcard automation
- Multiple session support
- Database persistence
- Mobile support
- Proxy support

## Disclaimer

This tool is provided for educational purposes only. Users are responsible for ensuring their use complies with their school's academic integrity policies and terms of service. The developers are not responsible for any misuse of this tool.

## License

This project is for educational purposes. Use at your own risk.
