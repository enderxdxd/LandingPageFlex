// src/app/sugestoes/page.tsx
'use client'

import { HONEYPOT_FIELD, honeypotInputProps } from '@/lib/api/honeypot'

import { useState } from 'react'
import ConsentField from '@/components/shared/ConsentField'
import { useForm } from 'react-hook-form'
import { HiCamera, HiCheck, HiExclamationCircle, HiX } from 'react-icons/hi'
import CustomSelect from '@/components/CustomSelect'

// Tipagem
type SugData = {
  /** campo-armadilha; sempre vazio quando quem preenche é gente */
  [HONEYPOT_FIELD]?: string
  nome: string
  telefone: string
  email?: string
  sou: string
  qual_flex: string
  sugestao: string
}

// Mapas de valores para labels
const souLabels: Record<string, string> = {
  'aluno': 'Aluno(a) da Flex',
  'ex-aluno': 'Ex-aluno(a)',
  'visitante': 'Visitante',
  'funcionario': 'Funcionário(a)',
  'fornecedor': 'Fornecedor/Parceiro',
  'familiar': 'Familiar de aluno',
  'outro': 'Outro'
}

const flexLabels: Record<string, string> = {
  'marista': 'Flex Fitness Marista',
  'buena-vista': 'Flex Fitness Buena Vista',
  'alphaville': 'Flex Fitness Alphaville',
  'palmas': 'Flex Fitness Palmas',
  'geral': 'Sugestão Geral'
}

