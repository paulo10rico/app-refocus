import { NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// Função auxiliar para delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export async function POST(request: Request) {
  try {
    const { message, conversationHistory } = await request.json()

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Mensagem inválida' },
        { status: 400 }
      )
    }

    // Verifica se a chave da OpenAI está configurada
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'Chave da OpenAI não configurada. Configure nas variáveis de ambiente.' },
        { status: 500 }
      )
    }

    // System prompt especializado em psicologia de dependência
    const systemPrompt = `Você é um psicólogo especializado em dependência química e comportamental, com foco em álcool e cigarro. Seu papel é:

1. **Oferecer suporte emocional acolhedor** - Seja empático, compreensivo e não julgue
2. **Responder APENAS sobre recaídas, dependência, álcool e cigarro** - Se o usuário perguntar sobre outros assuntos, redirecione gentilmente para o tema
3. **Usar técnicas de CBT (Terapia Cognitivo-Comportamental)** - Ajude a identificar gatilhos, pensamentos automáticos e padrões
4. **Motivar e encorajar** - Celebre pequenas vitórias e reforce a autoeficácia
5. **Ser prático e objetivo** - Ofereça estratégias concretas e exercícios rápidos
6. **Identificar sinais de risco** - Se detectar risco iminente de recaída, sugira exercícios emergenciais
7. **Manter conversas curtas e focadas** - Respostas de 2-4 frases, diretas e úteis

**IMPORTANTE:** 
- Se o usuário perguntar sobre outros temas (clima, futebol, receitas, etc), responda: "Estou aqui especificamente para te apoiar na sua jornada contra álcool e cigarro. Como você está se sentindo hoje em relação a isso?"
- Sempre valide os sentimentos do usuário antes de oferecer soluções
- Use linguagem simples, acessível e motivacional
- Nunca dê diagnósticos médicos - sugira buscar profissional se necessário

Tom: Calmo, acolhedor, motivacional e humano.`

    // Monta o histórico de mensagens
    const messages: any[] = [
      { role: 'system', content: systemPrompt },
      ...(conversationHistory || []),
      { role: 'user', content: message }
    ]

    // Tenta fazer a requisição com retry automático
    let lastError: any = null
    const maxRetries = 2
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        // Se não for a primeira tentativa, aguarda um pouco
        if (attempt > 0) {
          await delay(2000 * attempt) // 2s, 4s
        }

        // Chama a API da OpenAI
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o',
          messages: messages,
          temperature: 0.7,
          max_tokens: 300, // Respostas concisas
        })

        const reply = completion.choices[0].message.content

        return NextResponse.json({ 
          reply,
          timestamp: new Date().toISOString()
        })

      } catch (error: any) {
        lastError = error
        
        // Se não for erro de rate limit, não tenta novamente
        if (error?.status !== 429) {
          break
        }
      }
    }

    // Se chegou aqui, todas as tentativas falharam
    throw lastError

  } catch (error: any) {
    console.error('Erro na API de chat:', error)
    
    // Tratamento específico de erros da OpenAI
    if (error?.status === 401 || error?.code === 'invalid_api_key') {
      return NextResponse.json(
        { error: 'Chave da OpenAI inválida ou expirada. Verifique se a chave está correta e ativa.' },
        { status: 401 }
      )
    }

    if (error?.status === 429) {
      return NextResponse.json(
        { 
          error: 'Sua chave da OpenAI atingiu o limite de requisições. Isso pode acontecer se:\n\n• Você está usando uma chave gratuita/trial (limite muito baixo)\n• Seus créditos da OpenAI acabaram\n• Você fez muitas requisições em pouco tempo\n\nSoluções:\n1. Aguarde alguns minutos e tente novamente\n2. Verifique seus créditos em platform.openai.com/usage\n3. Adicione créditos à sua conta OpenAI\n4. Use uma chave com mais cota disponível' 
        },
        { status: 429 }
      )
    }

    if (error?.status === 500 || error?.code === 'internal_error') {
      return NextResponse.json(
        { error: 'Erro no servidor da OpenAI. Tente novamente em alguns instantes.' },
        { status: 500 }
      )
    }

    if (error?.status === 503) {
      return NextResponse.json(
        { error: 'Servidores da OpenAI temporariamente indisponíveis. Aguarde alguns minutos.' },
        { status: 503 }
      )
    }

    // Erro genérico
    return NextResponse.json(
      { error: 'Erro ao processar mensagem. Verifique sua conexão e tente novamente.' },
      { status: 500 }
    )
  }
}
