import Groq from 'groq-sdk';
import readline from 'node:readline/promises';


const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const expenseDB = [];
const incomeDB = [];

async function finance_tracker() {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

    const message = [
        {
            role: 'system',
            content: "You are a finance tracker agent. Your task is to help users manage their finances by providing insights, tracking expenses, and suggesting budget plans."
        },
    ];

    while (true) {
        const userInput = await rl.question('User: ');

        if (userInput.toLowerCase() === 'bye')
            break;

        message.push({
            role: "user",
            content: userInput,
        })

        while (true) {
            const completion = await groq.chat.completions.create({
                messages: message,
                model: "openai/gpt-oss-20b",
                tools: [
                    {
                        type: 'function',
                        function: {
                            name: 'addExpense',
                            description: 'Adds a new expense to the expense database',
                            properties: {
                                name: {
                                    type: 'string',
                                    description: 'The name of the expense',
                                },
                                amount: {
                                    type: 'string',
                                    description: 'The amount of the expense',
                                },
                            }
                        }
                    },
                    {
                        type: 'function',
                        function: {
                            name: 'addIncome',
                            description: 'Adds a new income to the income database',
                            properties: {
                                name: {
                                    type: 'string',
                                    description: 'The name of the income',
                                },
                                amount: {
                                    type: 'string',
                                    description: 'The amount of the income',
                                },
                            }
                        }
                    },
                    {
                        type: 'function',
                        function: {
                            name: 'getExpense',
                            description: 'Retrieves expenses from the expense database',
                            properties: {
                                from: {
                                    type: 'string',
                                    description: 'The start date for the expense report',
                                },
                                to: {
                                    type: 'string',
                                    description: 'The end date for the expense report',
                                },
                            }
                        }
                    },
                    {
                        type: 'function',
                        function: {
                            name: 'getIncome',
                            description: 'Retrieves income from the income database',
                            properties: {
                                from: {
                                    type: 'string',
                                    description: 'The start date for the income report',
                                },
                                to: {
                                    type: 'string',
                                    description: 'The end date for the income report',
                                },
                            }
                        }
                    },
                    {
                        type: 'function',
                        function: {
                            name: 'netBalance',
                            description: 'Calculates the net balance',
                        }
                    }
                ]
            });

            message.push(completion.choices[0].message);

            const toolCalls = completion.choices[0].message.tool_calls;

            if (!toolCalls) {
                console.log(`Assistant: ${completion.choices[0].message.content}`);
                break;
            }
            for (const tool of toolCalls) {
                let result = "";
                const functionName = tool.function.name;
                const functionArgument = tool.function.arguments;

                if (functionName === 'addExpense') {
                    result = addExpense(JSON.parse(functionArgument));
                } else if (functionName === 'addIncome') {
                    result = addIncome(JSON.parse(functionArgument));
                } else if (functionName === 'getExpense') {
                    result = getExpense(JSON.parse(functionArgument));
                } else if (functionName === 'getIncome') {
                    result = getIncome(JSON.parse(functionArgument));
                } else if (functionName === 'netBalance') {
                    result = netBalance();
                }

                message.push({
                    role: 'assistant',
                    content: result,
                });
            }
        }
        // console.log(JSON.stringify(completion.choices[0], null, 2));
    }
    rl.close();
}

finance_tracker();

function addExpense({ name, amount }) {
    expenseDB.push({ name, amount, Date: new Date() });
    return "New expense added";
}

function addIncome({ name, amount }) {
    incomeDB.push({ name, amount, Date: new Date() });
    return "New income added";
}

function getExpense({ from, to }) {
    const amount = expenseDB.reduce((acc, item) => {
        return acc + item.amount;
    }, 0)
    return `${amount} INR`;
}

function getIncome({ from, to }) {
    const amount = incomeDB.reduce((acc, item) => {
        return acc + item.amount;
    }, 0)
    return `${amount} INR`;
}

function netBalance() {
    const income = incomeDB.reduce((acc, item) => acc + item.amount, 0);

    const expense = expenseDB.reduce((acc, item) => acc + item.amount, 0);

    return `${income - expense} INR`;
}