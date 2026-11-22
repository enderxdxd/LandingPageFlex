import type { Metadata } from 'next'
import LegalPage from '@/components/legal/LegalPage'
import PrintButton from '@/components/legal/PrintButton'

export const metadata: Metadata = {
  title: 'Normas de Utilização Flex Academia',
  description: 'Regras de uso das unidades Flex Fitness Center.',
}

export default function NormasUtilizacaoPage() {
  return (
    <LegalPage title="Normas de Utilização Flex Academia" current="/normas-utilizacao" actions={<PrintButton />}>
      <p>
        Ao aderir a qualquer contrato de utilização da Flex Academia, você concorda com a observância das seguintes normas:
      </p>

      <ol className="legal-rules">
        <li>
          <p>
            É expressamente proibida qualquer conduta do usuário dos serviços que não esteja de acordo com o objeto deste instrumento, que seja contrária à moral e aos bons costumes ou que, por qualquer forma, cause perturbação ao ambiente da Flex Academia, aos funcionários ou frequentadores, como, exemplificativamente:
          </p>
          <ul>
            <li>a) a comercialização de produtos ou serviços nas dependências da FLEX ACADEMIA;</li>
            <li>b) o uso inadequado ou impróprio dos equipamentos;</li>
            <li>c) não repor os pesos utilizados nos respectivos locais;</li>
            <li>d) soltar ou bater os pesos no chão, gritar, ou utilizar palavras de baixo calão etc.;</li>
            <li>e) atitudes agressivas com outros clientes ou com funcionários da FLEX ACADEMIA;</li>
            <li>f) uso de roupas e calçados inadequados a prática de atividades físicas;</li>
            <li>g) permanecer sentado nos equipamentos enquanto não estiver treinando sendo obrigatório o revezamento com outros alunos;</li>
            <li>h) comer na área de treinamento;</li>
            <li>i) treinar descalço;</li>
          </ul>
        </li>
        <li>
          <p>
            O usuário dos serviços que cometer qualquer atitude, ofensa, agressão física e demais atos que infrinjam a Lei e/ou que resultem em prejuízo para a FLEX ACADEMIA, deverá ressarcir a mesma.
          </p>
        </li>
        <li>
          <p>
            É vedada a entrada e a circulação de animais na FLEX ACADEMIA.
          </p>
        </li>
        <li>
          <p>
            Não é permitido circular pela FLEX ACADEMIA sem camisa ou camiseta.
          </p>
        </li>
        <li>
          <p>
            Não é permitido fumar ou ingerir bebida alcoólica no interior da FLEX ACADEMIA.
          </p>
        </li>
        <li>
          <p>
            É terminantemente proibido o ingresso de pessoas portando armas de fogo no interior da FLEX ACADEMIA.
          </p>
        </li>
        <li>
          <p>
            Não é permitido filmar ou fotografar no interior da FLEX ACADEMIA, salvo mediante autorização expressa da Direção.
          </p>
        </li>
        <li>
          <p>
            Filmagem usando tripé ou qualquer outro meio que atrapalhe ou gere reclamações de outros alunos.
          </p>
        </li>
        <li>
          <p>
            Somente é permitido o uso de celular no interior da FLEX ACADEMIA no modo silencioso/vibratório.
          </p>
        </li>
        <li>
          <p>
            Os boxes/cabines de banho localizados no interior dos vestiários são de uso individual.
          </p>
        </li>
        <li>
          <p>
            O usuário dos serviços deve utilizar adequadamente os serviços, equipamentos e bens da FLEX ACADEMIA, ficando obrigado a reparar quaisquer danos por ele causados a equipamentos, funcionários e/ou terceiros, podendo ter as suas a atividades suspensas até a efetiva reparação do dano.
          </p>
        </li>
        <li>
          <p>
            É proibida a utilização das partes comuns da FLEX ACADEMIA, inclusive estacionamento, para a distribuição de propostas comerciais, folhetos, peças promocionais, cupons e expedientes deste gênero. São igualmente vedados eventos públicos, demonstração com mercadorias, propaganda com cartazes ou atividades de vendedores ambulantes, anunciadores, aliciadores em geral, rifas e/ou qualquer tipo de angariação de recursos financeiros, seja qual for a natureza ou produto, salvo se com autorização prévia e escrita da FLEX ACADEMIA.
          </p>
        </li>
        <li>
          <p>
            O usuário dos serviços que praticar, no interior da academia, atos de agressão física, ameaça, venda de substâncias ilícitas, roubo, furto e outros que configurem ilícitos penais, bem como atos cuja gravidade justifique tal medida, a critério da FLEX ACADEMIA, estará sujeito à rescisão imediata e permanente do contrato, sem prejuízo das penalidades contratuais aplicáveis e do ressarcimento de perdas e danos.
          </p>
        </li>
        <li>
          <p>
            O usuário inadimplente com cheque(s) devolvido(s) não poderá em hipótese alguma fazer o pagamento com outro cheque, devendo ser quitado imediatamente.
          </p>
        </li>
        <li>
          <p>
            Usuários com histórico de devolução de cheques não poderão ter o plano renovado com a forma de pagamento cheque. Sendo aceito apenas cartão de crédito ou pagamento a vista.
          </p>
        </li>
        <li>
          <p>
            O usuário dos serviços que mantiver condutas em desacordo com as obrigações do contrato e deste instrumento, não abrangidas pelo item, supra, estará sujeito a advertência verbal e, no caso de reincidência, à rescisão imediata e permanente do contrato, sem prejuízo das penalidades contratuais aplicáveis e do ressarcimento de perdas e danos.
          </p>
        </li>
        <li>
          <p>
            Na hipótese de haver espera para utilização dos aparelhos ergométricos, deverá ser respeitada a utilização máxima de 30 (trinta) minutos por usuário.
          </p>
        </li>
        <li>
          <p>
            A FLEX ACADEMIA poderá permitir a atuação de personal trainers contratados pelos usuários dos serviços, desde que devidamente cadastrados junto à FLEX ACADEMIA.
          </p>
        </li>
        <li>
          <p>
            A utilização de guarda-volumes, se disponível, não implica dever de guarda da FLEX ACADEMIA, exceto nas hipóteses ora previstas, sendo vedado ao usuário dos serviços deixar seus pertences nos vestiários após a sua saída da FLEX. O usuário reconhece que a FLEX ACADEMIA poderá abrir o guarda-volumes ao final do dia e recolher os bens deixados, mantendo-os sob sua guarda pelo prazo de 30 dias. Decorrido este prazo, a FLEX ACADEMIA utilizará todos os procedimentos legais para liberação do dever de guarda.
          </p>
        </li>
        <li>
          <p>
            Para a utilização dos armários, se disponíveis, o usuário dos serviços, por questões de sua própria segurança e inviolabilidade do armário, deverá utilizar cadeado de sua propriedade, do tipo recomendado pela FLEX ACADEMIA, devendo ser consultada a unidade respectiva. Fica a FLEX ACADEMIA isenta de qualquer responsabilidade caso tal procedimento não seja obedecido (utilização de outro tipo de material para fechamento do armário).
          </p>
        </li>
        <li>
          <p>
            A FLEX ACADEMIA funcionará durante os 12 (doze) meses do ano nos horários divulgados no website e na recepção de cada unidade. As unidades fecham nos feriados memoráveis federais, estaduais e municipais, caso em que não caberá ao usuário dos serviços extensão do prazo contratual.
          </p>
        </li>
        <li>
          <p>
            As normas constantes dos avisos e orientações afixados no interior das instalações da FLEX ACADEMIA, que não estiverem contempladas neste instrumento, passam a fazer parte integrante do mesmo, sendo certo que o seu não cumprimento poderá acarretar na rescisão antecipada ou a não renovação do mesmo.
          </p>
        </li>
        <li>
          <p>
            Toda e qualquer sugestão, reclamação ou alteração deverá ser encaminhada, por escrito, à Administração, que analisará cada caso conforme critérios estabelecidos pela Direção.
          </p>
        </li>
        <li>
          <p>
          Penalidades pelo Descumprimento das Normas.
          O não cumprimento das normas de utilização da FLEX FITNESS CENTER poderá acarretar sanções como advertência verbal, advertência por escrito, suspensão temporária das atividades e, em casos de reincidência ou infrações graves, a aplicação de multa no valor correspondente a 10% (dez por cento) do salário mínimo vigente, além da possibilidade de rescisão imediata e permanente do contrato, sem prejuízo da cobrança de eventuais perdas e danos.
          </p>
        </li>
        <li>
          <p>
            Nas unidades dotadas de fechaduras eletrônicas, o aluno é responsável pela criação de sua senha e pelo devido trancamento do compartimento. A negligência no uso desse dispositivo autoriza a Flex a remover e guardar os pertences ali encontrados para garantir a integridade dos mesmos.
          </p>
        </li>
        <li>
          <p>
            Os casos omissos neste regulamento deverão ser analisados pela Direção.
          </p>
        </li>
      </ol>
    </LegalPage>
  )
}
