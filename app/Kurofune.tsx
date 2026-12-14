// 申請書類の作成はクロフネ行政書士事務所へ、の案内（各ページ共通）
export default function Kurofune() {
  return (
    <div className="cta">
      <b>申請書類の作成はクロフネ行政書士事務所へ</b>
      <p>この画面は引っかかる点の目安までです。更新の申請書類づくりは、行政書士にご相談ください。</p>
      <div className="office">
        <div className="oname">クロフネ行政書士事務所</div>
        <div>代表 深沢 文敏（行政書士 登録番号 第14130403号／宅地建物取引士）</div>
        <div>〒330-0802 埼玉県さいたま市大宮区宮町5-28 宝栄第五ビル403</div>
        <div>営業時間 平日 9:00〜17:00（土日祝 定休）</div>
        <div className="links">
          <a href="tel:0486064733">電話 048-606-4733</a>
          <a href="https://license.qulofune-office.jp/" target="_blank" rel="noreferrer">license.qulofune-office.jp</a>
        </div>
      </div>
    </div>
  );
}
