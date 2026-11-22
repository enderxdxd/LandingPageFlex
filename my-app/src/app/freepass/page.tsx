// src/app/aula-experimental/page.tsx
'use client'

import { HONEYPOT_FIELD, honeypotInputProps } from '@/lib/api/honeypot'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { HiCheck, HiExclamationCircle } from 'react-icons/hi'
import CustomSelect from '@/components/CustomSelect'

// Tipagem
type AulaExperimentalData = {
  qual_unidade: string
  nome: string
  email: string
  celular: string
  aceito_termos: boolean
  /** campo-armadilha; sempre vazio quando quem preenche e gente */
  [HONEYPOT_FIELD]?: string
}

// Mapas de valores para labels
const unidadeLabels: Record<string, string> = {
  'marista': 'Flex Fitness Marista',
  'buena-vista': 'Flex Fitness Buena Vista',
  'alphaville': 'Flex Fitness Alphaville',
  'palmas': 'Flex Fitness Palmas'
}

export default function AulaExperimental() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  
  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<AulaExperimentalData>()

  async function onSubmit(data: AulaExperimentalData) {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      // Validações obrigatórias
      if (!data.qual_unidade) {
        setSubmitError('Por favor, selecione uma unidade')
        return
      }
      
      if (!data.aceito_termos) {
        setSubmitError('Você deve aceitar os Termos de Política e Privacidade')
        return
      }

      // Dados para envio
      const dadosEnvio = {
        qual_unidade: unidadeLabels[data.qual_unidade] || data.qual_unidade,
        codigo_unidade: data.qual_unidade,
        nome: data.nome,
        email: data.email,
        celular: data.celular,
        aceito_termos: data.aceito_termos,
        [HONEYPOT_FIELD]: (data as any)[HONEYPOT_FIELD] ?? '',
      }

      // Enviar para API
      const response = await fetch('/api/send-freepass', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosEnvio)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao solicitar aula experimental')
      }

      setIsSubmitted(true)
      reset()

    } catch (err) {
      console.error('Erro ao enviar:', err)
      setSubmitError(
        err instanceof Error 
          ? err.message 
          : 'Erro ao solicitar aula experimental. Tente novamente.'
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
          <h2 className="text-2xl font-bold text-flex-dark mb-4">Aula Experimental Solicitada!</h2>
          <p className="text-flex-gray mb-6">
            Sua aula experimental foi solicitada com sucesso! Em breve entraremos em contato para agendar sua visita.
          </p>
          <p className="form-note">
            <strong>Importante:</strong> cada CPF tem direito a apenas uma aula experimental.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => setIsSubmitted(false)}
              className="btn btn-primary btn-block"
            >
              Solicitar Outra Aula Experimental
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
              AGENDAR AULA EXPERIMENTAL
            </h1>
            <p className="text-flex-light/80 text-lg">
              Conheça nossa academia e treine gratuitamente
            </p>
            <p className="form-page-rule">Limitado a uma aula experimental por CPF.</p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="form-card glass-effect rounded-2xl p-8 backdrop-blur-lg border border-white/10 space-y-6"
          >
            <CustomSelect
              label="Qual unidade:"
              required
              options={[
                { value: 'marista', label: 'Flex Fitness Marista' },
                { value: 'buena-vista', label: 'Flex Fitness Buena Vista' },
                { value: 'alphaville', label: 'Flex Fitness Alphaville' },
                { value: 'palmas', label: 'Flex Fitness Palmas' }
              ]}
              value={watch('qual_unidade') || ''}
              onChange={(value) => setValue('qual_unidade', value)}
              error={errors.qual_unidade?.message}
              placeholder="Selecione uma unidade"
            />

            <div>
              <label htmlFor="fp-nome" className="block text-sm font-medium text-flex-light mb-2">
                Nome <span className="text-red-400">*</span>
              </label>
              <input
                id="fp-nome"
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
              <label htmlFor="fp-email" className="block text-sm font-medium text-flex-light mb-2">
                E-mail <span className="text-red-400">*</span>
              </label>
              <input
                id="fp-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                {...register('email', { 
                  required: 'Email é obrigatório',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Email inválido'
                  }
                })}
                placeholder="seu@email.com"
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-secondary focus:border-transparent"
              />
              {errors.email && (
                <p role="alert" className="text-red-400 text-sm mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="fp-celular" className="block text-sm font-medium text-flex-light mb-2">
                Celular <span className="text-red-400">*</span>
              </label>
              {/* `type="tel"` + `inputMode="numeric"` abrem o teclado numérico.
                  Sem isso o celular abre o teclado alfabético — atrito puro num
                  site em que quase todo o acesso é por telefone. */}
              <input
                id="fp-celular"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                {...register('celular', { required: 'Celular é obrigatório' })}
                placeholder="(62) 99999-9999"
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-secondary focus:border-transparent"
              />
              {errors.celular && (
                <p role="alert" className="text-red-400 text-sm mt-1">{errors.celular.message}</p>
              )}
            </div>

            {/* Rótulo e controle passam a ser UM alvo só: antes o `<label>` ficava
                num irmão do input, então o toque só valia nos 16px do quadrado.
                Agora a linha inteira alterna o aceite, com altura de 44px. */}
            <div>
              <label
                htmlFor="fp-termos"
                className="flex items-start gap-3 min-h-[44px] py-2 cursor-pointer text-flex-light text-sm"
              >
                <input
                  id="fp-termos"
                  type="checkbox"
                  {...register('aceito_termos', {
                    required: 'Você deve aceitar os Termos de Política e Privacidade'
                  })}
                  className="mt-0.5 w-5 h-5 shrink-0 bg-white/5 border border-white/20 rounded text-flex-accent focus:ring-2 focus:ring-flex-secondary"
                />
                <span>
                  Li e aceito os Termos de Política e Privacidade. <span className="text-red-400">*</span>
                </span>
              </label>
              <div>
                {errors.aceito_termos && (
                  <p role="alert" className="text-red-400 text-sm mt-1">{errors.aceito_termos.message}</p>
                )}
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20"
              >
                <HiExclamationCircle aria-hidden="true" />
                {submitError}
              </div>
            )}

            {/* Campo-armadilha: invisível para gente, preenchido por robô. */}
            <input {...honeypotInputProps} {...register(HONEYPOT_FIELD as any)} />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-lg font-medium text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Agendando Aula Experimental...
                </div>
              ) : (
                'Agendar Aula Experimental'
              )}
            </button>

            <div className="form-note">
              <h2 className="form-note-title">Sua aula experimental inclui</h2>
              <ul className="form-note-list">
                <li>Visita guiada pela academia</li>
                <li>Treino experimental gratuito</li>
                <li>Orientação com nossos profissionais</li>
              </ul>
            </div>

            <div className="form-note" data-tone="attention">
              <h2 className="form-note-title">Menores de 18 anos</h2>
              <p>
                Menores de idade devem estar acompanhados do pai, mãe ou responsável legal para assinatura da anamnese no dia da aula experimental.
              </p>
            </div>

            <p className="form-legal-link">
              <a href="/privacy-policy">Termos de Política e Privacidade</a>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
