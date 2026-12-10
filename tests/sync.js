// node tests/sync.js : testa a criptografia e a junção de dados da sincronização
const S = require("../laxsync.js");
let ok = 0, bad = 0;
const t = (name, c) => { if (c) ok++; else { bad++; console.log("FALHOU:", name) } };
(async () => {
  const code = S.newCode();
  t("código válido", S.valid(code) && /^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/.test(code));
  t("código com espaço e minúscula", S.valid(code.toLowerCase().replace(/-/g, " ")));
  t("código inválido", !S.valid("abc"));
  t("id é hash", /^[0-9a-f]{64}$/.test(await S.idOf(code)) && (await S.idOf(code)) == (await S.idOf(code.toLowerCase())));
  const box = await S.seal(code, { a: [1, 2, "ção"] });
  t("pacote não mostra o texto", !JSON.stringify(box).includes("ção"));
  t("abre de volta", JSON.stringify(await S.open(code, box)) == JSON.stringify({ a: [1, 2, "ção"] }));
  let failed = false; try { await S.open(S.newCode(), box) } catch (e) { failed = true }
  t("código errado não abre", failed);

  const it = (id, val, data = "2026-12-01") => ({ id, val, data, desc: "x" });
  const L = { mod: { "lax.items": 100, "lax.goals": 50 }, data: { "lax.items": JSON.stringify([it(1, 10), it(2, 20), it(3, 30)]), "lax.goals": "[\"local\"]", "lax.del": JSON.stringify([[9, 90]]) } };
  const R = { mod: { "lax.items": 200, "lax.goals": 40 }, data: { "lax.items": JSON.stringify([it(1, 11), it(2, 20), it(4, 40), it(9, 90)]), "lax.goals": "[\"remoto\"]", "lax.del": JSON.stringify([[3, 150]]) } };
  const M = S.merge(L, R), items = JSON.parse(M.data["lax.items"]);
  const ids = items.map(x => x.id).sort();
  t("soma lançamentos dos dois", ids.join() == "1,2,4");
  t("apagado aqui não volta (9) e apagado lá some (3)", !ids.includes(9) && !ids.includes(3));
  t("mesmo lançamento: vale o lado mais novo", items.find(x => x.id == 1).val == 11);
  t("outras chaves: vale a mais nova", M.data["lax.goals"] == "[\"local\"]");
  t("chave só do outro lado entra", S.merge({ mod: {}, data: {} }, { mod: { "lax.recs": 5 }, data: { "lax.recs": "[1]" } }).data["lax.recs"] == "[1]");
  t("chave fora da lista não sincroniza", !("lax.pin" in S.merge({ mod: {}, data: { "lax.pin": "x" } }, { mod: {}, data: {} }).data));
  // cada lançamento vale pela última mudança (mt)
  const J = x => JSON.stringify(x), itm = (o) => JSON.parse(o.data["lax.items"]);
  const U = S.merge({ mod: { "lax.items": 1 }, data: { "lax.items": J([{ id: "u1", val: 5, data: "2026-12-01", mt: 200 }]), "lax.del": "[]" } }, { mod: { "lax.items": 2 }, data: { "lax.items": "[]", "lax.del": J([["u1", 100]]) } });
  t("Desfazer depois de sincronizar: o lançamento volta e fica", itm(U).length == 1);
  t("apagado depois da última mudança continua apagado", itm(S.merge({ mod: {}, data: { "lax.items": J([{ id: "u2", val: 5, mt: 50 }]) } }, { mod: {}, data: { "lax.items": "[]", "lax.del": J([["u2", 100]]) } })).length == 0);
  const E2 = S.merge({ mod: { "lax.items": 1 }, data: { "lax.items": J([{ id: "e1", val: 60, data: "2026-12-01", mt: 300 }]) } }, { mod: { "lax.items": 9 }, data: { "lax.items": J([{ id: "e1", val: 50, data: "2026-12-01" }, { id: "e2", val: 1, data: "2026-12-02" }]) } });
  t("editar num aparelho não é desfeito por outra mudança no outro", itm(E2).find(x => x.id == "e1").val == 60 && itm(E2).length == 2);
  // Contas a dois: espaço separado, código próprio
  const cc = S.casalNew();
  t("código do casal tem CASAL- e é válido", /^CASAL-[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/.test(cc) && S.casalValid(cc) && S.casalValid(cc.toLowerCase()));
  t("código do casal não serve como pessoal, e o pessoal não serve como do casal", !S.valid(cc) && !S.casalValid(code));
  const raw = cc.slice(6);
  t("mesmo código, espaços diferentes: id diferente", (await S.idOf(raw)) != (await S.idOf(raw, "casal")));
  const cbox = await S.seal(raw, { x: 1 }, "casal");
  let f2 = false; try { await S.open(raw, cbox) } catch (e) { f2 = true }
  t("pacote do casal não abre com a chave pessoal", f2 && (await S.open(raw, cbox, "casal")).x == 1);
  const CL = { members: { a: { name: "Ana", aporte: 1500, t: 5 } }, items: [{ id: "i1", val: 10, t: 1 }, { id: "i2", val: 20, t: 1 }], bills: [{ id: "b1", day: 20, t: 1 }], del: [["i9", 9]] };
  const CR = { members: { a: { name: "Ana Paula", aporte: 1500, t: 9 }, b: { name: "Pedro", aporte: 1000, t: 3 } }, items: [{ id: "i1", val: 15, t: 4 }, { id: "i3", val: 30, t: 2 }, { id: "i9", val: 1, t: 1 }], bills: [{ id: "b2", day: 5, t: 1 }], del: [["i2", 8]] };
  const CM = S.casalMerge(CL, CR), cids = CM.items.map(x => x.id).sort().join();
  t("casal: junta os dois e respeita apagados", cids == "i1,i3");
  t("casal: vale a versão mais nova", CM.items.find(x => x.id == "i1").val == 15 && CM.members.a.name == "Ana Paula" && CM.members.b.name == "Pedro");
  t("casal: contas da casa ordenadas pelo dia", CM.bills.map(x => x.id).join() == "b2,b1");
  const CG = S.casalMerge({ goals: [{ id: "g1", name: "Viagem", target: 6000, t: 1, t0: 1 }] }, { goals: [{ id: "g1", name: "Viagem pra praia", target: 6000, t: 3, t0: 1 }, { id: "g2", name: "Sofá", target: 2500, t: 2, t0: 2 }], del: [] });
  t("casal: metas juntam e valem pela versão mais nova", CG.goals.length == 2 && CG.goals[0].name == "Viagem pra praia");
  t("casal: meta apagada não volta", S.casalMerge({ goals: [{ id: "g3", t: 1 }], del: [["g3", 5]] }, { goals: [{ id: "g3", t: 2 }] }).goals.length == 0);
  const CX = S.casalMerge({ bills: [{ id: "z", desc: "Luz", val: "<img src=x onerror=alert(1)>", day: "5<b>", t: 1 }], items: [{ id: "x\"><img>", val: 1, t: 1 }, { id: "ok", val: "7", data: "2026-01-01", by: "<i>", t: 1 }, { id: "ok2", val: "7", data: "<b>", t: 1 }], members: { "<a>": { name: "x" }, m1: { name: 5 } } }, null);
  t("casal: dado estranho do outro aparelho não vira código (valor vira número, id/data inválidos caem)", CX.bills[0].val === 0 && CX.bills[0].day === 1 && CX.items.length == 1 && CX.items[0].id == "ok2" && CX.items[0].data == "" && !CX.members["<a>"] && CX.members.m1.name === "5");
  console.log(ok + " ok, " + bad + " com problema");
  process.exit(bad ? 1 : 0);
})();
