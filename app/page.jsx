import ClientRuntime from './runtime';

export default function Home() {
  return (
    <>
      <div className="ambient" aria-hidden="true"><div className="glow" /><div className="embers" /></div>
      <div className="shell">
        <header className="site-header">
          <button className="brand" data-action="home" aria-label="기년회 처음 화면으로">
            <span className="brand-mark" aria-hidden="true"><img src="/calendar.svg" alt="" width="28" height="28" /></span>
            <strong>기년회</strong>
          </button>
        </header>
        <div id="save-error" className="save-error" role="alert" hidden>
          기록을 이 브라우저에 저장하지 못했어요. <button data-action="backup">JSON 백업 저장</button>
        </div>
        <main id="app" tabIndex={-1} />
        <button id="undo-delete" className="undo-delete" data-action="undo-delete" hidden>삭제한 카드 실행 취소</button>
        <footer className="site-footer">
          <span>기록은 지금 사용 중인 브라우저에 저장됩니다.</span>
          <p id="footer-credit" className="source-credit">
            본 사이트는 <a href="https://www.stdy.blog/a-fulfilling-time-to-look-back-on-the-year-together" target="_blank" rel="noopener noreferrer">배휘동님의 글</a>과{' '}
            <a href="https://docs.google.com/document/u/0/d/1Uq1XI58nSjd0JBSibM9a3csXfktxKR7v3d3eKG9S4_M/pub" target="_blank" rel="noopener noreferrer">김창준님의 글</a>을 활용해서 만들었습니다.
          </p>
          <span>천천히, 당신의 속도로.</span>
        </footer>
      </div>
      <div id="dialog-root" />
      <div id="toast" className="toast" role="status" aria-live="polite" />
      <ClientRuntime />
    </>
  );
}
