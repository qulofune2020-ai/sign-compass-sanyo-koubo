"use client";
// 全自治体の一覧表：同じ看板の仕様で、収録したすべての市区町村の判定を1枚に並べる。
// 判定は「更新を確かめる」と同じ関数（lib/hantei-core.mjs）。入力は看板の仕様だけ（住所・依頼者の情報は扱わない）。
import { useMemo, useState } from "react";
import D0 from "../../lib/data.json";
import { 判定する } from "../../lib/hantei-core.mjs";
import Kurofune from "../Kurofune";

const D = D0 as any;
const 列 = ["窓口", "許可期間と更新", "点検報告", "管理者", "手数料", "板面替え", "旧基準の看板"];
const 列の名前: Record<string, string> = { 窓口: "窓口", 許可期間と更新: "許可期間と更新", 点検報告: "安全点検", 管理者: "管理者", 手数料: "手数料", 板面替え: "板面替え", 旧基準の看板: "旧基準の看板" };
const 段階 = ["注意", "要確認", "問題なさそう"];

function バッジ({ v }: { v: string }) {
  const cls = v === "注意" ? "b-chu" : v === "要確認" ? "b-yo" : "b-ok";
  return <span className={`badge ${cls}`}>{v}</span>;
}

export default function Ichiran() {
  const [高さ, set高さ] = useState("いいえ");
  const [面積, set面積] = useState("8");
  const [種類, set種類] = useState("壁面");
  const [板面, set板面] = useState("しない");
  const [県, set県] = useState("");
  const [条例, set条例] = useState("");
  const [語, set語] = useState("");

  const 行たち = useMemo(() => {
    const 面 = Number(面積);
    return D.市町村の順.map((n: string) => {
      const m = D.市町村[n];
      const r = 判定する(D, { 市町村: n, 種類, 表示面積: Number.isFinite(面) && 面 > 0 ? 面 : "分からない", 高さ4m超: 高さ, 板面替え: 板面, 表示者の変更: "ない" });
      const セル = Object.fromEntries(r.結果.map((x: any) => [x.観点.id, x]));
      return { 名前: n, 表示名: m.表示名 ?? n, 県: m.都道府県, 区分: m.屋外広告物.区分, 条例: m.屋外広告物.適用条例, セル };
    });
  }, [高さ, 面積, 種類, 板面]);

  const 県たち = useMemo(() => [...new Set(行たち.map((r: any) => r.県))] as string[], [行たち]);
  const 見える = 行たち.filter((r: any) => (!県 || r.県 === 県) && (!条例 || r.区分 === 条例) && (!語 || `${r.県}${r.表示名}${r.条例}`.includes(語)));
  const 数 = (k: string, v: string) => 見える.filter((r: any) => r.セル[k]?.判定 === v).length;

  function CSV() {
    const 頭 = ["都道府県", "市区町村", "条例", ...列.flatMap((k) => [`${列の名前[k]}_判定`, `${列の名前[k]}_理由`])];
    const q = (s: any) => `"${String(s ?? "").replace(/"/g, '""')}"`;
    const 行 = 見える.map((r: any) => [r.県, r.表示名, r.条例, ...列.flatMap((k) => [k === "窓口" ? "情報" : r.セル[k]?.判定 === "該当なし" ? "該当なし" : r.セル[k]?.判定 ?? "", r.セル[k]?.理由 ?? ""])]);
    const 注 = [`# 看板の仕様：${種類}・${面積}㎡・高さ4m超=${高さ}・板面替え=${板面}。公開資料をもとにした目安です。申請前に必ず窓口で確認してください。申請書類の作成はクロフネ行政書士事務所（048-606-4733・https://license.qulofune-office.jp/）へ。`];
    const blob = new Blob(["﻿" + [...注, [頭, ...行].map((x) => x.map(q).join(",")).join("\n")].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sign-compass_一覧表.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="ichiran">
      <h1>全自治体の一覧表</h1>
      <p className="muted small">同じ看板の仕様で、収録した {行たち.length} の市区町村の判定を並べます。判定は「更新を確かめる」と同じしくみです。</p>

      <div className="ichiran-ctl">
        <label>種類<select value={種類} onChange={(e) => set種類(e.target.value)}>{["壁面", "袖", "屋上", "自立", "その他"].map((v) => <option key={v}>{v}</option>)}</select></label>
        <label>表示面積（㎡）<input inputMode="decimal" value={面積} onChange={(e) => set面積(e.target.value)} size={4} /></label>
        <label>高さ4m超<select value={高さ} onChange={(e) => set高さ(e.target.value)}>{["いいえ", "はい"].map((v) => <option key={v}>{v}</option>)}</select></label>
        <label>板面替え<select value={板面} onChange={(e) => set板面(e.target.value)}>{["しない", "主たる内容以外だけ", "店名・ロゴも替える"].map((v) => <option key={v}>{v}</option>)}</select></label>
      </div>
      <div className="ichiran-ctl">
        <label>都道府県<select value={県} onChange={(e) => set県(e.target.value)}><option value="">すべて</option>{県たち.map((v) => <option key={v}>{v}</option>)}</select></label>
        <label>条例<select value={条例} onChange={(e) => set条例(e.target.value)}><option value="">すべて</option><option value="県">都道府県の条例</option><option value="市">市区町村の独自条例</option></select></label>
        <label>絞り込み<input value={語} onChange={(e) => set語(e.target.value)} placeholder="例：福岡" size={8} /></label>
        <button type="button" className="chip" onClick={CSV}>CSVで保存</button>
      </div>

      <p className="small">{見える.length} 件表示。{列.filter((k) => k !== "窓口").map((k) => (
        <span key={k} className="ichiran-sum">{列の名前[k]}：注意 {数(k, "注意")}・要確認 {数(k, "要確認")}</span>
      ))}</p>

      <div className="ichiran-scroll">
        <table className="ichiran-t">
          <thead>
            <tr><th className="stick">市区町村</th>{列.map((k) => <th key={k}>{列の名前[k]}</th>)}</tr>
          </thead>
          <tbody>
            {見える.map((r: any) => (
              <tr key={r.名前}>
                <th className="stick">
                  <span className="muted small">{r.県}</span><br />{r.表示名}
                  <br /><span className="muted small">{r.区分 === "県" ? "県の条例" : "市の条例"}</span>
                </th>
                {列.map((k) => {
                  const c = r.セル[k];
                  if (!c || c.判定 === "該当なし") return <td key={k} className="muted">－</td>;
                  if (k === "窓口") return <td key={k} className="small">{c.理由}</td>;
                  return <td key={k}><バッジ v={c.判定} /><div className="small">{c.理由}</div></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">注意＝資料に決まりがある点／要確認＝資料で決まらない点（窓口に電話で確認）／問題なさそう＝資料の上では当たらなさそうな点／－＝この仕様では関係しない点。出典は「更新を確かめる」で市区町村を選ぶと見られます。</p>
      <Kurofune />
    </div>
  );
}
