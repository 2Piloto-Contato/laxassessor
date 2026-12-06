# Laxassessor

Gestor financeiro por voz. Você toca no **Lax** (uma gosminha verde), fala o que gastou, e ele anota e organiza tudo numa planilha por categoria.

> "Gastei 20 reais numa barrinha de whey" → R$ 20,00 · Saúde › Suplementos

## Como usar no celular
- **Android:** abra o link no Chrome, toque no Lax e permita o microfone. Para instalar: menu ⋮ → *Adicionar à tela inicial*.
- **iPhone:** abra no Safari (com Siri/Ditado ativado nos Ajustes).

## Arquivos
| Arquivo | O que faz |
|---|---|
| `index.html` | Telas do app: início com o Lax e a planilha editável |
| `parser.js` | O "cérebro": entende frases em português (valor, tipo, categoria, data) |
| `lax3d.js` | Lax 3D interativo (Three.js) com física de geleia |
| `laxsvg.js` | Lax 2D com reações animadas (GSAP); usado na planilha e como reserva |
| `manifest.json`, `icon-*.png` | Permitem instalar como app |
| `art/` | Arte renderizada no Blender: Lax transparente, ícone, splash e post |
| `blender/lax.py` | Modelo e render do Lax no Blender (`pip install bpy`, depois `python3 blender/lax.py art 160`) |
| `blender/compose.js` | Monta ícone, splash e post a partir do render (Playwright) |

Por enquanto os dados ficam salvos só no navegador do aparelho.

## Voz de IA

A opção "Voz de IA, mais humana" usa o [Piper](https://github.com/rhasspy/piper) (licença MIT) com a voz pt-BR "Faber",
rodando no próprio aparelho via ONNX Runtime Web. Na primeira vez baixa ~80 MB (modelo do Hugging Face + motor), que ficam em cache.

## Testes do entendimento de fala

O arquivo `tests/frases.json` guarda frases reais e o que o Lax deve entender de cada uma (valor, categoria, descrição, data, conta).
Para rodar:

```
node tests/run.js        # mostra só o que falhou
node tests/run.js -v     # mostra tudo
```

As frases que o app guarda em Ajustes › "Ajudar a melhorar o Lax" (correções, itens tirados ou apagados) viram novos casos aqui.
