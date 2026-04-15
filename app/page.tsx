"use client";

import Image from "next/image";
import { useState, useRef } from "react";

interface Bene {
  id: number;
  name: string;
  date: string;
  monthly: number;
}

interface Calc {
  inc: Date;
  fv: Date;
  days: number;
  pv: number;
  ft: number;
}

const MS_DAY = 86400000;

function fmtBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
function fmtDate(d: Date) {
  return d.toLocaleDateString("pt-BR");
}
function fmtComp(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return m + "/" + d.getFullYear();
}
function parseD(s: string) {
  const parts = s.split("-");
  return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
}
function firstVenc(inclDate: Date, vd: number): Date {
  const y = inclDate.getFullYear();
  const m = inclDate.getMonth();
  const sameVenc = new Date(y, m, vd);
  const limite = new Date(sameVenc.getTime() - 15 * MS_DAY);
  if (inclDate <= limite) return sameVenc;
  return new Date(y, m + 1, vd);
}
function calcBene(b: Bene, vd: number): Calc {
  const inc = parseD(b.date);
  const fv = firstVenc(inc, vd);
  const days = Math.round((fv.getTime() - inc.getTime()) / MS_DAY) + 1;
  const pv = Math.round((b.monthly / 30) * days * 100) / 100;
  const ft = Math.round((pv + b.monthly) * 100) / 100;
  return { inc, fv, days, pv, ft };
}

const todayStr = () => new Date().toISOString().split("T")[0];

const initialBenes: Bene[] = [
  { id: 1, name: "Everaldo", date: "2026-04-15", monthly: 560.05 },
  { id: 2, name: "Julia", date: "2026-04-15", monthly: 309.27 },
  { id: 3, name: "Gustavo", date: "2026-04-15", monthly: 309.27 },
];

