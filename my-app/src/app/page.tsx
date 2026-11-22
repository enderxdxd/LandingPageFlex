/**
 * Home — o redesenho "nocturne".
 *
 * A abertura é UMA tela. Os dois capítulos fixados (380vh + 280vh de rolagem
 * sequestrada) foram removidos: prendiam o visitante por seis telas antes da
 * primeira informação útil. O átrio entrega marca, estado da rede e as quatro
 * unidades de uma vez, e o conteúdo começa em seguida.
 *
 * Tudo abaixo vive dentro de `.nocturne`, que é o escopo dos tokens em
 * globals.css. Sem esse wrapper, nenhuma das regras do redesenho se aplica.
 *
 * A ordem das seções e o passo do gradiente de costura (--seam-lift, por id em
 * globals.css) são a mesma coisa: a página clareia conforme desce. Reordenar
 * seções aqui sem mexer nos lifts quebra a rampa.
 */

import Hero from '@/components/home/Hero'
import Unidades from '@/components/home/Unidades'
import Horarios from '@/components/home/Horarios'
import Estrutura from '@/components/home/Estrutura'
import Modalidades from '@/components/home/Modalidades'
import Equipamentos from '@/components/home/Equipamentos'
import Galeria from '@/components/home/Galeria'
import Rede from '@/components/home/Rede'
import Localizacao from '@/components/home/Localizacao'
import FinalCTA from '@/components/home/FinalCTA'

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* a única transição entre #0b0c14 e o chão da página */}
      <div className="stage-bridge" />

      {/* Informação primeiro: quem são as unidades e quando abrem. São as duas
          perguntas de quem chega pelo celular, e antes ficavam atrás de duas
          telas de história da marca. */}
      <Unidades />
      <Horarios />

      <Estrutura />
      {/* estrutura diz o que existe; modalidades, o que acontece nela */}
      <Modalidades />
      <Equipamentos />
      <Galeria />

      {/* A história da rede fecha a página em vez de abri-la: é contexto para
          quem ficou, não pedágio para quem veio consultar um horário. */}
      <Rede />

      {/* só no desktop — no celular os cartões de unidade já carregam endereço
          e "Como chegar", e repetir o seletor custava 1,4 tela */}
      <Localizacao />
      <FinalCTA />
    </>
  )
}
