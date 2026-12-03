// src/app/procedimentos/page.tsx
'use client'

import { HONEYPOT_FIELD } from '@/lib/api/honeypot'

import { useState } from 'react'
import ConsentField from '@/components/shared/ConsentField'
import { useForm } from 'react-hook-form'
import { HiUpload, HiCheck, HiExclamationCircle } from 'react-icons/hi'
import emailjs from '@emailjs/browser'
import CustomSelect from '@/components/CustomSelect'

// Configurar EmailJS
emailjs.init(process.env.NEXT_PUBLIC_EMAILJS_USER!)

function buildFieldsTable(data: FormData): string {
  const rows: [string, string][] = [
    ['Unidade',      data.unidade],
    ['Procedimento', data.procedimento],
    ['Motivo',       data.motivo],
    ['Data Início',  data.dataInicio || '—'],
    ['Data Fim',     data.dataFim    || '—'],
    ['Matrícula',    data.matricula  || '—'],
    ['Nome',         data.nome],
    ['WhatsApp',     data.whatsapp],
    ['E-mail',       data.email],
    ['Detalhes',     data.detalhes   || '—'],
  ]

  const trs = rows
    .map(
      ([label, value]) =>
        `<tr>` +
        `<td style="padding:8px 12px;border:1px solid #ddd;background:#f8f9fa;"><strong>${label}</strong></td>` +
        `<td style="padding:8px 12px;border:1px solid #ddd;">${value}</td>` +
        `</tr>`
    )
    .join('')

  return `<table style="border-collapse:collapse;width:100%;margin:16px 0;font-family:Arial,sans-serif;">${trs}</table>`
}

// Mapeia destinatários por unidade
/* `unitRecipients` e `signatureLinks` saíram daqui: a lista de destinatários
   viajava dentro do corpo da requisição e a API obedecia, o que fazia de
   `/api/send-email` um relay aberto. Agora quem resolve destinatário,
   assunto, template e link de assinatura é o servidor. */

// Mapeia nomes das unidades
const unitNames: Record<string, string> = {
  'marista':     'Flex Fitness Marista',
  'buena-vista': 'Flex Fitness Buena Vista',
  'alphaville':  'Flex Fitness Alphaville',
  'palmas':      'Flex Fitness Palmas',
}

// Mapeia nomes dos procedimentos
const procedureNames: Record<string, string> = {
  'cancelamento': 'Cancelamento de Plano',
  'simulacao-cancelamento': 'Simulação de Cancelamento',
  'transferencia-credito': 'Transferência de Crédito (R$)',
  'transferencia-dias': 'Transferência de Dias',
  'trancamento': 'Lançamento de Trancamento',
  'trancamento-pago': 'Trancamento Pago R$ 150,00',
  'resgate-cheque': 'Resgate Cheque para Troca',
  'trocar-pagamento': 'Trocar Forma de Pagamento',
  'trocar-unidade': 'Trocar de Unidade',
  'retencao-credito': 'Retenção de Crédito para Novo Plano'
}


// Mapeia nomes dos motivos
const reasonNames: Record<string, string> = {
  'mudanca': 'Mudança de Cidade ou Bairro',
  'tempo': 'Falta de Tempo',
  'insatisfacao': 'Insatisfação',
  'saude': 'Problemas de Saúde',
  'financeiros': 'Problemas Financeiros',
  'outros': 'Outros'
}

// Tipagem do formulário
type FormData = {
  unidade: string
  procedimento: string
  motivo: string
  dataInicio?: string
  dataFim?: string
  matricula?: string
  nome: string
  whatsapp: string
  email: string
  detalhes?: string
  arquivo?: FileList
}

