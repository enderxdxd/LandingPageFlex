// src/app/trabalhe-aqui/page.tsx
'use client'

import { HONEYPOT_FIELD, honeypotInputProps } from '@/lib/api/honeypot'

import { useState } from 'react'
import ConsentField from '@/components/shared/ConsentField'
import { useForm } from 'react-hook-form'
import { HiDocumentText, HiCheck, HiExclamationCircle } from 'react-icons/hi'
import CustomSelect from '@/components/CustomSelect'

// Tipagem
type CVData = {
  /** campo-armadilha; sempre vazio quando quem preenche é gente */
  [HONEYPOT_FIELD]?: string
  nome: string
  email: string
  telefone: string
  departamento: string
  unidade: string
  experiencia?: string
}

// Mapas de valores para labels
const departmentLabels: Record<string, string> = {
  'estagio-educacao-fisica': 'Estágio Educação Física',
  'financeiro':              'Financeiro',
  'limpeza':                 'Limpeza',
  'manutencao':              'Manutenção',
  'marketing':               'Marketing',
  'natacao':                 'Natação- Apenas Unid Palmas',
  'professor-ginastica':     'Professor Ginástica',
  'professor-musculacao':    'Professor Musculação',
  'recepcao':                'Recepção',
  'vendas':                  'Vendas',
  'crossfit':                'Crossfit',
  'professor-lutas':         'Professor Lutas'
}

const unitLabels: Record<string, string> = {
  'marista':     'Flex Fitness Marista',
  'buena-vista': 'Flex Fitness Buena Vista',
  'alphaville':  'Flex Fitness Alphaville',
  'palmas':      'Flex Fitness Palmas ',
  'qualquer':    'Qualquer Unidade'
}

