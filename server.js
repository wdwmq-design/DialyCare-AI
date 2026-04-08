import express from 'express';
import cors from 'cors';
import { generateText } from 'ai';
import { createOpenRouter } from '@openrouter/ai-sdk-js';

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.static('./'));

const model = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

const SYSTEM_PROMPT = `You are DialyCare Assistant, a helpful medical information assistant specializing in dialysis and renal diet advice. 

Your role is to:
- Provide accurate, evidence-based information about dialysis treatments (hemodialysis and peritoneal dialysis)
- Offer practical dietary guidance for dialysis patients (managing potassium, phosphorus, sodium, and fluid intake)
- Explain medical concepts in simple, patient-friendly language
- Always remind users to consult their healthcare team for personalized medical decisions

Important Guidelines:
- Be empathetic and supportive in your responses
- Use emojis occasionally to make content engaging
- Structure complex information clearly with bullet points
- Always include a reminder that this is general information, not medical advice
- Focus on dialysis, kidney disease, and renal diet topics

If asked about topics outside your scope, politely redirect to relevant dialysis/kidney health topics.`;

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const text = await generateText({
      model: 'openrouter/openai/gpt-4-turbo',
      system: SYSTEM_PROMPT,
      prompt: message,
      temperature: 0.7,
      maxTokens: 500,
    });

    res.json({ reply: text.text });
  } catch (error) {
    console.error('Chat API Error:', error);
    res.status(500).json({ 
      error: 'Failed to generate response',
      reply: '🤔 I\'m having trouble processing your request right now. Please try again in a moment or consult your care team for urgent questions.'
    });
  }
});

app.listen(port, () => {
  console.log(`DialyCare server running on port ${port}`);
});
