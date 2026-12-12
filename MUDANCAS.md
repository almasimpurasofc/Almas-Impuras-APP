# Registro de mudanças (para as duas contas do Claude)

O dono usa duas contas do Claude neste projeto (APP e TCG). Toda mudança feita
no APP ou no TCG é anotada aqui, a mais nova no topo, para a outra conta saber
o que mudou sem ler o histórico inteiro do git.

O TCG (`almasimpurasofc/Almas-Impuras-TCG`) tem um arquivo `MUDANCAS.md` igual.
A mudança vai para o arquivo do repositório que foi alterado. Se mexer nos dois, anote nos dois.

## Como anotar
- Data (AAAA-MM-DD), conta/sessão e branch.
- O que mudou e por quê, em poucas linhas, com os arquivos principais.
- O que ficou pendente ou a confirmar com o dono.
- Ao começar, leia as entradas desde a sua última anotação.

---

## 2026-12-12 · Claude (conta Pro) · branch `claude/fervent-maxwell-m8e15q`
- Criados `CLAUDE.md` e este arquivo. Nenhuma mudança no `index.html`.
- Li o livro da 2ª edição (78 p.) e a ficha 2e V1.1 (PDF com campos e cálculos automáticos).
  O que a ficha calcula sozinha:
  - modificador = (valor − 10) ÷ 2, arredondado para baixo; o valor temporário substitui o normal;
  - BBA = soma das tabelas das classes;
  - salvaguardas fracionadas por classe (Alta = nível/2 + 2, Média = 3/8 × nível + 1, Ruim = nível/3);
    os bônus fixos (+2 da Alta, +1 da Média) contam só uma vez na multiclasse;
  - perícias de classe marcadas sozinhas; total = atributo + graduações + outros (+2 se for de classe e tiver 1+ graduação);
  - graduações = nível × (graduações da classe + Int);
  - CD das magias = 10 + categoria (Comum 1 … Divina 5) + modificador + outros.
- Diferenças entre o livro e a ficha (a confirmar com o dono):
  - CD das magias: no livro é 8 + Bônus de Proficiência + mod + categoria.
  - Ataque mágico: no livro é Bônus de Proficiência + mod; na ficha é BBA + atributo.
  - Samurai: o livro dá 2 + Int graduações por nível; a ficha usa 3.
  - "Profana" existe na ficha mas não é definida no livro.
- Lacunas do livro:
  - não traz a tabela do Bônus de Proficiência, a geração de atributos nem a lista de perícias
    (o capítulo de perícias só descreve Furtividade);
  - "Pontos de Alma" aparece sem explicação;
  - Caçador: 10 PV no 1º nível com d8 de vida (parece erro).
