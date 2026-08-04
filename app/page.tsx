"use client";

import { useMemo, useState } from "react";

type Player = { id: number; name: string; stickers: number };
type Gift = { id: number; name: string; detail: string; start: number };

const initialPlayers: Player[] = [
  { id: 1, name: "민준", stickers: 36 },
  { id: 2, name: "서윤", stickers: 28 },
  { id: 3, name: "하준", stickers: 42 },
  { id: 4, name: "지우", stickers: 31 },
  { id: 5, name: "도윤", stickers: 24 },
];

const initialGifts: Gift[] = [
  { id: 1, name: "반짝 문구 세트", detail: "알록달록 펜과 귀여운 메모지가 들어 있어요.", start: 5 },
  { id: 2, name: "미니 블록 상자", detail: "상상한 모양을 자유롭게 만들 수 있어요.", start: 8 },
];

export default function Home() {
  const [screen, setScreen] = useState<"setup" | "lobby" | "auction">("setup");
  const [players, setPlayers] = useState(initialPlayers);
  const [gifts, setGifts] = useState(initialGifts);
  const [playerName, setPlayerName] = useState("");
  const [playerStickers, setPlayerStickers] = useState(20);
  const [giftName, setGiftName] = useState("");
  const [giftDetail, setGiftDetail] = useState("");
  const [giftStart, setGiftStart] = useState(5);
  const [giftIndex, setGiftIndex] = useState(0);
  const [currentBid, setCurrentBid] = useState(0);
  const [leader, setLeader] = useState<Player | null>(null);
  const [notice, setNotice] = useState("진행자가 첫 호가를 기다리고 있어요!");
  const [auctionDone, setAuctionDone] = useState(false);

  const currentGift = gifts[giftIndex];
  const nextBid = currentBid ? currentBid + 1 : currentGift?.start ?? 1;
  const totalStickers = useMemo(() => players.reduce((sum, player) => sum + player.stickers, 0), [players]);

  function addPlayer() {
    if (!playerName.trim() || playerStickers < 1) return;
    setPlayers([...players, { id: Date.now(), name: playerName.trim(), stickers: playerStickers }]);
    setPlayerName("");
  }

  function addGift() {
    if (!giftName.trim() || giftStart < 1) return;
    setGifts([...gifts, { id: Date.now(), name: giftName.trim(), detail: giftDetail.trim() || "어떤 선물일지 기대해 주세요!", start: giftStart }]);
    setGiftName("");
    setGiftDetail("");
  }

  function startAuction() {
    if (!gifts.length || !players.length) return;
    setGiftIndex(0);
    setCurrentBid(0);
    setLeader(null);
    setAuctionDone(false);
    setNotice("첫 번째 선물의 경매가 시작됐어요!");
    setScreen("auction");
  }

  function bid(player: Player) {
    if (player.stickers < nextBid) {
      setNotice(`${player.name}님은 스티커가 조금 부족해요.`);
      return;
    }
    setCurrentBid(nextBid);
    setLeader(player);
    setNotice(`${player.name}님이 ${nextBid}개를 외쳤어요!`);
  }

  function finishItem() {
    if (auctionDone) return;
    if (leader && currentGift) {
      setPlayers(players.map((player) => player.id === leader.id ? { ...player, stickers: player.stickers - currentBid } : player));
      setNotice(`${leader.name}님, 낙찰 축하해요! 🎉`);
    } else {
      setNotice("이번 선물은 주인을 만나지 못했어요.");
    }

    window.setTimeout(() => {
      if (giftIndex + 1 < gifts.length) {
        setGiftIndex(giftIndex + 1);
        setCurrentBid(0);
        setLeader(null);
        setNotice("다음 선물의 경매를 시작합니다!");
      } else {
        setNotice("오늘의 경매가 모두 끝났어요. 모두 수고했어요!");
        setAuctionDone(true);
      }
    }, 900);
  }

  return (
    <main>
      <header className="topbar">
        <button className="brand" onClick={() => setScreen("setup")} aria-label="설정 화면으로 이동">
          <span className="brand-mark">★</span>
          <span>칭찬별 경매장</span>
        </button>
        <nav aria-label="화면 선택">
          <button className={screen === "setup" ? "active" : ""} onClick={() => setScreen("setup")}>준비하기</button>
          <button className={screen === "lobby" ? "active" : ""} onClick={() => setScreen("lobby")}>대기실</button>
          <button className={screen === "auction" ? "active" : ""} onClick={() => currentGift && setScreen("auction")}>경매장</button>
        </nav>
        <div className="host-badge">진행자 화면</div>
      </header>

      {screen === "setup" && (
        <section className="page setup-page">
          <div className="intro">
            <p className="eyebrow">TODAY&apos;S HAPPY AUCTION</p>
            <h1>칭찬이 모여<br /><em>선물이 되는 날!</em></h1>
            <p>친구들이 모은 칭찬스티커로 즐겁고 공정하게 경매를 시작해요.</p>
            <div className="summary-row">
              <div><strong>{players.length}</strong><span>참가자</span></div>
              <div><strong>{totalStickers}</strong><span>전체 스티커</span></div>
              <div><strong>{gifts.length}</strong><span>오늘의 선물</span></div>
            </div>
          </div>

          <div className="setup-grid">
            <article className="panel">
              <div className="panel-title"><span className="step">1</span><div><h2>참가자 등록</h2><p>이름과 가진 스티커 수를 적어 주세요.</p></div></div>
              <div className="form-row">
                <label>이름<input value={playerName} onChange={(e) => setPlayerName(e.target.value)} placeholder="예: 수아" /></label>
                <label>스티커<input type="number" min="1" value={playerStickers} onChange={(e) => setPlayerStickers(Number(e.target.value))} /></label>
                <button className="add-button" onClick={addPlayer}>+ 추가</button>
              </div>
              <div className="chips">
                {players.map((player) => <span className="chip" key={player.id}>{player.name}<b>★ {player.stickers}</b><button aria-label={`${player.name} 삭제`} onClick={() => setPlayers(players.filter((item) => item.id !== player.id))}>×</button></span>)}
              </div>
            </article>

            <article className="panel gift-panel">
              <div className="panel-title"><span className="step coral">2</span><div><h2>선물 등록</h2><p>경매에 올릴 선물과 시작가를 정해 주세요.</p></div></div>
              <div className="form-grid">
                <label>선물 이름<input value={giftName} onChange={(e) => setGiftName(e.target.value)} placeholder="예: 캐릭터 연필 세트" /></label>
                <label>시작가<input type="number" min="1" value={giftStart} onChange={(e) => setGiftStart(Number(e.target.value))} /></label>
                <label className="wide">선물 설명<input value={giftDetail} onChange={(e) => setGiftDetail(e.target.value)} placeholder="선물을 짧게 소개해 주세요" /></label>
                <button className="add-button coral-button" onClick={addGift}>선물 담기</button>
              </div>
              <div className="gift-list">
                {gifts.map((gift, index) => <div className="gift-item" key={gift.id}><span className="gift-icon">{index % 2 ? "🧩" : "🎁"}</span><div><b>{gift.name}</b><small>{gift.detail}</small></div><span className="start-price">시작 ★ {gift.start}</span><button aria-label={`${gift.name} 삭제`} onClick={() => setGifts(gifts.filter((item) => item.id !== gift.id))}>×</button></div>)}
              </div>
            </article>
          </div>

          <button className="primary-action" onClick={() => setScreen("lobby")} disabled={!players.length || !gifts.length}>대기실 열기 <span>→</span></button>
        </section>
      )}

      {screen === "lobby" && (
        <section className="lobby-page">
          <div className="confetti confetti-one">✦</div><div className="confetti confetti-two">●</div><div className="confetti confetti-three">◆</div>
          <p className="eyebrow">WELCOME, LITTLE BIDDERS!</p>
          <h1>칭찬별 경매장에<br /><em>어서 오세요!</em></h1>
          <p className="lobby-copy">이름이 보이면 입장 완료! 가진 스티커를 확인하고 잠시 기다려 주세요.</p>
          <div className="waiting-card">
            <div className="waiting-title"><span className="pulse"></span><b>입장한 친구들</b><span>{players.length}명 준비 완료</span></div>
            <div className="waiting-grid">
              {players.map((player, index) => <div className="waiting-player" key={player.id}><span className={`avatar avatar-${index % 5}`}>{player.name.slice(0, 1)}</span><b>{player.name}</b><span>★ {player.stickers}개</span></div>)}
            </div>
          </div>
          <div className="rule-strip"><b>경매 약속</b><span>① 가진 스티커 안에서 입찰해요</span><span>② 한 번에 1개씩 올려요</span><span>③ 친구의 선택도 응원해요</span></div>
          <button className="primary-action start" onClick={startAuction}>경매 시작! <span>🔨</span></button>
        </section>
      )}

      {screen === "auction" && currentGift && (
        <section className="auction-page">
          <div className="auction-head">
            <div><p className="eyebrow">LIVE AUCTION</p><h1>오늘의 선물 경매</h1></div>
            <div className="round">{giftIndex + 1} / {gifts.length} 번째 선물</div>
          </div>
          <div className="auction-layout">
            <article className="stage">
              <div className="stage-lights"><i></i><i></i><i></i><i></i><i></i></div>
              <div className="gift-visual"><span>{giftIndex % 2 ? "🧩" : "🎁"}</span></div>
              <div className="gift-info"><span className="lot">LOT {String(giftIndex + 1).padStart(2, "0")}</span><h2>{currentGift.name}</h2><p>{currentGift.detail}</p></div>
              <div className="bid-board">
                <span>{leader ? "현재 최고 입찰" : "시작 가격"}</span>
                <strong><small>★</small> {currentBid || currentGift.start}</strong>
                <b>{leader ? `${leader.name} 님` : "첫 주인공을 기다려요"}</b>
              </div>
              <div className="announcement">📣 {notice}</div>
              <button className="hammer" onClick={finishItem} disabled={auctionDone}>{auctionDone ? "경매 종료" : leader ? "낙찰!" : "유찰"} <span>🔨</span></button>
            </article>

            <aside className="audience">
              <div className="audience-head"><div><span className="live-dot"></span><b>관객석</b></div><span>다음 입찰가 ★ {nextBid}</span></div>
              <p>이름을 누르면 1개 높은 가격으로 입찰해요.</p>
              <div className="seat-grid">
                {players.map((player, index) => (
                  <button className={`seat ${leader?.id === player.id ? "leading" : ""}`} key={player.id} onClick={() => bid(player)} disabled={player.stickers < nextBid}>
                    <span className={`avatar avatar-${index % 5}`}>{player.name.slice(0, 1)}</span>
                    <span><b>{player.name}</b><small>★ {player.stickers}</small></span>
                    {leader?.id === player.id && <i>최고!</i>}
                  </button>
                ))}
              </div>
              <div className="teacher-tip"><span>💡</span><p><b>진행자 도움말</b>세 번 외쳐도 새 입찰이 없으면 낙찰 버튼을 눌러 주세요.</p></div>
            </aside>
          </div>
        </section>
      )}
    </main>
  );
}
