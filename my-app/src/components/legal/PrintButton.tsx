'use client'

/**
 * Imprimir e "salvar em PDF" são o mesmo diálogo do navegador — as páginas de
 * normas tinham dois botões chamando a mesma função.
 */
export default function PrintButton() {
  return (
    <button className="btn btn-secondary" type="button" onClick={() => window.print()}>
      Imprimir ou salvar em PDF
    </button>
  )
}
