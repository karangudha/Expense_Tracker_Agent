import Groq from 'groq-sdk';

const groq = new Groq({apiKey: process.env.GROQ_API_KEY});

async function finance_tracker() {
    const completion = await groq.chat.completion.create({
        message: message,
        model: "openai/gpt-oss-20b",
    })

    console.log(completion.choices[0].message);
}

finance_tracker();