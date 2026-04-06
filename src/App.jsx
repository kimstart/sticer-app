import React, { useEffect, useState } from "react";

const stickerOptions = Array.from({ length: 32 }, (_, i) => ({
  id: i,
  image: `/stickers/${i}.png`,
}));

const defaultRewards = [
  { id: 1, name: "자전거", target: 10, stickers: [], emoji: "🚲" },
  { id: 2, name: "", target: 5, stickers: [], emoji: "🎁" },
  { id: 3, name: "", target: 5, stickers: [], emoji: "🎁" },
  { id: 4, name: "", target: 5, stickers: [], emoji: "🎁" },
];

export default function App() {
useEffect(() => {
  const style = document.createElement("style");

  style.textContent = `
    @keyframes popIn {
      0% {
        transform: scale(0.4);
        opacity: 0;
      }
      70% {
        transform: scale(1.25);
        opacity: 1;
      }
      100% {
        transform: scale(1);
        opacity: 1;
      }
    }
  `;

  document.head.appendChild(style);

  return () => {
    document.head.removeChild(style);
  };
}, []);
  const [page, setPage] = useState("list");
  const [selectedRewardId, setSelectedRewardId] = useState(null);
  const [parentPassword, setParentPassword] = useState(() => {
    return localStorage.getItem("parentPassword") || "1234";
  });
  const [rewards, setRewards] = useState(() => {
    const saved = localStorage.getItem("rewards");
    return saved ? JSON.parse(saved) : defaultRewards;
  });

  useEffect(() => {
    localStorage.setItem("rewards", JSON.stringify(rewards));
  }, [rewards]);

  useEffect(() => {
    localStorage.setItem("parentPassword", parentPassword);
  }, [parentPassword]);

  function openReward(rewardId) {
    setSelectedRewardId(rewardId);
    setPage("board");
  }

  function openSetup(rewardId) {
    setSelectedRewardId(rewardId);
    setPage("setup");
  }

  function getSelectedReward() {
    return rewards.find((r) => r.id === selectedRewardId);
  }

  function saveReward(updatedReward, newPassword) {
    setRewards((prev) =>
      prev.map((reward) => {
        if (reward.id !== updatedReward.id) return reward;

        const existingStickers = reward.stickers || [];
        const trimmedStickers = existingStickers.slice(0, updatedReward.target);

        return {
          ...updatedReward,
          stickers: trimmedStickers,
        };
      })
    );
    setParentPassword(newPassword);
    setPage("list");
  }

  function addSticker(rewardId, stickerId) {
    setRewards((prev) =>
      prev.map((reward) => {
        if (reward.id !== rewardId) return reward;

        const currentCount = reward.stickers?.length || 0;
        if (currentCount >= reward.target) return reward;

        return {
          ...reward,
          stickers: [...(reward.stickers || []), stickerId],
        };
      })
    );
  }

  function removeSticker(rewardId) {
    setRewards((prev) =>
      prev.map((reward) => {
        if (reward.id !== rewardId) return reward;

        return {
          ...reward,
          stickers: (reward.stickers || []).slice(0, -1),
        };
      })
    );
  }

  function resetReward(rewardId) {
    setRewards((prev) =>
      prev.map((reward) =>
        reward.id === rewardId
          ? {
              ...reward,
              stickers: [],
            }
          : reward
      )
    );
  }

  if (page === "setup") {
    return (
      <RewardSetupPage
        reward={getSelectedReward()}
        parentPassword={parentPassword}
        onSave={saveReward}
        onCancel={() => setPage("list")}
      />
    );
  }

  if (page === "board") {
    return (
      <StickerBoardPage
        reward={getSelectedReward()}
        parentPassword={parentPassword}
        onBack={() => setPage("list")}
        onAddSticker={addSticker}
        onRemoveSticker={removeSticker}
        onResetReward={resetReward}
      />
    );
  }

  return (
    <RewardListPage
      rewards={rewards}
      onOpenReward={openReward}
      onOpenSetup={openSetup}
    />
  );
}

