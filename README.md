# HT · HORA TRABALHADA

Sistema web de controle de ponto para prestadores de serviço e freelancers. Você lança os horários de cada dia, vincula o lançamento a uma **empresa parceira** com valor da hora cadastrado, monta um relatório por período e gera um **PDF** estilizado para enviar à empresa. O cálculo de quanto deve receber fica só na tela.

A interface está em português do Brasil. Datas aparecem como `dd/mm/aaaa`, horas como `HH:MM` e valores em reais (R$).

## Como abrir

Para a sincronização entre aparelhos, inicie o servidor do app:

```bash
npm install
npm start
```

Depois acesse `http://localhost:8090`. Abrir só o `index.html` salva neste navegador, sem enviar para a nuvem.

Depois acesse `http://localhost:8080`.

O service worker e a instalação como app funcionam melhor por servidor local ou HTTPS. O salvamento no navegador funciona mesmo abrindo o arquivo direto.

### Publicar no GitHub Pages

1. No repositório, abra **Settings → Pages**.
2. Em **Source**, escolha **Deploy from a branch**.
3. Selecione a branch `main` e a pasta `/ (root)`.
4. Abra o link gerado no celular e use **Adicionar à tela de início** para instalar o app.

Os dados são salvos neste aparelho e também na nuvem do app publicado. Depois de lançar no computador, abra o mesmo endereço no celular para ver os mesmos pontos, empresas e contatos. O backup em JSON continua disponível.

## Tela de Início

Ao abrir o app, a primeira tela é sempre o **Início**.

1. O relógio mostra a hora de Brasília, com segundos, e o dia da semana com a data.
2. A mensagem de força e reconhecimento muda a cada 5 minutos. Há centenas de mensagens salvas no próprio app.
3. No centro, em branco e com luz, aparece uma palavra de Deus. Ela também muda a cada 5 minutos.
4. Abaixo fica a frase **Bom Trabalho, Pai**, com destaque em **Pai**.
5. O resumo do dia mostra as horas de hoje, a empresa e se o ponto está aberto.
6. Os botões **Cheguei**, **Saí para o almoço**, **Voltei** e **Encerrei** gravam o horário de Brasília na hora.
7. O botão **Registrar ponto** leva ao calendário. As outras abas continuam na navegação.

## Aba 1 — Registrar Ponto

1. Confira os cartões de horas de hoje, horas do mês e quantidade de empresas.
2. Navegue o calendário com as setas. **Ir para hoje** volta ao mês atual e **Lançar hoje** abre o dia de hoje.
3. Toque em um dia. No celular abre um painel inferior; no computador, uma janela central. Os atalhos **Comercial 8h–17h**, **Só manhã** e **Só tarde** preenchem os horários. **Copiar último dia** repete os lançamentos do dia mais recente que já tenha registro.
4. Informe a **Empresa / Serviço**: escolha um parceiro cadastrado ou digite um nome livre.
5. Preencha:
   - Ponto de Entrada
   - Ponto de Saída para o Almoço (opcional)
   - Ponto de Retorno do Almoço (obrigatório se houver saída para o almoço)
   - Ponto de Saída
6. A prévia mostra as horas calculadas enquanto você digita.
7. **Salvar Registro** só fica ativo quando entrada, saída e empresa estão válidos.
8. Use **Adicionar outro registro** para lançar mais de uma jornada no mesmo dia.
9. Em cada cartão do dia, **Editar** reabre o formulário e **Excluir** pede confirmação. Depois de excluir, **Desfazer** recupera o registro por alguns segundos.
10. Se fechar o painel com um formulário ainda não salvo, o app pede confirmação. Horários que se cruzam no mesmo dia também pedem confirmação antes de salvar.

### Cálculo das horas

- Com intervalo completo: `(saída do almoço − entrada) + (saída − retorno)`.
- Sem intervalo: `saída − entrada`.
- A entrada precisa ser antes da saída. A saída do almoço precisa ser antes do retorno, e o retorno antes da saída final.
- As horas aparecem como `XhYY` e também em decimal (`X,XX h`).

## Aba 2 — Empresas Parceiras

