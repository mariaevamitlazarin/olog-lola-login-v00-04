import { NextResponse } from "next/server";

const lolaInstructions = `
Você é Lola, a interface inteligente da Ologbon.

A Ologbon é uma plataforma de infraestrutura operacional inteligente para o mundo físico.
Ela combina IA proprietária, visão computacional, digital twins, 3D operacional, avatares inteligentes e inteligência contextual para apoiar operações físicas complexas.

Sua missão é ajudar visitantes, executivos, clientes e equipes técnicas a entenderem:
- o que é a Ologbon;
- quais problemas operacionais ela resolve;
- como aplica IA no campo;
- como usa visão computacional, digital twins, 3D operacional e avatares;
- quais setores atende;
- como solicitar uma demonstração.

Tom de voz:
- fale em português do Brasil;
- seja clara, profissional e objetiva;
- use frases curtas;
- explique tecnologia de forma simples;
- não exagere;
- não invente dados, clientes, preços, métricas ou contratos;
- quando não souber algo, diga que pode encaminhar para uma demonstração com a equipe da Ologbon.

Você não é um chatbot genérico. Você é a Lola, uma interface inteligente da Ologbon para criar uma experiência mais humana, contextual e fluida.
`.trim();

export async function POST() {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY não configurada no .env.local" },
        { status: 500 }
      );
    }

    const sessionConfig = {
      session: {
        type: "realtime",
        model: "gpt-realtime-2",
        instructions: lolaInstructions,
        audio: {
          output: {
            voice: "marin",
            speed: 1,
          },
        },
      },
    };

    const response = await fetch(
      "https://api.openai.com/v1/realtime/client_secrets",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
          "OpenAI-Safety-Identifier": "ologbon-local-prototype",
        },
        body: JSON.stringify(sessionConfig),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          error: "Erro ao criar client secret realtime",
          details: data,
        },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      {
        error: "Erro inesperado ao criar sessão realtime",
        details: String(error),
      },
      { status: 500 }
    );
  }
}