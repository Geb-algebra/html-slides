import './talking-example.css'

export function Chapter() { return <p className="chapter-intro">進捗共有を会議の外に移し、集まる時間を判断と相談に使う。まずは小さく試し、変化を確かめる。</p> }

export function Page3() { return <>
   <div className="bars" aria-label="会議時間の比較（計画値）">
    現行<span><i style={{width:"100%"}}></i></span><strong data-id="current-time">60 分</strong>
    試行案<span><i className="key" style={{width:"50%"}}></i></span><strong data-id="trial-time">30 分</strong>
   </div>
  </> }

export function Page4() { return <>
   <div className="split">
    <div><span>前日まで</span><strong>進捗を共有</strong></div>
    <div><span>当日の30分</span><strong>方針を決定</strong></div>
   </div>
  </> }

export function Page5() { return <>
   <ol className="weeks" aria-label="試行期間">
    <li>1週目</li><li>2週目</li><li>3週目</li><li>4週目</li>
   </ol>
  </> }

export function Page6() { return <>
   <div className="split">
    <div><span>かかった時間</span><strong>会議 ＋ 準備</strong></div>
    <div><span>決まらなかった議題</span><strong>翌週への持ち越し</strong></div>
   </div>
  </> }