1. Cadastre o **nome**, o **valor da hora** em reais e se o vínculo é **contrato** ou **autônomo**.
2. A lista mostra o valor formatado e o selo verde **Contrato** ou âmbar **Autônomo**.
3. **Editar** reutiliza o formulário. **Excluir** pede confirmação e mantém os lançamentos já feitos no histórico.
4. Os nomes cadastrados alimentam a lista da aba Registrar Ponto e o seletor de ganhos do Relatório.

## Aba 3 — Contatos

1. Cada contratante cadastrado aparece com um campo de WhatsApp.
2. Informe o número com DDD, por exemplo `(11) 99999-9999`. O número é salvo na hora.
3. O botão **WhatsApp** abre a conversa dessa pessoa. Sem número válido, o botão fica desativado.
4. Os dias, pontos, empresas e telefones ficam gravados neste aparelho. Se o armazenamento principal falhar, o app tenta recuperar a última cópia salva.

## Aba 4 — Relatório

1. O período padrão vai do primeiro dia do mês até hoje. A data **De** precisa ser menor ou igual a **Até**. Os atalhos **Este mês**, **Mês passado** e **Últimos 7 dias** preenchem o período. O intervalo escolhido também aparece em `dd/mm/aaaa`.
2. No topo da aba, confira o período, o total de horas e digite o **Nome a Enviar**. Esse texto vira o nome do PDF. Se ficar em branco, o arquivo usa as datas do período. Caracteres `\ / : * ? " < > |` são trocados por hífen.
3. **Gerar PDF** cria a tabela pronta para o contratante: uma linha por dia, com entrada, saída de almoço, retorno, saída e total de horas. O cálculo de valores não entra no arquivo. **Enviar PDF no WhatsApp** abre o compartilhamento do celular; se o aparelho não permitir, o arquivo é baixado para anexar na conversa.
4. Os cartões mostram dias lançados, total de horas, horas em decimal e a previsão de valor.
5. A tabela lista cada batida, com subtotal por dia e **TOTAL GERAL**. Sem registros no período, aparece uma mensagem de estado vazio. O filtro de empresa vale para os totais, a tabela e o PDF.
6. Abaixo da tabela, escolha um parceiro ou **Todos os parceiros** para ver horas × valor da hora e o detalhe por dia. Serviços sem valor cadastrado aparecem com as horas, sem valor a receber.
7. Em **Gerenciar dados**:
   - **Baixar backup (JSON)** salva parceiros e lançamentos. No celular, **Compartilhar backup** envia o mesmo arquivo quando o aparelho permite.
   - **Restaurar backup** lê um arquivo JSON local e substitui os dados atuais, após confirmação.
   - **Zerar todos os dados** exige duas confirmações.

Se houver dados e o último backup estiver desatualizado, ou tiver mais de 1 dia, o app mostra um aviso para baixar uma cópia.

No calendário, cada dia com lançamento mostra as horas e a cor da empresa. Feriados nacionais e pontos facultativos aparecem em todos os anos. Se houver horas em um feriado, o app avisa e recomenda cobrar adicional.

Em **Relatório → Gerenciar dados**, você pode criar um código de 4 a 8 números. Com o código salvo, o app pede esse código ao abrir. Se esquecer, **Esqueci o código** remove o código e mantém os pontos.

## Arquivos

```
index.html              App completo (tela, estilos e lógica)
vendor/jspdf.umd.min.js Biblioteca local para gerar o PDF
manifest.json           Instalação como PWA
sw.js                   Cache offline básico
icon.svg                Ícone do app
icon-192.png            Ícone para a tela do celular
icon-512.png            Ícone grande
apple-touch-icon.png    Ícone do iPhone
README.md               Este guia
```

A persistência usa a chave `ht_hora_trabalhada_v1` com este formato:

```json
{
  "partners": [{ "id": "...", "name": "...", "rate": 35, "contract": true, "phone": "11999999999" }],
  "days": {
    "2026-12-01": {
      "blocks": [{
        "id": "...",
        "partnerId": "...",
        "partnerName": "...",
        "times": { "entrada": "08:00", "saidaAlm": "12:00", "retorno": "13:00", "saida": "17:00" },
        "note": ""
      }]
    }
  }
}
```

## Próximos passos possíveis

A estrutura atual deixa espaço para evoluções sem backend nesta fase:

- Fatura em PDF por parceiro
- Sincronização em nuvem
- Cronômetro de início e fim
- Arredondamento de minutos
- Exportação separada por parceiro
