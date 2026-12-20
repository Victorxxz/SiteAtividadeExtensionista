# Equilíbrio Mental — versão ampliada

Aplicação web responsiva para a Atividade Extensionista II de ADS.

## Arquivos
- `index.html`: estrutura das páginas.
- `style.css`: identidade visual e responsividade.
- `script.js`: funcionalidades e integração do formulário.
- `config.js`: URL e chave pública do Supabase.
- `supabase_setup.sql`: tabela e política de segurança do banco.

## Funcionalidades
- Registro de humor, histórico e calendário mensal.
- Metas pessoais de autocuidado com checklist.
- Exercício de respiração com temporizador.
- Biblioteca de conteúdos educativos.
- Informações sobre rede de apoio.
- Formulário de feedback com avaliação por estrelas.
- Layout responsivo para celular, tablet e computador.

## Consultar feedbacks
No painel Supabase, abra Table Editor > `feedbacks`. O painel autenticado permite ao responsável pelo projeto consultar as avaliações. A página pública não lista nem expõe os feedbacks.

## Privacidade e limites
- Os registros de humor e metas são guardados somente no `localStorage` do navegador do participante. Não são enviados ao Supabase.
- O formulário envia nome opcional, nota, respostas sobre facilidade/utilidade, comentário e data/hora automática.
- A tabela não tem política pública de leitura. Visitantes podem inserir, mas não ler, alterar ou apagar feedbacks.
- O formulário não solicita diagnóstico, telefone, endereço ou relato íntimo. Não solicite dados pessoais sensíveis.
- Para uma aplicação acadêmica, explique aos participantes a finalidade da coleta e obtenha consentimento antes do envio. Defina com seu orientador por quanto tempo manter os feedbacks e quando apagá-los.
- Não é uma ferramenta de diagnóstico ou tratamento e não substitui profissionais ou serviços de emergência.