export default function Procedimentos() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  /** LGPD: nunca começa marcado — consentimento pré-marcado não é consentimento */
  const [consent, setConsent] = useState(false)
  const [arquivoSelecionado, setArquivoSelecionado] = useState<File | null>(null)
  
  const { register, handleSubmit, watch, formState: { errors }, reset, setValue, trigger } = useForm<FormData>()
  
  const procedimentoSelecionado = watch('procedimento')
  const mostrarDatas = procedimentoSelecionado?.includes('trancamento')

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
    })
  }

  // Substitua a função onSubmit por esta:
  async function onSubmit(data: FormData) {
    setIsSubmitting(true)
    setSubmitError(null)
  
    try {
      // Validações
      if (!data.unidade) {
        setSubmitError('Por favor, selecione uma unidade')
        return
      }
      if (!data.procedimento) {
        setSubmitError('Por favor, selecione um procedimento')
        return
      }
      if (!data.motivo) {
        setSubmitError('Por favor, selecione um motivo')
        return
      }
  
      // Processar arquivo se existir
      let anexoBase64 = ''
      let nomeArquivo = ''
      
      if (arquivoSelecionado) {
        // Validar tamanho (máximo 10MB)
        if (arquivoSelecionado.size > 10 * 1024 * 1024) {
          setSubmitError('Arquivo muito grande. Máximo 10MB.')
          return
        }
        
        // Validar tipo
        const tiposPermitidos = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
        if (!tiposPermitidos.includes(arquivoSelecionado.type)) {
          setSubmitError('Tipo de arquivo não permitido. Use PDF, JPG ou PNG.')
          return
        }
        
        try {
          anexoBase64 = await convertFileToBase64(arquivoSelecionado)
          nomeArquivo = arquivoSelecionado.name
        } catch (error) {
          setSubmitError('Erro ao processar o arquivo. Tente novamente.')
          return
        }
      }
  
      const unidadeNome = unitNames[data.unidade] || data.unidade
      const procedimentoNome = procedureNames[data.procedimento] || data.procedimento
      const motivoNome = reasonNames[data.motivo] || data.motivo

      /* O payload agora leva só os DADOS do formulário. Os códigos de unidade e
         procedimento vão junto porque é com eles que o servidor resolve quem
         recebe, qual template usa e qual link de assinatura envia. */
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          unidade_codigo: data.unidade,
          procedimento_codigo: data.procedimento,
          unidade: unidadeNome,
          procedimento: procedimentoNome,
          motivo: motivoNome,
          nome_cliente: data.nome,
          whatsapp: data.whatsapp,
          email_cliente: data.email,
          matricula: data.matricula || 'Não informado',
          detalhes: data.detalhes || 'Nenhum detalhe adicional',
          data_inicio: data.dataInicio || 'Não se aplica',
          data_fim: data.dataFim || 'Não se aplica',
          anexo: anexoBase64,
          nome_arquivo: nomeArquivo,
          [HONEYPOT_FIELD]: (data as any)[HONEYPOT_FIELD] ?? '',
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Erro ao enviar emails')
      }
  
      setIsSubmitted(true)
      setArquivoSelecionado(null) // Limpar arquivo selecionado
      reset()
      
    } catch (err) {
      console.error('Erro ao enviar:', err)
      setSubmitError(
        err instanceof Error 
          ? err.message 
          : 'Erro ao enviar solicitação. Tente novamente.'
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
          <h2 className="text-2xl font-bold text-flex-dark mb-4">Solicitação Enviada!</h2>
          <p className="text-flex-gray mb-6">
            Sua solicitação foi recebida com sucesso. Um comprovante foi enviado para seu e-mail e nossa equipe entrará em contato em breve.Confira o SPAM caso não receba o comprovante.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => setIsSubmitted(false)}
              className="btn btn-primary btn-block"
            >
              Fazer Nova Solicitação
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
              PROCEDIMENTOS 
            </h1>
            <p className="text-flex-light/80 text-lg">
              Solicite alterações no seu plano de forma rápida e segura
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="form-card glass-effect rounded-2xl p-8 backdrop-blur-lg border border-white/10 space-y-6"
          >
            <CustomSelect
              name="unidade"
              label="Unidade"
              required
              options={[
                { value: 'marista', label: 'Flex Fitness Marista' },
                { value: 'buena-vista', label: 'Flex Fitness Buena Vista' },
                { value: 'alphaville', label: 'Flex Fitness Alphaville' },
                { value: 'palmas', label: 'Flex Fitness Palmas' }
              ]}
              value={watch('unidade') || ''}
              onChange={(value) => setValue('unidade', value)}
              error={errors.unidade?.message}
              placeholder="Selecione a unidade"
            />

            <CustomSelect
              name="procedimento"
              label="Tipo de Procedimento"
              required
              options={[
                { value: 'cancelamento', label: 'Cancelamento de Plano' },
                { value: 'simulacao-cancelamento', label: 'Simulação de Cancelamento' },
                { value: 'transferencia-credito', label: 'Transferência de Crédito (R$)' },
                { value: 'transferencia-dias', label: 'Transferência de Dias' },
                { value: 'trancamento', label: 'Lançamento de Trancamento' },
                { value: 'trancamento-pago', label: 'Trancamento Pago R$ 150,00' },
                { value: 'resgate-cheque', label: 'Resgate Cheque para Troca' },
                { value: 'trocar-pagamento', label: 'Trocar Forma de Pagamento' },
                { value: 'trocar-unidade', label: 'Trocar de Unidade' },
                { value: 'retencao-credito', label: 'Retenção de Crédito para Novo Plano' }
              ]}
              value={watch('procedimento') || ''}
              onChange={(value) => setValue('procedimento', value)}
              error={errors.procedimento?.message}
              placeholder="Selecione o procedimento"
            />

            <CustomSelect
              name="motivo"
              label="Motivo"
              required
              options={[
                { value: 'mudanca', label: 'Mudança de Cidade ou Bairro' },
                { value: 'tempo', label: 'Falta de Tempo' },
                { value: 'insatisfacao', label: 'Insatisfação' },
                { value: 'saude', label: 'Problemas de Saúde' },
                { value: 'financeiros', label: 'Problemas Financeiros' },
                { value: 'outros', label: 'Outros' }
              ]}
              value={watch('motivo') || ''}
              onChange={(value) => setValue('motivo', value)}
              error={errors.motivo?.message}
              placeholder="Selecione o motivo"
            />

            {mostrarDatas && (
              <div
                className="grid md:grid-cols-2 gap-4"
              >
                <div>
                  <label className="block text-sm font-medium text-flex-light mb-2">
                    Data Início Trancamento
                  </label>
                  <input
                    type="date"
                    {...register('dataInicio')}
                    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light focus:ring-2 focus:ring-flex-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-flex-light mb-2">
                    Data Fim Trancamento
                  </label>
                  <input
                    type="date"
                    {...register('dataFim')}
                    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light focus:ring-2 focus:ring-flex-primary focus:border-transparent"
                  />
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-flex-light mb-2">
                  Matrícula (se souber)
                </label>
                <input
                  {...register('matricula')}
                  placeholder="Número da matrícula"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-flex-light mb-2">
                  Nome Completo *
                </label>
                <input
                  {...register('nome', { required: 'Nome é obrigatório' })}
                  placeholder="Seu nome completo"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-primary focus:border-transparent"
                />
                {errors.nome && (
                  <p className="text-red-400 text-sm mt-1">{errors.nome.message}</p>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-flex-light mb-2">
                  WhatsApp *
                </label>
                <input
                  {...register('whatsapp', { required: 'WhatsApp é obrigatório' })}
                  placeholder="(62) 99999-9999"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-primary focus:border-transparent"
                />
                {errors.whatsapp && (
                  <p className="text-red-400 text-sm mt-1">{errors.whatsapp.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-flex-light mb-2">
                  E-mail para Comprovante *
                </label>
                <input
                  type="email"
                  {...register('email', { 
                    required: 'E-mail é obrigatório',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'E-mail inválido'
                    }
                  })}
                  placeholder="seu@email.com"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-primary focus:border-transparent"
                />
                {errors.email && (
                  <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-flex-light mb-2">
                Detalhes Adicionais
              </label>
              <textarea
                {...register('detalhes')}
                rows={4}
                placeholder="Informe detalhes importantes sobre sua solicitação..."
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-flex-light placeholder:text-flex-light/50 focus:ring-2 focus:ring-flex-primary focus:border-transparent resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-flex-light mb-2">
                Anexar Documento (Opcional)
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  id="arquivo"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      setArquivoSelecionado(file)
                    }
                  }}
                />
                <label
                  htmlFor="arquivo"
                  className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-flex-primary/50 transition-colors"
                >
                  <div className="text-center">
                    <HiUpload className="mx-auto text-3xl text-flex-light/50 mb-2" />
                    {arquivoSelecionado ? (
                      <div>
                        <p className="text-flex-light text-sm font-medium">
                          {arquivoSelecionado.name}
                        </p>
                        <p className="text-flex-light/50 text-xs mt-1">
                          {(arquivoSelecionado.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault()
                            setArquivoSelecionado(null)
                            // Reset input
                            const input = document.getElementById('arquivo') as HTMLInputElement
                            if (input) input.value = ''
                          }}
                          className="text-red-400 text-xs mt-2 hover:text-red-300"
                        >
                          Remover arquivo
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="text-flex-light/70 text-sm">
                          Clique para anexar um arquivo
                        </p>
                        <p className="text-flex-light/50 text-xs mt-1">
                          PDF, JPG, PNG até 10MB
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
              purpose="registrar e responder minha solicitação"
            />

            <button
              type="submit"
              disabled={isSubmitting || !consent}
              className="w-full py-4 rounded-lg font-medium text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Enviando...
                </div>
              ) : (
                'Enviar Solicitação'
              )}
            </button>

            <p className="text-center text-flex-light/60 text-sm">
              Sua solicitação será analisada pela nossa equipe.
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