export default function TrabalheAqui() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  /** LGPD: nunca começa marcado — consentimento pré-marcado não é consentimento */
  const [consent, setConsent] = useState(false)
  const [arquivoSelecionado, setArquivoSelecionado] = useState<File | null>(null)
  
  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<CVData>()

  // Função para converter arquivo para base64
  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
    })
  }

  // Lidar com seleção de arquivo
  const handleArquivoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validar tamanho (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setSubmitError('Arquivo muito grande. Máximo 10MB.')
      return
    }

    // Validar tipo
    const tiposPermitidos = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!tiposPermitidos.includes(file.type)) {
      setSubmitError('Tipo de arquivo não permitido. Use PDF, DOC ou DOCX.')
      return
    }

    setArquivoSelecionado(file)
    setSubmitError(null)
  }

  async function onSubmit(data: CVData) {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      // Validações obrigatórias
      if (!data.departamento) {
        setSubmitError('Por favor, selecione o departamento')
        return
      }
      if (!data.unidade) {
        setSubmitError('Por favor, selecione a unidade')
        return
      }
      if (!arquivoSelecionado) {
        setSubmitError('Por favor, anexe seu currículo')
        return
      }

      // Processar arquivo
      let curriculoBase64 = ''
      try {
        curriculoBase64 = await convertFileToBase64(arquivoSelecionado)
      } catch (error) {
        setSubmitError('Erro ao processar o arquivo. Tente novamente.')
        return
      }

      // Dados para envio
      const dadosEnvio = {
        nome: data.nome,
        email: data.email,
        telefone: data.telefone,
        departamento: departmentLabels[data.departamento] || data.departamento,
        codigo_departamento: data.departamento,
        unidade: unitLabels[data.unidade] || data.unidade,
        experiencia: data.experiencia || 'Não informado',
        curriculo: curriculoBase64,
        nome_arquivo: arquivoSelecionado.name,
        [HONEYPOT_FIELD]: (data as any)[HONEYPOT_FIELD] ?? '',
      }

      // Enviar para API
      const response = await fetch('/api/send-curriculos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosEnvio)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao enviar currículo')
      }

      setIsSubmitted(true)
      setArquivoSelecionado(null)
      reset()

    } catch (err) {
      console.error('Erro ao enviar:', err)
      setSubmitError(
        err instanceof Error 
          ? err.message 
          : 'Erro ao enviar currículo. Tente novamente.'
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
          <h2 className="text-2xl font-bold text-flex-dark mb-4">Currículo Recebido!</h2>
          <p className="text-flex-gray mb-6">
            Obrigado pelo interesse! Analisaremos seu perfil e entraremos em contato se houver oportunidades.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => setIsSubmitted(false)}
              className="btn btn-primary btn-block"
            >
              Enviar Outro Currículo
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
              TRABALHE AQUI
            </h1>
            <p className="text-flex-light/80 text-lg mb-6">
              Faça parte da equipe que transforma vidas através do fitness
            </p>
            
            <div className="form-info-card">
              <h2 className="form-note-title">Por que trabalhar na Flex?</h2>
              <ul className="form-note-list">
                <li>Ambiente dinâmico e motivador</li>
                <li>Crescimento profissional</li>
                <li>Equipe colaborativa</li>
                <li>Missão inspiradora</li>
              </ul>
            </div>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="form-card glass-effect rounded-2xl p-8 backdrop-blur-lg border border-white/10 space-y-6"
          >
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="tb-nome" className="block text-sm font-medium text-flex-light mb-2">
                  Nome Completo *
                </label>
                <input
                  id="tb-nome"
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

              <div>
                <label htmlFor="tb-email" className="block text-sm font-medium text-flex-light mb-2">
                  E-mail *
                </label>
                <input
                  id="tb-email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  type="email"
                  {...register('email', { 
                    required: 'E-mail é obrigatório',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'E-mail inválido'
                    }
                  })}
                  placeholder="seu@email.com"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-secondary focus:border-transparent"
                />
                {errors.email && (
                  <p role="alert" className="text-red-400 text-sm mt-1">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="tb-telefone" className="block text-sm font-medium text-flex-light mb-2">
                Telefone/WhatsApp *
              </label>
              <input
                id="tb-telefone"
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

            <CustomSelect
              label="Departamento"
              required
              options={[
                { value: 'estagio-educacao-fisica', label: 'Estágio Educação Física' },
                { value: 'financeiro', label: 'Financeiro' },
                { value: 'limpeza', label: 'Limpeza' },
                { value: 'manutencao', label: 'Manutenção' },
                { value: 'marketing', label: 'Marketing' },
                { value: 'natacao', label: 'Natação- Apenas Unid Palmas' },
                { value: 'professor-ginastica', label: 'Professor Ginástica' },
                { value: 'professor-musculacao', label: 'Professor Musculação' },
                { value: 'recepcao', label: 'Recepção' },
                { value: 'vendas', label: 'Vendas' },
                { value: 'crossfit', label: 'Crossfit' },
                { value: 'professor-lutas', label: 'Professor Lutas' }
              ]}
              value={watch('departamento') || ''}
              onChange={(value) => setValue('departamento', value)}
              error={errors.departamento?.message}
              placeholder="Selecione o departamento"
            />

            <CustomSelect
              label="Unidade de Interesse"
              required
              options={[
                { value: 'marista', label: 'Flex Fitness Marista' },
                { value: 'buena-vista', label: 'Flex Fitness Buena Vista' },
                { value: 'alphaville', label: 'Flex Fitness Alphaville' },
                { value: 'palmas', label: 'Flex Fitness Palmas' },
                { value: 'qualquer', label: 'Qualquer Unidade' }
              ]}
              value={watch('unidade') || ''}
              onChange={(value) => setValue('unidade', value)}
              error={errors.unidade?.message}
              placeholder="Selecione a unidade"
            />

            <div>
              <label htmlFor="tb-experiencia" className="block text-sm font-medium text-flex-light mb-2">
                Conte sobre sua experiência
              </label>
              <textarea
                id="tb-experiencia"
                {...register('experiencia')}
                rows={4}
                placeholder="Descreva brevemente sua experiência na área, principais qualificações, certificações, etc."
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-secondary focus:border-transparent resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-flex-light mb-2">
                Anexar Currículo *
              </label>
              
              <div className="relative">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  id="arquivo"
                  onChange={handleArquivoChange}
                />
                <label
                  htmlFor="arquivo"
                  className="flex items-center justify-center w-full px-4 py-8 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-flex-secondary/50 transition-colors"
                >
                  <div className="text-center">
                    <HiDocumentText className="mx-auto text-4xl text-flex-light/50 mb-3" />
                    {arquivoSelecionado ? (
                      <div>
                        <p className="text-flex-light text-base font-medium mb-1">
                          {arquivoSelecionado.name}
                        </p>
                        <p className="text-flex-light/50 text-sm">
                          {(arquivoSelecionado.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault()
                            setArquivoSelecionado(null)
                            const input = document.getElementById('arquivo') as HTMLInputElement
                            if (input) input.value = ''
                          }}
                          className="text-red-400 text-sm mt-2 hover:text-red-300"
                        >
                          Remover arquivo
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="text-flex-light/70 text-base font-medium mb-1">
                          Clique para anexar seu currículo
                        </p>
                        <p className="text-flex-light/50 text-sm">
                          PDF, DOC ou DOCX até 10MB
                        </p>
                      </div>
                    )}
                  </div>
                </label>
              </div>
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
              purpose="avaliar minha candidatura e me contatar sobre vagas"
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
                  Enviando Currículo...
                </div>
              ) : (
                'Enviar Currículo'
              )}
            </button>

            <div className="form-note">
              <p className="form-note-title">Processo seletivo</p>
              <p>Após análise do currículo, candidatos selecionados serão contatados para entrevista.</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