export default function Home() {
  const [vencDay, setVencDay] = useState(25);
  const [numMonths, setNumMonths] = useState(6);
  const [benes, setBenes] = useState<Bene[]>(initialBenes);
  const [inpNome, setInpNome] = useState("");
  const [inpData, setInpData] = useState(todayStr());
  const [inpMensal, setInpMensal] = useState("");
  const uidRef = useRef(initialBenes.length + 1);

  const limiteBadge = (() => {
    const ld = vencDay - 15;
    return ld > 0 ? `Dia ${ld} de cada mes` : `Dia ${30 + ld} do mes anterior`;
  })();

  function addBene() {
    const nome = inpNome.trim();
    if (!nome) { alert("Informe o nome"); return; }
    if (!inpData) { alert("Informe a data de vigencia"); return; }
    const mensal = parseFloat(inpMensal);
    if (isNaN(mensal) || mensal <= 0) { alert("Informe o valor mensal"); return; }
    setBenes((prev) => [...prev, { id: uidRef.current++, name: nome, date: inpData, monthly: mensal }]);
    setInpNome("");
    setInpMensal("");
  }

  function rmBene(id: number) {
    setBenes((prev) => prev.filter((b) => b.id !== id));
  }

  const calcs = benes.map((b) => ({ b, c: calcBene(b, vencDay) }));

  // Build month list
  let months: Date[] = [];
  if (calcs.length > 0) {
    let start = calcs[0].c.fv;
    for (let i = 1; i < calcs.length; i++) {
      if (calcs[i].c.fv < start) start = calcs[i].c.fv;
    }
    for (let i = 0; i < numMonths; i++) {
      months.push(new Date(start.getFullYear(), start.getMonth() + i, vencDay));
    }
  }

  return (
    <>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0}
        body{font-family:'Segoe UI',Arial,sans-serif;background:#EEF2F7;color:#1a202c;min-height:100vh}
        header{background:linear-gradient(135deg,#1F4E79,#2E75B6);color:#fff;padding:16px 20px;display:flex;align-items:center;gap:14px}
        header .logo{width:44px;height:44px;background:rgba(255,255,255,.18);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0}
        header h1{font-size:1.1rem;font-weight:700;line-height:1.3}
        header p{font-size:.78rem;opacity:.8;margin-top:3px}
        .container{max-width:1300px;margin:0 auto;padding:16px 12px}
        .card{background:#fff;border-radius:14px;box-shadow:0 2px 12px rgba(0,0,0,.07);padding:16px;margin-bottom:16px}
        .card-title{font-size:.92rem;font-weight:700;color:#1F4E79;margin-bottom:16px;padding-bottom:10px;border-bottom:2px solid #EEF2F7}
        .form-row{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}
        .fg{display:flex;flex-direction:column;gap:5px;min-width:0}
        .fg label{font-size:.74rem;font-weight:700;color:#4a5568;text-transform:uppercase;letter-spacing:.4px}
        input{border:2px solid #e2e8f0;border-radius:8px;padding:8px 12px;font-size:.88rem;font-family:inherit;transition:border-color .2s;background:#fff;width:100%}
        input:focus{outline:none;border-color:#2E75B6;box-shadow:0 0 0 3px rgba(46,117,182,.12)}
        .badge{display:inline-flex;align-items:center;background:#E8F0FA;color:#1F4E79;border-radius:8px;padding:8px 14px;font-size:.85rem;font-weight:700;white-space:nowrap}
        .btn-add{padding:10px 20px;border:none;border-radius:8px;font-size:.88rem;font-weight:700;cursor:pointer;background:#2E75B6;color:#fff;transition:background .15s;width:100%}
        .btn-add:hover{background:#1F4E79}
        .btn-rm{background:#fff0f0;color:#c53030;padding:6px 12px;font-size:.78rem;border:1px solid #fed7d7;border-radius:6px;cursor:pointer;font-weight:700;white-space:nowrap}
        .btn-rm:hover{background:#fed7d7}
        .bene-list{display:flex;flex-direction:column;gap:8px;margin-top:14px}
        .bene-chip{display:flex;align-items:flex-start;justify-content:space-between;background:#F7FAFF;border:1.5px solid #D6E4F7;border-left:4px solid #2E75B6;border-radius:10px;padding:10px 14px;gap:10px}
        .bene-chip-info{display:flex;flex-direction:column;gap:4px;min-width:0}
        .bene-name{font-weight:700;font-size:.88rem}
        .bene-meta{font-size:.78rem;color:#718096}
        .bene-alert{font-size:.75rem;font-weight:700;color:#9C4221;background:#FEEBC8;padding:3px 8px;border-radius:6px;display:inline-block;margin-top:2px}
        .summary-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;margin-bottom:16px}
        .sum-card{background:#fff;border-radius:12px;border:1.5px solid #e2e8f0;border-top:4px solid #2E75B6;padding:16px;box-shadow:0 1px 6px rgba(0,0,0,.05)}
        .sum-card h3{font-size:.88rem;font-weight:700;color:#1F4E79;margin-bottom:12px}
        .flow-item{display:flex;gap:10px;align-items:flex-start;padding:8px 0}
        .flow-item+.flow-item{border-top:1px dashed #e2e8f0}
        .dot{width:12px;height:12px;border-radius:50%;flex-shrink:0;margin-top:3px}
        .dot-orange{background:#DD6B20}
        .dot-green{background:#38A169}
        .flow-label{font-size:.82rem;font-weight:700}
        .flow-sub{font-size:.74rem;color:#718096;margin-top:2px;line-height:1.4}
        .flow-warn{color:#9C4221;font-size:1rem;font-weight:800;margin:2px 0}
        .flow-ok{color:#276749;font-size:1rem;font-weight:800;margin:2px 0}
        .flow-arrow{text-align:left;font-size:.74rem;color:#a0aec0;padding:3px 0 3px 22px}
        .legend{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:14px}
        .leg-item{display:flex;align-items:center;gap:7px;font-size:.78rem;color:#4a5568}
        .leg-box{width:18px;height:18px;border-radius:4px;flex-shrink:0}
        .tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
        table{width:100%;border-collapse:collapse;font-size:.83rem;min-width:480px}
        thead th{background:#1F4E79;color:#fff;padding:10px 12px;text-align:center;font-weight:700;white-space:nowrap}
        thead th:first-child{border-radius:8px 0 0 0;text-align:left}
        thead th:last-child{border-radius:0 8px 0 0}
        tbody tr:nth-child(even) td{background:#FAFCFF}
        tbody td{padding:9px 12px;text-align:center;border-bottom:1px solid #F0F4F8;white-space:nowrap}
        tbody td:first-child{text-align:left;font-weight:600}
        .td-prorata{background:#FFF8F0!important;border-left:3px solid #DD6B20!important}
        .amt-warn{color:#9C4221;font-weight:800;display:block}
        .tag-pr{font-size:.65rem;color:#DD6B20;background:#FEEBC8;padding:1px 5px;border-radius:4px;display:block;margin-top:2px}
        .td-normal{background:#F0FFF4!important}
        .amt-ok{color:#276749;font-weight:600;display:block}
        .chip-ok{font-size:.65rem;background:#C6F6D5;color:#276749;border-radius:4px;padding:1px 5px;font-weight:700;display:block;margin-top:2px}
        .td-empty{color:#cbd5e0;font-size:.78rem}
        tfoot td{background:#E8F0FA;font-weight:800;color:#1F4E79;padding:10px 12px;border-top:2px solid #2E75B6}
        .empty{text-align:center;padding:40px 20px;color:#a0aec0}
        .empty .ico{font-size:2.5rem;margin-bottom:8px}

        @media(min-width:640px){
          header{padding:22px 32px}
          header h1{font-size:1.35rem}
          .container{padding:24px 20px}
          .card{padding:22px 24px}
          .btn-add{width:auto}
          .fg-nome{width:200px}
          .fg-data{width:160px}
          .fg-mensal{width:140px}
          .fg-venc{width:80px}
          .fg-months{width:80px}
          .fg-ml{margin-left:auto}
        }
      `}</style>

      <header>
        <div className="logo">
          <div style={{ position: "relative", width: 32, height: 32 }}>
            <Image src="/vercel.svg" alt="Logo" fill style={{ objectFit: "contain" }} />
          </div>
        </div>
        <div>
          <h1>Calculadora Pro-Rata &mdash; Plano de Saude</h1>
          <p>Visualize as cobranças de novos beneficiarios mes a mes ate a mensalidade se normalizar</p>
        </div>
      </header>

      <div className="container">

        {/* Configuracao do Plano */}
        <div className="card">
          <div className="card-title">Configuracao do Plano</div>
          <div className="form-row">
            <div className="fg fg-venc">
              <label>Dia de Vencimento</label>
              <input type="number" value={vencDay} min={1} max={31}
                onChange={(e) => setVencDay(parseInt(e.target.value) || 25)} />
            </div>
            <div className="fg">
              <label>Data Limite de Envio (automatico)</label>
              <div className="badge">{limiteBadge}</div>
            </div>
            <div className="fg fg-months fg-ml">
              <label>Meses a exibir</label>
              <input type="number" value={numMonths} min={3} max={12}
                onChange={(e) => setNumMonths(parseInt(e.target.value) || 6)} />
            </div>
          </div>
        </div>

        {/* Cadastrar Beneficiario */}
        <div className="card">
          <div className="card-title">Cadastrar Beneficiario</div>
          <div className="form-row">
            <div className="fg fg-nome">
              <label>Nome</label>
              <input type="text" value={inpNome} placeholder="Ex: Joao Silva"
                onChange={(e) => setInpNome(e.target.value)} />
            </div>
            <div className="fg fg-data">
              <label>Data de Vigencia</label>
              <input type="date" value={inpData}
                onChange={(e) => setInpData(e.target.value)} />
            </div>
            <div className="fg fg-mensal">
              <label>Valor Mensal (R$)</label>
              <input type="number" value={inpMensal} placeholder="0.00" step="0.01" min={0}
                onChange={(e) => setInpMensal(e.target.value)} />
            </div>
            <div className="fg">
              <button className="btn-add" onClick={addBene}>+ Adicionar</button>
            </div>
          </div>

          {benes.length > 0 && (
            <div className="bene-list">
              {benes.map((b) => {
                const c = calcBene(b, vencDay);
                return (
                  <div key={b.id} className="bene-chip">
                    <div className="bene-chip-info">
                      <span className="bene-name">{b.name}</span>
                      <span className="bene-meta">Vigencia: {fmtDate(parseD(b.date))}</span>
                      <span className="bene-meta">Mensal: {fmtBRL(b.monthly)}</span>
                      <span className="bene-alert">1a fatura ({fmtComp(c.fv)}): {fmtBRL(c.ft)} - pro-rata {c.days} dias</span>
                    </div>
                    <button className="btn-rm" onClick={() => rmBene(b.id)}>X Remover</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Summary cards */}
        {benes.length > 0 && (
          <div className="summary-grid">
            {calcs.map(({ b, c }) => {
              const next = new Date(c.fv.getFullYear(), c.fv.getMonth() + 1, vencDay);
              return (
                <div key={b.id} className="sum-card">
                  <h3>{b.name}</h3>
                  <div className="flow-item">
                    <div className="dot dot-orange"></div>
                    <div>
                      <div className="flow-label">Competencia {fmtComp(c.fv)}</div>
                      <div className="flow-warn">{fmtBRL(c.ft)}</div>
                      <div className="flow-sub">
                        Pro-rata {c.days} dias = {fmtBRL(c.pv)}<br />+ 1 mensalidade = {fmtBRL(b.monthly)}
                      </div>
                    </div>
                  </div>
                  <div className="flow-arrow">↓ a partir da competencia seguinte</div>
                  <div className="flow-item">
                    <div className="dot dot-green"></div>
                    <div>
                      <div className="flow-label">A partir de {fmtComp(next)}</div>
                      <div className="flow-ok">{fmtBRL(b.monthly)}/mes</div>
                      <div className="flow-sub">Mensalidade regular sem variacao</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tabela */}
        <div className="card">
          <div className="card-title">Cronograma de Cobranças por Competencia</div>
          <div className="legend">
            <div className="leg-item">
              <div className="leg-box" style={{ background: "#FFF8F0", border: "2px solid #DD6B20" }}></div>
              <span><strong>1a Fatura</strong> &mdash; Pro-Rata + Mensalidade (valor diferente do normal)</span>
            </div>
            <div className="leg-item">
              <div className="leg-box" style={{ background: "#F0FFF4", border: "1.5px solid #68D391" }}></div>
              <span><strong>Mensalidade Normal</strong> &mdash; A partir do 2o mes de cobertura</span>
            </div>
            <div className="leg-item">
              <div className="leg-box" style={{ background: "#F7FAFF", border: "1px dashed #CBD5E0" }}></div>
              <span>Beneficiario ainda nao incluso nesta competencia</span>
            </div>
          </div>
          <div className="tbl-wrap">
            {benes.length === 0 ? (
              <div className="empty"><div className="ico">📋</div><p>Adicione beneficiarios para ver o cronograma</p></div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Competencia</th>
                    <th>Vencimento</th>
                    <th style={{ color: "#B0C4DE", fontWeight: 500 }}>Limite Envio</th>
                    {benes.map((b) => <th key={b.id}>{b.name}</th>)}
                    <th>TOTAL</th>
                  </tr>
                </thead>
                <tbody>
                  {months.map((md) => {
                    const comp = fmtComp(md);
                    const vencStr = fmtDate(md);
                    const limStr = fmtDate(new Date(md.getTime() - 15 * MS_DAY));
                    let total = 0;
                    let hasProrata = false;
                    const cells = calcs.map(({ b, c }) => {
                      const isFirst = md.getFullYear() === c.fv.getFullYear() && md.getMonth() === c.fv.getMonth();
                      const isAfter = md > c.fv;
                      if (isFirst) {
                        hasProrata = true;
                        total += c.ft;
                        return <td key={b.id} className="td-prorata"><span className="amt-warn">{fmtBRL(c.ft)}</span><span className="tag-pr">Pro-rata {c.days} dias + mensal</span></td>;
                      } else if (isAfter) {
                        total += b.monthly;
                        return <td key={b.id} className="td-normal"><span className="amt-ok">{fmtBRL(b.monthly)}</span><span className="chip-ok">normal</span></td>;
                      } else {
                        return <td key={b.id} className="td-empty">-</td>;
                      }
                    });
                    return (
                      <tr key={comp}>
                        <td>
                          <strong>{comp}</strong>
                          {hasProrata && <>&nbsp;<span style={{ fontSize: ".65rem", color: "#DD6B20", fontWeight: 700 }}>1a FATURA</span></>}
                        </td>
                        <td>{vencStr}</td>
                        <td style={{ color: "#a0aec0", fontSize: ".78rem" }}>{limStr}</td>
                        {cells}
                        <td style={{ fontWeight: 800, color: "#1F4E79" }}>{total > 0 ? fmtBRL(total) : "-"}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3}>Total acumulado ({numMonths} meses)</td>
                    {calcs.map(({ b, c }) => {
                      let sub = 0;
                      months.forEach((md) => {
                        const isFirst = md.getFullYear() === c.fv.getFullYear() && md.getMonth() === c.fv.getMonth();
                        const isAfter = md > c.fv;
                        if (isFirst) sub += c.ft;
                        else if (isAfter) sub += b.monthly;
                      });
                      return <td key={b.id}>{fmtBRL(sub)}</td>;
                    })}
                    <td>{fmtBRL(calcs.reduce((acc, { b, c }) => {
                      let sub = 0;
                      months.forEach((md) => {
                        const isFirst = md.getFullYear() === c.fv.getFullYear() && md.getMonth() === c.fv.getMonth();
                        const isAfter = md > c.fv;
                        if (isFirst) sub += c.ft;
                        else if (isAfter) sub += b.monthly;
                      });
                      return acc + sub;
                    }, 0))}</td>
                  </tr>
                </tfoot>
              </table>
            )}
          </div>
        </div>

      </div>
    </>
  );
}