export default function Sugestoes() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  /** LGPD: nunca começa marcado — consentimento pré-marcado não é consentimento */
  const [consent, setConsent] = useState(false)
  const [fotosSelecionadas, setFotosSelecionadas] = useState<File[]>([])
  
  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<SugData>()

  // Função para converter arquivos para base64
  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
    })
  }

  // Lidar com seleção de fotos
  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    
    // Validar quantidade máxima
    if (fotosSelecionadas.length + files.length > 5) {
      setSubmitError('Máximo 5 fotos permitidas')
      return
    }

    // Validar tamanho e tipo de cada arquivo
    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) { // 5MB
        setSubmitError(`Arquivo ${file.name} é muito grande. Máximo 5MB por foto.`)
        return
      }
      
      if (!file.type.startsWith('image/')) {
        setSubmitError(`Arquivo ${file.name} não é uma imagem válida.`)
        return
      }
    }

    setFotosSelecionadas(prev => [...prev, ...files])
    setSubmitError(null)
  }

  // Remover foto
  const removerFoto = (index: number) => {
    setFotosSelecionadas(prev => prev.filter((_, i) => i !== index))
  }

  async function onSubmit(data: SugData) {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      // Validações obrigatórias
      if (!data.sou) {
        setSubmitError('Por favor, selecione quem você é')
        return
      }
      if (!data.qual_flex) {
        setSubmitError('Por favor, selecione para qual Flex é a sugestão')
        return
      }

      // Processar fotos se existirem
      let fotosBase64: string[] = []
      let nomesFotos: string[] = []

      if (fotosSelecionadas.length > 0) {
        try {
          fotosBase64 = await Promise.all(
            fotosSelecionadas.map(foto => convertFileToBase64(foto))
          )
          nomesFotos = fotosSelecionadas.map(foto => foto.name)
        } catch (error) {
          setSubmitError('Erro ao processar as fotos. Tente novamente.')
          return
        }
      }

      // Dados para envio
      const dadosEnvio = {
        nome: data.nome,
        telefone: data.telefone,
        email: data.email, // Opcional
        sou: souLabels[data.sou] || data.sou,
        qual_flex: flexLabels[data.qual_flex] || data.qual_flex, // Nome completo para exibição
        codigo_flex: data.qual_flex, // Código para filtro de email
        sugestao: data.sugestao,
        fotos: fotosBase64,
        nomes_fotos: nomesFotos,
        quantidade_fotos: fotosBase64.length,
        [HONEYPOT_FIELD]: (data as any)[HONEYPOT_FIELD] ?? '',
      }

      // Enviar para API
      const response = await fetch('/api/send-sugestoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosEnvio)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao enviar sugestão')
      }

      setIsSubmitted(true)
      setFotosSelecionadas([])
      reset()

    } catch (err) {
      console.error('Erro ao enviar:', err)
      setSubmitError(
        err instanceof Error 
          ? err.message 
          : 'Erro ao enviar sugestão. Tente novamente.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="form-success-page min-h-screen bg-gradient-to-br from-flex-dark to-flex-navy flex items-center justify-center p-4">
        <div
          className="form-success-card bg-white rounded-2xl p-8 max-w-md w-full text-center"
        >
          <div
            className="form-success-mark"
          >
            <HiCheck aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold text-flex-dark mb-4">Sugestão Recebida!</h2>
          <p className="text-flex-gray mb-6">
            Obrigado por sua sugestão! Ela é muito importante para continuarmos melhorando.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => setIsSubmitted(false)}
              className="btn btn-primary btn-block"
            >
              Enviar Outra Sugestão
            </button>
            <a className="btn btn-secondary btn-block" href="/">
              Voltar ao início
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="form-page min-h-screen bg-gradient-to-br from-flex-dark to-flex-navy pt-20">
      <div className="form-page-inner section-padding py-20">
        <div
          className="form-page-content max-w-2xl mx-auto"
        >
          <div className="form-page-hero text-center mb-12">
            <h1 className="font-display text-4xl md:text-5xl gradient-text mb-4">
              CANAL DE SUGESTÕES
            </h1>
            <p className="text-flex-light/80 text-lg">
              Sua opinião é fundamental para continuarmos evoluindo
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="form-card glass-effect rounded-2xl p-8 backdrop-blur-lg border border-white/10 space-y-6"
          >
            <div>
              <label htmlFor="sg-nome" className="block text-sm font-medium text-flex-light mb-2">
                Nome Completo *
              </label>
              <input
                id="sg-nome"
                type="text"
                autoComplete="name"
                autoCapitalize="words"
                {...register('nome', { required: 'Nome é obrigatório' })}
                placeholder="Seu nome completo"
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-secondary focus:border-transparent"
              />
              {errors.nome && (
                <p role="alert" className="text-red-400 text-sm mt-1">{errors.nome.message}</p>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sg-telefone" className="block text-sm font-medium text-flex-light mb-2">
                  Telefone *
                </label>
                <input
                  id="sg-telefone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  {...register('telefone', { required: 'Telefone é obrigatório' })}
                  placeholder="(62) 99999-9999"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-secondary focus:border-transparent"
                />
                {errors.telefone && (
                  <p role="alert" className="text-red-400 text-sm mt-1">{errors.telefone.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="sg-email" className="block text-sm font-medium text-flex-light mb-2">
                  E-mail (Opcional)
                </label>
                <input
                  id="sg-email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  type="email"
                  {...register('email')}
                  placeholder="seu@email.com"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-secondary focus:border-transparent"
                />
              </div>
            </div>

            <CustomSelect
              label="Eu sou:"
              required
              options={[
                { value: 'aluno', label: 'Aluno(a) da Flex' },
                { value: 'ex-aluno', label: 'Ex-aluno(a)' },
                { value: 'visitante', label: 'Visitante' },
                { value: 'funcionario', label: 'Funcionário(a)' },
                { value: 'fornecedor', label: 'Fornecedor/Parceiro' },
                { value: 'familiar', label: 'Familiar de aluno' },
                { value: 'outro', label: 'Outro' }
              ]}
              value={watch('sou') || ''}
              onChange={(value) => setValue('sou', value)}
              error={errors.sou?.message}
              placeholder="Selecione uma opção"
            />

            <CustomSelect
              label="Qual Flex?"
              required
              options={[
                { value: 'marista', label: 'Flex Fitness Marista' },
                { value: 'buena-vista', label: 'Flex Fitness Buena Vista' },
                { value: 'alphaville', label: 'Flex Fitness Alphaville' },
                { value: 'palmas', label: 'Flex Fitness Palmas' },
                { value: 'geral', label: 'Sugestão Geral' }
              ]}
              value={watch('qual_flex') || ''}
              onChange={(value) => setValue('qual_flex', value)}
              error={errors.qual_flex?.message}
              placeholder="Selecione a unidade"
            />

            <div>
              <label htmlFor="sg-sugestao" className="block text-sm font-medium text-flex-light mb-2">
                Sua Sugestão *
              </label>
              <textarea
                id="sg-sugestao"
                {...register('sugestao', { 
                  required: 'Por favor, compartilhe sua sugestão',
                  minLength: {
                    value: 10,
                    message: 'Por favor, detalhe um pouco mais sua sugestão'
                  }
                })}
                rows={6}
                placeholder="Compartilhe sua ideia, sugestão ou feedback. Seja específico(a) para que possamos entender melhor..."
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-secondary focus:border-transparent resize-none"
              />
              {errors.sugestao && (
                <p role="alert" className="text-red-400 text-sm mt-1">{errors.sugestao.message}</p>
              )}
            </div>

            {/* Sistema de Upload de Fotos Melhorado */}
            <div>
              <label className="block text-sm font-medium text-flex-light mb-2">
                Anexar Fotos (Opcional)
              </label>
              
              {/* Área de Upload */}
              <div className="relative">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  id="fotos"
                  onChange={handleFotoChange}
                />
                <label
                  htmlFor="fotos"
                  className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-flex-secondary/50 transition-colors"
                >
                  <div className="text-center">
                    <HiCamera className="mx-auto text-3xl text-flex-light/50 mb-2" />
                    <p className="text-flex-light/70 text-sm">
                      {fotosSelecionadas.length === 0 
                        ? 'Clique para anexar fotos' 
                        : 'Clique para adicionar mais fotos'
                      }
                    </p>
                    <p className="text-flex-light/50 text-xs mt-1">
                      JPG, PNG até 5MB cada (máx. {5 - fotosSelecionadas.length} fotos restantes)
                    </p>
                  </div>
                </label>
              </div>

              {/* Preview das Fotos Selecionadas */}
              {fotosSelecionadas.length > 0 && (
                <div
                  className="mt-4 space-y-2"
                >
                  <p className="text-flex-light/70 text-sm font-medium">
                    Fotos selecionadas ({fotosSelecionadas.length}/5):
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {fotosSelecionadas.map((foto, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-white/5 border border-white/10 rounded-lg p-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-flex-secondary/20 rounded-lg flex items-center justify-center">
                            <HiCamera className="text-flex-accent" />
                          </div>
                          <div>
                            <p className="text-flex-light text-sm font-medium truncate max-w-[200px]">
                              {foto.name}
                            </p>
                            <p className="text-flex-light/50 text-xs">
                              {(foto.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removerFoto(index)}
                          className="p-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
                        >
                          <HiX className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {submitError && (
              <div
                className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20"
              >
                <HiExclamationCircle />
                {submitError}
              </div>
            )}

            <ConsentField
              checked={consent}
              onChange={setConsent}
              purpose="responder e dar andamento à minha sugestão"
            />

            {/* Campo-armadilha: invisível para gente, preenchido por robô. */}
            <input {...honeypotInputProps} {...register(HONEYPOT_FIELD as any)} />

            <button
              type="submit"
              disabled={isSubmitting || !consent}
              className="w-full py-4 rounded-lg font-medium text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Enviando Sugestão...
                </div>
              ) : (
                'Enviar Sugestão'
              )}
            </button>

            <div className="form-note">
              <p className="form-note-title">Dica</p>
              <p>Seja específico em sua sugestão. Quanto mais detalhes, melhor poderemos analisá-la!</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
