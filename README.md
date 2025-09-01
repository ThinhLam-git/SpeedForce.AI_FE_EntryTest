## Instructions:
1. Install dependencies: npm install express
2. Run the server: node index.js
3. Test API:
   - All questions: GET http://localhost:3000/results
   - (Optional) Single question: GET http://localhost:3000/results?question=Tell%20me%20about%20yourself

## Extra:
- Logs failed models before fallback
- Supports ?question=... filter
- Handles error if all models fail

## If I had 30 more minutes, I would:
- Add unit tests for fallback logic (currently, server just shows the logs in the terminal)
- Add better structured logging 
- Add rate-limiting for stability
