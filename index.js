const express = require('express');
const app = express();
const port = 3000;

// Simulated API calls - DO NOT MODIFY
const callModel = async (modelName, delay, successRate) => {
    await new Promise(r => setTimeout(r, delay));
    if (Math.random() > successRate) throw new Error(`${modelName}
failed`);
    return {
        model: modelName,
        confidence: 0.5 + Math.random() * 0.5,
        result: Math.random() > 0.5 ? 'Human' : 'AI'
    };
};
const modelA = () => callModel('ModelA', 1000, 0.9);
const modelB = () => callModel('ModelB', 2000, 0.7);
const modelC = () => callModel('ModelC', 3000, 0.95);

// Predefined Questions: 
const QUESTIONS = [
    "Tell me about yourself",
    "Why this company?",
    "Greatest weakness?",
    "Describe a challenge you solved",
    "Where do you see yourself in 5 years?"
]

// /result endpoint with optional ?question=...
async function detect(question, opts = { logFailures: true }) {
    const start = Date.now();
    const failures = [];

    const tryModel = async (fn, name) => {
        try {
            const res = await fn();
            return res;
        } catch (error) {
            failures.push(name);
            if (opts.logFailures) {
                console.error(`${question} - Error from ${name}: ${error.message}`);
            }
            return null;
        }
    };

    let res = await tryModel(modelA, 'ModelA');
    if (!res) {
        res = await tryModel(modelB, 'ModelB');
    }
    if (!res) {
        res = await tryModel(modelC, 'ModelC');
    }

    const timeTaken = Date.now() - start;

    if (!res) {
        // All models failed
        const err = new Error("All models failed for question: " + question);
        err.details = { question, timeTaken, failures };
        throw err;
    }

    return {
        question,
        model: res.model,
        confidence: Number(res.confidence.toFixed(2)),
        result: res.result,
        timeTaken: Date.now() - start,
    }
}

app.get('/results', async (req, res) => {
    try {
        // Determine which questions in request to process
        let qs = QUESTIONS;
        let q = req.query.question;
        if (q) {
            // If a specific question is provided, use it
            if (!QUESTIONS.includes(q)) {
                return res.status(400).json({ error: "Invalid question" });
            }
            qs = [q]; // wrap in array for processing
        }

        const promises = qs.map(qn => {
            return detect(qn).catch(err => {
                console.error(`Error processing question "${qn}": ${err.message}`);
                return {
                    question: qn,
                    error: true,
                    message: err.message || "Detection Failed",
                    timeTaken: err.details ? err.details.timeTaken : null,
                    failures: err.details ? err.details.failures : undefined
                };
            })
        })

        const result = await Promise.all(promises);
        res.json(result);
    } catch (error) {
        console.error("Server error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
})

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/results`);
})

/* 
If I have more 30 minutes, what would you improve first?
*/
