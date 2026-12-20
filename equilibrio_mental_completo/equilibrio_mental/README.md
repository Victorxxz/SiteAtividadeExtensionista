# Equilíbrio Mental — versão ampliada

Aplicação web responsiva para a Atividade Extensionista II de ADS.

## Arquivos
- `index.html`: estrutura das páginas.
- `style.css`: identidade visual e responsividade.
- `script.js`: funcionalidades e integração do formulário.
- `config.js`: URL e chave pública do Supabase.
- `supabase_setup.sql`: tabela e política de segurança do banco.

## Como abrir localmente
1. Extraia a pasta.
2. Abra `index.html` no navegador.
3. Para testar a integração online, publique os arquivos em um host HTTPS (por exemplo, GitHub Pages) depois de configurar o Supabase.

## Funcionalidades
- Registro de humor, histórico e calendário mensal.
- Metas pessoais de autocuidado com checklist.
- Exercício de respiração com temporizador.
- Biblioteca de conteúdos educativos.
- Informações sobre rede de apoio.
- Formulário de feedback com avaliação por estrelas.
- Layout responsivo para celular, tablet e computador.

## Configurar o banco online de feedbacks (Supabase)
1. Crie uma conta em https://supabase.com/ e um projeto.
2. No painel do projeto, abra SQL Editor, cole o conteúdo de `supabase_setup.sql` e execute.
3. Em Project Settings / API (ou Connect), copie a Project URL e a chave pública (publishable/anon).
4. Abra `config.js` e preencha:
   ```js
   window.SUPABASE_URL = "https://SEU-PROJETO.supabase.co";
   window.SUPABASE_ANON_KEY = "SUA_CHAVE_PUBLICA";
   ```
5. Salve e publique novamente os arquivos.
6. Faça um envio de teste. Confirme no Table Editor, tabela `feedbacks`, se a resposta e `created_at` foram gravados.

**Nunca use a chave `service_role` no navegador.** A chave pública é própria para uso no front-end quando as políticas RLS estão configuradas corretamente.

## Consultar feedbacks
No painel Supabase, abra Table Editor > `feedbacks`. O painel autenticado permite ao responsável pelo projeto consultar as avaliações. A página pública não lista nem expõe os feedbacks.

## Privacidade e limites
- Os registros de humor e metas são guardados somente no `localStorage` do navegador do participante. Não são enviados ao Supabase.
- O formulário envia nome opcional, nota, respostas sobre facilidade/utilidade, comentário e data/hora automática.
- A tabela não tem política pública de leitura. Visitantes podem inserir, mas não ler, alterar ou apagar feedbacks.
- O formulário não solicita diagnóstico, telefone, endereço ou relato íntimo. Não solicite dados pessoais sensíveis.
- Para uma aplicação acadêmica, explique aos participantes a finalidade da coleta e obtenha consentimento antes do envio. Defina com seu orientador por quanto tempo manter os feedbacks e quando apagá-los.
- Não é uma ferramenta de diagnóstico ou tratamento e não substitui profissionais ou serviços de emergência.

## Antes de entregar à UNINTER
- Teste em diferentes tamanhos de tela e navegadores.
- Configure e valide o Supabase.
- Faça um teste de feedback e confira a linha no banco.
- Convide participantes voluntários e guarde evidências reais, com consentimento.
- Não declare que o banco está ativo antes de concluir a configuração e o teste.
