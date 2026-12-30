import './reading-example.css'


export function Page3() { return <>
   <dl className="facts">
    <dt>対象</dt><dd>6人のチームで週1回行う、現行60分の定例会議。</dd>
    <dt>会議で扱うこと</dt><dd>選択肢があり、その場で担当者や方針を決めたい議題。</dd>
    <dt>会議の前に共有すること</dt><dd>進捗、次の予定、支援が必要な点。</dd>
   </dl>
  </> }

export function Page4() { return <>
   <div className="bars compact" aria-label="会議時間の比較（計画値）">
    現行<span><i style={{width:"100%"}}></i></span><strong data-id="current-time">60 分</strong>
    試行案<span><i className="key" style={{width:"50%"}}></i></span><strong data-id="trial-time">30 分</strong>
   </div>
   <p className="note">計画値。6人 × 30分で算出。実際の負担は、事前の記入・確認にかかった時間も含めて評価する。</p>
  </> }

export function Page5() { return <>
   <dl className="facts">
    <dt>前日まで</dt><dd>各自が進捗を記入し、相談が必要な項目には決めたいことと期限を添える。</dd>
    <dt>当日</dt><dd>進行役が決めたいことを確認し、残り時間を相談と判断に使う。</dd>
    <dt>会議後</dt><dd>決定事項、担当者、期限を共有文書に追記する。</dd>
   </dl>
  </> }

export function Page6() { return <>
   <dl className="facts">
    <dt>比べる値</dt><dd>会議と事前準備に費やした合計時間、未決のまま翌週に持ち越した議題数。</dd>
    <dt>比較対象</dt><dd>直近4回の定例と、試行中の4回。</dd>
    <dt>翌週の準備</dt><dd>進行役が共有文書を作り、最初の議題募集時に記入例を添える。</dd>
   </dl>
  </> }