function RewardListPage({ rewards, onOpenReward, onOpenSetup }) {
  return (
    <div style={styles.page}>
      <div style={styles.headerWrap}>
        <h1 style={styles.title}>선물 목록 화면</h1>
        <p style={styles.subtitle}>선물을 선택하세요!</p>
      </div>

      <div style={styles.grid}>
        {rewards.map((reward) => {
          const currentCount = reward.stickers?.length || 0;
          const remain = Math.max(reward.target - currentCount, 0);

          return (
            <div key={reward.id} style={styles.card}>
              {reward.name ? (
                <>
                  <div style={styles.cardTop}>
                    <button
                      style={styles.gearButton}
                      onClick={() => onOpenSetup(reward.id)}
                    >
                      ⚙️
                    </button>
                  </div>

                  <button
                    style={styles.imageButton}
                    onClick={() => onOpenReward(reward.id)}
                  >
                    <div style={styles.emojiWrap}>
                      <div style={styles.emoji}>{reward.emoji}</div>
                    </div>
                  </button>

                  <div style={styles.rewardName}>{reward.name}</div>
                  <div style={styles.rewardRemain}>
                    {remain > 0 ? `(${remain}개 더 모아야해요!)` : "목표 달성!"}
                  </div>

                  <div style={styles.progressWrap}>
                    <div
                      style={{
                        ...styles.progressBar,
                        width: `${Math.min((currentCount / reward.target) * 100, 100)}%`,
                      }}
                    />
                  </div>

                  <div style={styles.progressText}>
                    {currentCount} / {reward.target}
                  </div>
                </>
              ) : (
                <button
                  style={styles.emptyCardButton}
                  onClick={() => onOpenSetup(reward.id)}
                >
                  <div style={styles.plus}>＋</div>
                  <div style={styles.emptyText}>선물 추가하기</div>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RewardSetupPage({ reward, parentPassword, onSave, onCancel }) {
  const [name, setName] = useState(reward?.name || "");
  const [target, setTarget] = useState(reward?.target || 5);
  const [emoji, setEmoji] = useState(reward?.emoji || "🎁");
  const [password, setPassword] = useState(parentPassword || "1234");

  if (!reward) return <div style={styles.page}>선물이 없습니다.</div>;

  function handleSave() {
    if (!name.trim()) {
      alert("선물 이름을 입력해주세요.");
      return;
    }

    onSave(
      {
        ...reward,
        name: name.trim(),
        target: Number(target),
        emoji,
      },
      password
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.headerWrap}>
        <h1 style={styles.title}>선물 설정 화면</h1>
        <p style={styles.subtitle}>선물 정보를 입력해요</p>
      </div>

      <div style={styles.formCard}>
        <label style={styles.label}>선물 이름</label>
        <input
          style={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="예: 자전거"
        />

        <label style={styles.label}>목표 스티커 개수</label>
        <select
          style={styles.input}
          value={target}
          onChange={(e) => setTarget(e.target.value)}
        >
          {Array.from({ length: 26 }, (_, i) => i + 5).map((num) => (
            <option key={num} value={num}>
              {num}개
            </option>
          ))}
        </select>

        <label style={styles.label}>선물 이모지</label>
        <select
          style={styles.input}
          value={emoji}
          onChange={(e) => setEmoji(e.target.value)}
        >
          {["🎁", "🚲", "🧸", "🍦", "🎮", "🦖", "🎨", "📚"].map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <label style={styles.label}>부모 확인 비밀번호</label>
        <input
          type="password"
          style={styles.input}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="비밀번호 입력"
        />

        <div style={styles.buttonRow}>
          <button style={styles.secondaryButton} onClick={onCancel}>
            취소
          </button>
          <button style={styles.primaryButton} onClick={handleSave}>
            완료
          </button>
        </div>
      </div>
    </div>
  );
}

function StickerBoardPage({
  reward,
  parentPassword,
  onBack,
  onAddSticker,
  onRemoveSticker,
  onResetReward,
}) {
  const [enteredPassword, setEnteredPassword] = useState("");

  if (!reward) return <div style={styles.page}>선물이 없습니다.</div>;

  const currentCount = reward.stickers?.length || 0;
  const completed = currentCount >= reward.target;

  return (
    <div style={styles.page}>
      <div style={styles.headerWrap}>
        <h1 style={styles.title}>스티커 모으기 화면</h1>
        <p style={styles.subtitle}>스티커를 붙여주세요!</p>
      </div>

      <div style={styles.currentInfo}>
        현재 선물: <b>{reward.name}</b> | {currentCount} / {reward.target}
      </div>

<div style={styles.stickerPickerWrap}>
  <div style={styles.stickerPickerTitle}>티니핑 스티커를 선택하세요</div>

  <div style={styles.stickerPickerScroll}>
    {stickerOptions.map((sticker) => (
      <button
        key={sticker.id}
        style={styles.stickerPickerButton}
        onClick={() => onAddSticker(reward.id, sticker.id)}
        disabled={completed}
      >
        <img
          src={sticker.image}
          style={styles.stickerPickerImage}
        />
      </button>
    ))}
  </div>
</div>

<div style={styles.boardCard}>
  <div style={styles.boardImageArea}>
    <div style={styles.boardGiftEmoji}>{reward.emoji}</div>
  </div>

  <div style={styles.stickerGrid}>
    {Array.from({ length: reward.target }).map((_, idx) => {
      const stickerId = reward.stickers?.[idx];
      const sticker = stickerOptions.find((s) => s.id === stickerId);

      return (
<div
  key={`${idx}-${stickerId || "empty"}`}
  style={sticker ? styles.filledSticker : styles.emptySticker}
>
  {sticker ? (
    <img
      src={sticker.image}
      alt=""
      style={styles.poppingStickerImage}
    />
  ) : (
    "스티커칸"
        )}
      </div>
      );
    })}
  </div>
</div>

      <div style={styles.buttonRow}>
        <button
          style={styles.secondaryButton}
          onClick={() => onRemoveSticker(reward.id)}
        >
          하나 취소
        </button>
        <button style={styles.secondaryButton} onClick={onBack}>
          목록으로
        </button>
      </div>

      {completed && (
        <div style={styles.successCard}>
          <div style={styles.successTitle}>🎆 축하해!</div>
          <p style={styles.successText}>
            목표를 달성했어요. 부모 확인을 받아보세요.
          </p>

          <input
            type="password"
            placeholder="비밀번호 입력"
            value={enteredPassword}
            onChange={(e) => setEnteredPassword(e.target.value)}
            style={styles.input}
          />

          <div style={styles.buttonRow}>
            <button
              style={styles.primaryButton}
              onClick={() => {
                if (enteredPassword === parentPassword) {
                  alert("부모 확인 완료! 선물을 받을 수 있어요! 🎁");
                } else {
                  alert("비밀번호가 틀렸어요.");
                }
              }}
            >
              부모 확인 완료
            </button>

            <button
              style={styles.secondaryButton}
              onClick={() => onResetReward(reward.id)}
            >
              새로 시작
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    maxWidth: "980px",
    margin: "0 auto",
    padding: "24px 20px 40px",
    fontFamily: "Pretendard, system-ui, sans-serif",
    background: "linear-gradient(180deg, #fff8fb 0%, #f7fbff 100%)",
  },
  headerWrap: {
    marginBottom: "20px",
  },
  title: {
    color: "#ff4d6d",
    fontSize: "34px",
    fontWeight: "800",
    marginBottom: "8px",
    letterSpacing: "-0.02em",
  },
  subtitle: {
    fontSize: "22px",
    fontWeight: "700",
    marginBottom: "8px",
    color: "#334155",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "18px",
  },
  card: {
    border: "1px solid #dbeafe",
    borderRadius: "28px",
    padding: "18px",
    minHeight: "320px",
    background: "rgba(255,255,255,0.92)",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
  },
  cardTop: {
    display: "flex",
    justifyContent: "flex-end",
    marginBottom: "8px",
  },
  gearButton: {
    border: "none",
    background: "#eef6ff",
    fontSize: "22px",
    cursor: "pointer",
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    boxShadow: "0 4px 10px rgba(0,0,0,0.06)",
  },
  imageButton: {
    width: "100%",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    borderRadius: "24px",
    padding: "10px 0 4px",
  },
  emojiWrap: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "120px",
  },
  emoji: {
    fontSize: "96px",
    textAlign: "center",
    filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.08))",
  },
  rewardName: {
    textAlign: "center",
    fontSize: "30px",
    fontWeight: "800",
    marginTop: "10px",
    color: "#0f172a",
    letterSpacing: "-0.03em",
  },
  rewardRemain: {
    textAlign: "center",
    fontSize: "18px",
    marginTop: "8px",
    color: "#475569",
    fontWeight: "700",
  },
  progressWrap: {
    width: "100%",
    height: "16px",
    background: "#e5e7eb",
    borderRadius: "999px",
    marginTop: "18px",
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    background: "linear-gradient(90deg, #60a5fa 0%, #2563eb 100%)",
    borderRadius: "999px",
  },
  progressText: {
    textAlign: "center",
    marginTop: "10px",
    color: "#64748b",
    fontWeight: "700",
    fontSize: "15px",
  },
  emptyCardButton: {
    width: "100%",
    minHeight: "280px",
    border: "none",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
    cursor: "pointer",
    borderRadius: "22px",
  },
  plus: {
    fontSize: "110px",
    color: "#cbd5e1",
    textAlign: "center",
    marginTop: "28px",
    lineHeight: 1,
  },
  emptyText: {
    fontSize: "28px",
    fontWeight: "800",
    color: "#94a3b8",
    textAlign: "center",
    marginTop: "10px",
  },
  formCard: {
    border: "1px solid #dbeafe",
    borderRadius: "28px",
    padding: "24px",
    background: "rgba(255,255,255,0.95)",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
  },
  label: {
    display: "block",
    marginTop: "16px",
    marginBottom: "10px",
    fontWeight: "800",
    color: "#334155",
    fontSize: "16px",
  },
  input: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "16px",
    border: "1px solid #cbd5e1",
    fontSize: "16px",
    boxSizing: "border-box",
    background: "#fff",
  },
  buttonRow: {
    display: "flex",
    gap: "12px",
    marginTop: "22px",
    flexWrap: "wrap",
  },
  primaryButton: {
    border: "none",
    background: "linear-gradient(135deg, #60a5fa 0%, #2563eb 100%)",
    color: "#fff",
    padding: "14px 20px",
    borderRadius: "16px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "800",
    boxShadow: "0 8px 20px rgba(37, 99, 235, 0.25)",
  },
  secondaryButton: {
    border: "1px solid #cbd5e1",
    background: "#fff",
    color: "#334155",
    padding: "14px 20px",
    borderRadius: "16px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "700",
  },
  currentInfo: {
    marginBottom: "16px",
    fontWeight: "800",
    color: "#334155",
    background: "#fff",
    borderRadius: "16px",
    padding: "14px 16px",
    boxShadow: "0 6px 18px rgba(15, 23, 42, 0.06)",
  },
  stickerPickerWrap: {
    marginBottom: "18px",
    border: "1px solid #dbeafe",
    borderRadius: "24px",
    padding: "18px",
    background: "rgba(255,255,255,0.95)",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
  },
  stickerPickerTitle: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#334155",
    marginBottom: "14px",
  },
stickerPickerScroll: {
  display: "flex",
  gap: "12px",
  overflowX: "auto",
  overflowY: "hidden",
  paddingBottom: "6px",
  WebkitOverflowScrolling: "touch",
  scrollBehavior: "smooth",
},
stickerPickerButton: {
  flex: "0 0 auto",
  width: "96px",
  border: "1px solid #cbd5e1",
  background: "#fff",
  borderRadius: "18px",
  padding: "12px 10px",
  cursor: "pointer",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "8px",
  boxShadow: "0 4px 10px rgba(15, 23, 42, 0.05)",
},
  stickerPickerImage: {
    width: "64px",
    height: "64px",
    objectFit: "contain",
  },
  stickerLabel: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#475569",
    textAlign: "center",
  },
  boardCard: {
    border: "1px solid #dbeafe",
    borderRadius: "28px",
    padding: "22px",
    background: "rgba(255,255,255,0.95)",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
  },
  boardImageArea: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: "18px",
    minHeight: "120px",
    borderRadius: "24px",
    background: "linear-gradient(180deg, #fdf2f8 0%, #eff6ff 100%)",
  },
  boardGiftEmoji: {
    fontSize: "72px",
  },
  stickerGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, 68px)",
    justifyContent: "center",
    gap: "16px",
  },
  filledSticker: {
    width: "68px",
    height: "68px",
    borderRadius: "50%",
    border: "2px solid #4a6fb3",
    background: "linear-gradient(180deg, #ffe0ef 0%, #ffd0e6 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 6px 12px rgba(236, 72, 153, 0.15)",
    overflow: "hidden",
  },
  emptySticker: {
    width: "68px",
    height: "68px",
    borderRadius: "50%",
    border: "2px dashed #93c5fd",
    background: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "13px",
    color: "#fb7185",
    textAlign: "center",
    lineHeight: "1.2",
  },
  stickerImage: {
    width: "52px",
    height: "52px",
    objectFit: "contain",
  },
  successCard: {
    marginTop: "24px",
    border: "1.5px solid #fde68a",
    background: "linear-gradient(180deg, #fffbea 0%, #fff8db 100%)",
    borderRadius: "24px",
    padding: "22px",
    boxShadow: "0 10px 26px rgba(234, 179, 8, 0.12)",
  },
  successTitle: {
    fontSize: "28px",
    fontWeight: "800",
    marginBottom: "8px",
    color: "#92400e",
  },
  successText: {
    fontSize: "16px",
    color: "#7c2d12",
    marginBottom: "12px",
  },
poppingStickerImage: {
  width: "52px",
  height: "52px",
  objectFit: "contain",
  animation: "popIn 0.35s ease-out",
},
};