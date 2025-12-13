"use client"

import { useState } from "react"
import { Home, MessageCircle, Target, Award, BookOpen, Settings, Heart, Sparkles, Wind, Brain, Timer, TrendingUp, Calendar, Zap, Send, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Message = {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export default function ReFocusApp() {
  const [currentScreen, setCurrentScreen] = useState<"home" | "chat" | "plan" | "emergency" | "reports" | "library" | "settings">("home")
  const [daysSober, setDaysSober] = useState(7)
  const [currentMood, setCurrentMood] = useState<"great" | "good" | "neutral" | "struggling" | null>(null)
  const [emergencyExercise, setEmergencyExercise] = useState<string | null>(null)
  
  // Estados do chat
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Olá! Vi que você está no 7º dia. Como está se sentindo hoje? Notou algum gatilho específico?',
      timestamp: new Date().toISOString()
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Dados simulados
  const achievements = [
    { id: 1, title: "Primeira Semana", icon: "🌟", unlocked: true },
    { id: 2, title: "10 Dias Forte", icon: "💪", unlocked: false },
    { id: 3, title: "Mestre da Respiração", icon: "🌬️", unlocked: true },
  ]

  const exercises = [
    { id: 1, name: "Respiração 4-7-8", icon: Wind, duration: "60s", type: "breathing" },
    { id: 2, name: "Foco no Presente", icon: Brain, duration: "60s", type: "mindfulness" },
    { id: 3, name: "Contagem Regressiva", icon: Timer, duration: "60s", type: "distraction" },
    { id: 4, name: "Afirmações Positivas", icon: Sparkles, duration: "60s", type: "affirmation" },
  ]

  // Função para enviar mensagem para a IA
  const sendMessage = async (text?: string) => {
    const messageToSend = text || inputMessage
    if (!messageToSend.trim() || isLoading) return

    // Adiciona mensagem do usuário
    const userMessage: Message = {
      role: 'user',
      content: messageToSend,
      timestamp: new Date().toISOString()
    }
    
    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      // Prepara histórico para a API (últimas 10 mensagens)
      const conversationHistory = messages.slice(-10).map(msg => ({
        role: msg.role,
        content: msg.content
      }))

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageToSend,
          conversationHistory
        })
      })

      // Verifica se a resposta é JSON válido
      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('🔧 Erro no servidor. Verifique se a chave OpenAI está configurada corretamente.')
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '📡 Erro ao processar sua mensagem. Tente novamente.')
      }

      // Adiciona resposta da IA
      const assistantMessage: Message = {
        role: 'assistant',
        content: data.reply,
        timestamp: data.timestamp
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error: any) {
      // Mensagem de erro amigável
      const errorMsg: Message = {
        role: 'assistant',
        content: error.message || '❌ Desculpe, tive um problema ao processar sua mensagem. Tente novamente.',
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setIsLoading(false)
    }
  }

  const renderHomeScreen = () => (
    <div className="space-y-6 pb-24">
      {/* Hero motivacional */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-teal-500/10 p-8 backdrop-blur-sm">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <Heart className="w-6 h-6 text-purple-500" />
            <span className="text-sm font-medium text-purple-600 dark:text-purple-400">Sua Jornada</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">Você está incrível!</h1>
          <p className="text-lg text-muted-foreground mb-6">
            {daysSober} dias de progresso real
          </p>
          <div className="flex gap-3">
            <div className="flex-1 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl p-4">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{daysSober}</div>
              <div className="text-xs text-muted-foreground">dias limpo</div>
            </div>
            <div className="flex-1 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl p-4">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">R$ 245</div>
              <div className="text-xs text-muted-foreground">economizado</div>
            </div>
            <div className="flex-1 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl p-4">
              <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">92%</div>
              <div className="text-xs text-muted-foreground">saúde</div>
            </div>
          </div>
        </div>
      </div>

      {/* Botão de emergência */}
      <Card className="p-6 border-2 border-red-200 dark:border-red-900/30 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full bg-red-500 text-white">
            <Zap className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-1">Sentindo vontade?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Use um exercício de 60 segundos agora
            </p>
            <Button 
              onClick={() => setCurrentScreen("emergency")}
              className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white"
            >
              Exercício Emergencial
            </Button>
          </div>
        </div>
      </Card>

      {/* Check-in diário */}
      <Card className="p-6">
        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-500" />
          Como você está hoje?
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { mood: "great", label: "Ótimo", emoji: "😊", color: "from-green-500 to-emerald-500" },
            { mood: "good", label: "Bem", emoji: "🙂", color: "from-blue-500 to-cyan-500" },
            { mood: "neutral", label: "Normal", emoji: "😐", color: "from-yellow-500 to-orange-500" },
            { mood: "struggling", label: "Difícil", emoji: "😔", color: "from-purple-500 to-pink-500" },
          ].map((item) => (
            <Button
              key={item.mood}
              variant={currentMood === item.mood ? "default" : "outline"}
              onClick={() => setCurrentMood(item.mood as any)}
              className={`h-auto py-4 flex flex-col gap-2 ${
                currentMood === item.mood 
                  ? `bg-gradient-to-r ${item.color} text-white hover:opacity-90` 
                  : ""
              }`}
            >
              <span className="text-2xl">{item.emoji}</span>
              <span className="text-sm">{item.label}</span>
            </Button>
          ))}
        </div>
      </Card>

      {/* Conquistas recentes */}
      <Card className="p-6">
        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-yellow-500" />
          Suas Conquistas
        </h3>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {achievements.map((achievement) => (
            <div
              key={achievement.id}
              className={`flex-shrink-0 w-24 h-24 rounded-2xl flex flex-col items-center justify-center gap-2 ${
                achievement.unlocked
                  ? "bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30"
                  : "bg-gray-100 dark:bg-gray-800 opacity-50"
              }`}
            >
              <span className="text-3xl">{achievement.icon}</span>
              <span className="text-xs text-center px-2 font-medium">{achievement.title}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Progresso do plano */}
      <Card className="p-6">
        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-purple-500" />
          Seu Plano Personalizado
        </h3>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Semana 1 de 8</span>
              <span className="font-medium">12%</span>
            </div>
            <Progress value={12} className="h-2" />
          </div>
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => setCurrentScreen("plan")}
          >
            Ver Plano Completo
          </Button>
        </div>
      </Card>
    </div>
  )

  const renderChatScreen = () => (
    <div className="space-y-4 pb-32">
      <div className="text-center py-8">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 mx-auto mb-4 flex items-center justify-center">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Seu Psicólogo IA</h2>
        <p className="text-muted-foreground">Especializado em recaídas e dependência</p>
      </div>

      <div className="space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'assistant' && (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex-shrink-0 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
            )}
            <Card className={`flex-1 max-w-[80%] p-4 ${
              msg.role === 'assistant'
                ? 'bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20 border-purple-200 dark:border-purple-900/30'
                : 'bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-950/20 dark:to-cyan-950/20 border-teal-200 dark:border-teal-900/30'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
              <span className="text-xs text-muted-foreground mt-2 block">
                {new Date(msg.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </Card>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex-shrink-0 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <Card className="flex-1 p-4 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20 border-purple-200 dark:border-purple-900/30">
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Pensando...</span>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Sugestões rápidas */}
      {messages.length <= 2 && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground px-1">Respostas rápidas:</p>
          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="rounded-full"
              onClick={() => sendMessage("Estou me sentindo bem hoje! 😊")}
              disabled={isLoading}
            >
              Estou bem 😊
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="rounded-full"
              onClick={() => sendMessage("Estou sentindo vontade de recair 😔")}
              disabled={isLoading}
            >
              Sentindo vontade 😔
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="rounded-full"
              onClick={() => sendMessage("Preciso de apoio agora 💙")}
              disabled={isLoading}
            >
              Preciso de apoio 💙
            </Button>
          </div>
        </div>
      )}

      {/* Input de mensagem */}
      <div className="fixed bottom-20 left-0 right-0 p-4 bg-background/95 backdrop-blur-lg border-t">
        <div className="flex gap-2 max-w-2xl mx-auto">
          <input
            type="text"
            placeholder="Digite sua mensagem..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            disabled={isLoading}
            className="flex-1 px-4 py-3 rounded-full border bg-background focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
          />
          <Button 
            size="icon" 
            className="rounded-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
            onClick={() => sendMessage()}
            disabled={isLoading || !inputMessage.trim()}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  )

  const renderEmergencyScreen = () => (
    <div className="space-y-6 pb-24">
      <div className="text-center py-6">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-orange-500 mx-auto mb-4 flex items-center justify-center animate-pulse">
          <Zap className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Exercícios de 60 Segundos</h2>
        <p className="text-muted-foreground">Quebre o impulso agora</p>
      </div>

      {!emergencyExercise ? (
        <div className="grid gap-4">
          {exercises.map((exercise) => (
            <Card
              key={exercise.id}
              className="p-6 cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
              onClick={() => setEmergencyExercise(exercise.name)}
            >
              <div className="flex items-center gap-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30">
                  <exercise.icon className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">{exercise.name}</h3>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {exercise.duration}
                    </Badge>
                    <span className="text-xs text-muted-foreground capitalize">
                      {exercise.type}
                    </span>
                  </div>
                </div>
                <div className="text-purple-500">→</div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <Card className="p-8 text-center bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20">
            <Wind className="w-16 h-16 mx-auto mb-4 text-purple-500" />
            <h3 className="text-2xl font-bold mb-4">{emergencyExercise}</h3>
            
            <div className="space-y-6">
              <div className="text-6xl font-bold text-purple-600 dark:text-purple-400">
                60
              </div>
              <p className="text-lg text-muted-foreground">segundos restantes</p>
              
              <div className="space-y-3 text-left bg-white/50 dark:bg-gray-800/50 rounded-2xl p-6">
                <p className="font-medium">Siga estas etapas:</p>
                <ol className="space-y-2 text-sm">
                  <li className="flex gap-2">
                    <span className="font-bold text-purple-500">1.</span>
                    <span>Inspire profundamente pelo nariz por 4 segundos</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-purple-500">2.</span>
                    <span>Segure a respiração por 7 segundos</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-purple-500">3.</span>
                    <span>Expire lentamente pela boca por 8 segundos</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-bold text-purple-500">4.</span>
                    <span>Repita até o tempo acabar</span>
                  </li>
                </ol>
              </div>

              <Button 
                className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
                onClick={() => setEmergencyExercise(null)}
              >
                Concluir Exercício
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )

  const renderPlanScreen = () => (
    <div className="space-y-6 pb-24">
      <div className="text-center py-6">
        <Target className="w-16 h-16 mx-auto mb-4 text-purple-500" />
        <h2 className="text-2xl font-bold mb-2">Seu Plano Personalizado</h2>
        <p className="text-muted-foreground">Redução gradual em 8 semanas</p>
      </div>

      <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-lg">Semana 1</h3>
            <p className="text-sm text-muted-foreground">Fase de Conscientização</p>
          </div>
          <Badge className="bg-green-500 text-white">Ativa</Badge>
        </div>
        <Progress value={85} className="h-2 mb-4" />
        <div className="space-y-3">
          <div className="flex items-start gap-3 text-sm">
            <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-xs">✓</span>
            </div>
            <span>Registrar todos os momentos de consumo</span>
          </div>
          <div className="flex items-start gap-3 text-sm">
            <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-xs">✓</span>
            </div>
            <span>Identificar 3 gatilhos principais</span>
          </div>
          <div className="flex items-start gap-3 text-sm">
            <div className="w-5 h-5 rounded-full bg-purple-200 dark:bg-purple-900 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-purple-600 dark:text-purple-400 text-xs">○</span>
            </div>
            <span>Praticar 5 exercícios de respiração</span>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        {[
          { week: 2, title: "Redução Inicial", status: "locked" },
          { week: 3, title: "Novos Hábitos", status: "locked" },
          { week: 4, title: "Fortalecimento", status: "locked" },
          { week: 5, title: "Meio do Caminho", status: "locked" },
          { week: 6, title: "Consolidação", status: "locked" },
          { week: 7, title: "Preparação Final", status: "locked" },
          { week: 8, title: "Liberdade Total", status: "locked" },
        ].map((phase) => (
          <Card key={phase.week} className="p-4 opacity-60">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Semana {phase.week}</h4>
                <p className="text-sm text-muted-foreground">{phase.title}</p>
              </div>
              <Badge variant="outline">Em breve</Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )

  const renderReportsScreen = () => (
    <div className="space-y-6 pb-24">
      <div className="text-center py-6">
        <TrendingUp className="w-16 h-16 mx-auto mb-4 text-teal-500" />
        <h2 className="text-2xl font-bold mb-2">Seus Relatórios</h2>
        <p className="text-muted-foreground">Acompanhe sua evolução</p>
      </div>

      <Tabs defaultValue="week" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="week">Semana</TabsTrigger>
          <TabsTrigger value="month">Mês</TabsTrigger>
          <TabsTrigger value="all">Tudo</TabsTrigger>
        </TabsList>
        <TabsContent value="week" className="space-y-4 mt-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Resumo da Semana</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
                <div className="text-3xl font-bold text-green-600 dark:text-green-400">7/7</div>
                <div className="text-sm text-muted-foreground mt-1">Dias limpo</div>
              </div>
              <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">12</div>
                <div className="text-sm text-muted-foreground mt-1">Exercícios</div>
              </div>
              <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">R$ 35</div>
                <div className="text-sm text-muted-foreground mt-1">Economizado</div>
              </div>
              <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20">
                <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">3</div>
                <div className="text-sm text-muted-foreground mt-1">Gatilhos evitados</div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">Humor da Semana</h3>
            <div className="flex justify-between items-end h-32">
              {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((day, i) => (
                <div key={day} className="flex flex-col items-center gap-2">
                  <div 
                    className="w-8 bg-gradient-to-t from-purple-500 to-blue-500 rounded-t-lg"
                    style={{ height: `${Math.random() * 80 + 20}%` }}
                  />
                  <span className="text-xs text-muted-foreground">{day}</span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )

  const renderLibraryScreen = () => (
    <div className="space-y-6 pb-24">
      <div className="text-center py-6">
        <BookOpen className="w-16 h-16 mx-auto mb-4 text-blue-500" />
        <h2 className="text-2xl font-bold mb-2">Biblioteca</h2>
        <p className="text-muted-foreground">Conteúdos para sua jornada</p>
      </div>

      <div className="space-y-4">
        {[
          { title: "Como lidar com gatilhos sociais", category: "Estratégias", time: "5 min", color: "from-purple-500 to-blue-500" },
          { title: "Benefícios da primeira semana", category: "Saúde", time: "3 min", color: "from-green-500 to-emerald-500" },
          { title: "Técnicas de mindfulness", category: "Práticas", time: "8 min", color: "from-orange-500 to-red-500" },
          { title: "Histórias de sucesso", category: "Inspiração", time: "10 min", color: "from-teal-500 to-cyan-500" },
        ].map((content, i) => (
          <Card key={i} className="p-5 cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02]">
            <div className="flex gap-4">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${content.color} flex-shrink-0`} />
              <div className="flex-1">
                <h3 className="font-semibold mb-1">{content.title}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Badge variant="secondary" className="text-xs">{content.category}</Badge>
                  <span>•</span>
                  <span>{content.time}</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )

  const renderSettingsScreen = () => (
    <div className="space-y-6 pb-24">
      <div className="text-center py-6">
        <Settings className="w-16 h-16 mx-auto mb-4 text-gray-500" />
        <h2 className="text-2xl font-bold mb-2">Configurações</h2>
      </div>

      <Card className="p-6">
        <h3 className="font-semibold mb-4">Meta Principal</h3>
        <div className="space-y-3">
          <Button variant="outline" className="w-full justify-start">
            🚭 Parar de fumar
          </Button>
          <Button variant="outline" className="w-full justify-start">
            🍺 Reduzir álcool
          </Button>
          <Button variant="outline" className="w-full justify-start">
            ⚡ Ambos
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold mb-4">Notificações</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm">Mensagens motivacionais</span>
            <div className="w-12 h-6 bg-purple-500 rounded-full" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Check-ins diários</span>
            <div className="w-12 h-6 bg-purple-500 rounded-full" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Alertas de gatilhos</span>
            <div className="w-12 h-6 bg-gray-300 dark:bg-gray-700 rounded-full" />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold mb-4">Sobre</h3>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>ReFocus v1.0</p>
          <p>Seu companheiro na jornada de transformação</p>
        </div>
      </Card>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-teal-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg">ReFocus</h1>
                <p className="text-xs text-muted-foreground">Sua jornada de transformação</p>
              </div>
            </div>
            <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white border-0">
              Dia {daysSober}
            </Badge>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        {currentScreen === "home" && renderHomeScreen()}
        {currentScreen === "chat" && renderChatScreen()}
        {currentScreen === "emergency" && renderEmergencyScreen()}
        {currentScreen === "plan" && renderPlanScreen()}
        {currentScreen === "reports" && renderReportsScreen()}
        {currentScreen === "library" && renderLibraryScreen()}
        {currentScreen === "settings" && renderSettingsScreen()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-t">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-around">
            {[
              { id: "home", icon: Home, label: "Início" },
              { id: "chat", icon: MessageCircle, label: "IA" },
              { id: "plan", icon: Target, label: "Plano" },
              { id: "reports", icon: TrendingUp, label: "Relatórios" },
              { id: "library", icon: BookOpen, label: "Biblioteca" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentScreen(item.id as any)}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${
                  currentScreen === item.id
                    ? "text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30"
                    : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>
    </div>
  )
}
