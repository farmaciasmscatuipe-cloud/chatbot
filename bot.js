// leitor de QR code
const qrcode = require('qrcode-terminal');
const { Client, Buttons, List, MessageMedia } = require('whatsapp-web.js');
const client = new Client();

// serviço de leitura do QR code
client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
});

// confirmação de conexão
client.on('ready', () => {
    console.log('Tudo certo! ✅ WhatsApp conectado.');
});

// inicializa o cliente
client.initialize();

// função delay
const delay = ms => new Promise(res => setTimeout(res, ms));

// memória para armazenar estado dos usuários
const usuarios = {}; 
// estrutura: { numero: { nome: '...', ativo: true } }

client.on('message', async msg => {
    const chat = await msg.getChat();
    const numero = msg.from;

    // detecta mensagens iniciais
    if (msg.body.match(/(menu|Menu|dia|tarde|noite|oi|Oi|Olá|olá|ola|Ola)/i) && msg.from.endsWith('@c.us')) {
        if (!usuarios[numero]) {
            usuarios[numero] = { nome: '', ativo: true };
            await delay(1500);
            await chat.sendStateTyping();
            await delay(1500);
            await client.sendMessage(numero, 'Olá! Sou o assistente virtual da *Farmácia Municipal de Catuípe-RS* 🏥\n\nPor favor, digite o seu *nome completo* para começarmos o atendimento.');
            return;
        }
    }

    // captura nome do paciente
    if (usuarios[numero] && usuarios[numero].ativo && usuarios[numero].nome === '') {
        const nome = msg.body.trim();
        if (nome.length > 1 && nome.length < 50) {
            usuarios[numero].nome = nome;
            await delay(1500);
            await chat.sendStateTyping();
            await delay(1500);
            await client.sendMessage(numero, `Obrigado, *${nome.split(" ")[0]}*! 👋`);
            await delay(1500);
            await enviarMenu(numero, nome);
        } else {
            await client.sendMessage(numero, 'Por favor, digite um nome válido.');
        }
        return;
    }

    // se já encerrou o fluxo, não responder mais
    if (!usuarios[numero] || usuarios[numero].ativo === false) {
        return;
    }

    // respostas das opções 1 a 5
    if (msg.body === '1') {
        await responderComDelay(msg, 'Nossos atendentes em breve irão te responder. 💬');
        usuarios[numero].ativo = false;
    } 
    else if (msg.body === '2') {
        await responderComDelay(msg, '🩺 *Medicação Especial do Estado RS*: você pode consultar se sua medicação já está disponível.');
        usuarios[numero].ativo = false;
    } 
    else if (msg.body === '3') {
        await responderComDelay(msg, '💊 Nesta opção você pode tirar todas as suas dúvidas com o Farmacêutico.');
        usuarios[numero].ativo = false;
    } 
    else if (msg.body === '4') {
        await responderComDelay(msg, '📅 Nesta opção você poderá marcar horários com o Farmacêutico, sempre nas *terças-feiras e quintas-feiras*.');
        usuarios[numero].ativo = false;
    } 
    else if (msg.body === '5') {
        await responderComDelay(msg, 'ℹ️ Se você tiver outras dúvidas ou precisar de mais informações, um atendente irá ajudá-lo em breve.');
        usuarios[numero].ativo = false;
    }
});

// função de envio do menu
async function enviarMenu(numero, nome) {
    await client.sendMessage(
        numero,
        `Olá, *${nome.split(" ")[0]}*! 👋\nSou o assistente virtual da *Farmácia Municipal de Catuípe-RS*.\n\nPor favor, escolha uma das opções abaixo:\n\n` +
        `1️⃣ - Falar com os *Atendentes*\n` +
        `2️⃣ - *Medicação Especial do Estado RS*\n` +
        `3️⃣ - *Farmacêutico*\n` +
        `4️⃣ - *Agendar horário com o Farmacêutico*\n` +
        `5️⃣ - *Outras perguntas*`
    );
}

// função auxiliar de resposta com digitação simulada
async function responderComDelay(msg, texto) {
    const chat = await msg.getChat();
    await delay(2000);
    await chat.sendStateTyping();
    await delay(2000);
    await client.sendMessage(msg.from, texto);
}
