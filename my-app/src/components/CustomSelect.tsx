'use client'

/**
 * O seletor dos formulários — `<select>` nativo, de propósito.
 *
 * Cada formulário tinha a sua cópia de um menu desenhado à mão: uma lista
 * branca que abria por cima da página, com destaque amarelo (aula
 * experimental, sugestões) ou roxo (trabalhe aqui), sem rótulo ligado ao
 * campo, sem estado aberto/fechado para o leitor de tela e sem teclado. No
 * celular, de onde vem quase todo o acesso, o nativo abre o seletor do
 * próprio sistema: maior, rolável, com o polegar. O visual do campo fechado é
 * o mesmo dos outros inputs; a lista aberta é a do aparelho.
 */

import { useId } from 'react'

interface Option {
  value: string
  label: string
}

interface CustomSelectProps {
  options: Option[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  error?: string
  required?: boolean
  label?: string
  name?: string
}

export default function CustomSelect({
  options,
  value,
  onChange,
  placeholder = 'Selecione uma opção',
  error,
  required = false,
  label,
  name,
}: CustomSelectProps) {
  const id = useId()
  const errorId = `${id}-erro`

  return (
    <div className="custom-select">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-flex-light mb-2">
          {label} {required && <span className="text-red-400">*</span>}
        </label>
      )}

      <div className="custom-select-field">
        {/* sem o atributo `required`: a validação é do react-hook-form, e o
            balão nativo do navegador apareceria antes da mensagem do site */}
        <select
          id={id}
          name={name}
          value={value}
          onChange={event => onChange(event.target.value)}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          data-empty={value ? undefined : 'true'}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <svg
          className="custom-select-chevron"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </div>

      {error && (
        <p id={errorId} role="alert" className="text-red-400 text-sm mt-1">
          {error}
        </p>
      )}
    </div>
  )
}
