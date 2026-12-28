# TimeClock 打卡記錄工具 v1.8.0

## 概述

TimeClock 是一個輕量級時間記錄工具，用於記錄通勤、工作、購物、事件等活動。資料先存於本機，登入後自動同步至雲端。

## 設計理念

- **本地優先**：所有資料先寫入 localStorage，離線仍可正常使用
- **檔案精簡**：index.html、app.js、output.css、sw.js，部署零配置
- **離線開啟**：線上開過一次後，沒有網路也能開啟頁面打卡（`sw.js`）。升級 Firebase 版本時，`index.html` 和 `sw.js` 的版本號要一起改
- **最小依賴**：僅使用 Firebase compat SDK，無框架無構建流程
- **計時持久化**：頁面關閉後重新打開，進行中的計時器自動恢復
- **小檔案哲學**：避免過度工程

## 功能清單

| 功能 | 說明 |
|------|------|
| 一鍵打卡 | 底部固定列：出門、返家、工作、購物、事件，點一下即記錄（桌機可按 1–5） |
| 復原 | 新增、刪除、清除全部之後，提示列可復原 |
| 計時 | 進行中的計時顯示在頂端；停止後累計時長顯示在該筆記錄 |
| 備忘錄 | 底部列按鈕開啟面板；可多行編輯、勾選完成、長按卡片或按住右側把手拖曳排序（鍵盤用上下鍵），登入後一起同步 |
| 時數統計 | 今日與本週（週一起）的工作計時、外出時間（出門到返家） |
| 匯出 | 「更多」→「匯出 CSV」，可選本週、本月、上月、全部，附時數合計 |
| 修改記錄 | 點圖示一下即可更換類型（打錯卡時）；點時間可改時間（忘記打卡時）；同一視窗可改計時時長（忘記停止時） |
| 篩選與今日統計 | 依類型篩選，按鈕上顯示今天筆數 |
| 深淺色／語言 | 頂列按鈕切換；預設深色、繁體中文 |
| 同步 | 登入後逐筆寫入 Firebase；離線或未登入時的變更會在連上後補傳 |

## 使用方式

1. 點底部按鈕記錄。工作／購物／事件可從提示列直接「寫備註」或「計時」
2. 備註直接在記錄上輸入，自動儲存
3. 右上角狀態按鈕可登入同步（僅授權帳號）

## 同步狀態

| 狀態 | 說明 |
|------|------|
| 本機・未登入 | 資料僅存於本機 |
| 離線・N 筆待上傳 | 沒有網路，連上後補傳 |
| 同步中… | 正在同步 |
| 已同步 | 已同步至 Firebase |
| 同步失敗 | 讀寫雲端時發生錯誤 |

## 技術細節

### 資料與同步

- 記錄存於 localStorage `daKaLocalTimes`，雲端路徑 `users/{uid}/times/{id}`
- 尚未上傳的變更記在 localStorage `daKaPending`；與雲端衝突時，較晚修改（`m`）的勝出
- 通勤方向存在 `trip`（`leave`／`home`），與備註文字無關
- `startTime` 有值代表正在計時，`dur` 是累計毫秒

### 相容性

- 支援 GitHub Pages 部署（CSP 限制下使用 compat SDK）
- Firefox / Chrome / Safari 最新兩版本
- 移動端支援（響應式設計）

## 版本歷史

### v1.8.0
- 備忘改為底部面板：多行卡片、完成勾選、拖曳排序

### v1.7.0
- 修改記錄時可直接改計時時長

### v1.6.0
- 修正：改通勤備註不再影響外出時數；備註文字不再被算成工時；離線的舊修改不再蓋掉較新的資料
- 移除 Tailwind 建置設定等多餘檔案

### v1.5.0
- 新增離線支援：沒有網路也能開啟頁面打卡
- 移除 TXT / iCal 匯出
- 類型、計時、語言、深淺色改用圖示；卡片式版面

### v1.4.0 (2026-12-27)
- 介面重新設計：一鍵打卡、提示列取代彈窗、復原、修改時間、類型篩選
- 同步改為逐筆寫入，避免覆蓋其他裝置的資料
- 樣式改為純 CSS（`src/input.css` 與 `output.css` 內容相同）

### v1.3.2 (2026-08-23)
- **登入視窗美化**：改為全螢幕遮罩 + 玻璃態卡片（blur 16px、直角、細邊框），🔑 emoji 換成 SVG 掛鎖圖標（h-10 w-10）。
- **置中修復**：`#loginView:not(.hidden) { display: flex; }` 修正 `hidden` 移除後 flex 置中失效的問題，卡片固定視窗正中央。
- **按鈕列**：取消/登入改 grid 50/50 等寬，加 `border-radius: 4px` 最小圓弧感，與密碼框間距加大至 24px 防誤觸（`.login-actions`）。
- **輸入框樣式收斂**：移除冗長 Tailwind 字串，統一由 `.login-input` 管理。

### v1.3.1 (2026-08-22)
- **計時器修復**：修正 `.timer-display` 修改後，因 JS 選取器大小寫與類別名稱不一致導致無法計時的問題。
- **重構重啟邏輯**：簡化 `rehydrateTimers` 邏輯，改為由 timers 狀態變更後直接調用 `render()` 自動同步 UI，防止破壞 Tailwind 樣式。

### v1.3.0 (2026-08-22)
- **統一按鈕控制列**：計時、停止計時、刪除按鈕整合為單一 `.entry-controls` 行。
- **按鈕與計時樣式**：新增綠色計時按鈕（btn-start）、紅色脈衝停止按鈕（btn-stop）、暗紅刪除按鈕（btn-delete），與黃色邊框之計時顯示徽章（.timer-display）。

### v1.2.0 (2026-08-16)
- **Firebase 同步與優化**：恢復 Firebase compat SDK，修復首次同步數據丟失與刪除同步問題。
- **離線狀態持久化**：修復離線模式刷新後數據消失問題。
- **按鈕觸發優化**：檢查按鈕元素存在後才綁定事件，防止重複綁定與按鈕失效。

### v1.1.0 (2026-08-14)
- 新增各日期匯出功能：每筆日期右側增加 TXT 與 iCal 按鈕，可獨立匯出單日記錄
- 移除「更多」選單中的匯出選項，改下放至記錄區各日期群組
- 更新匯出說明文件

## 編碼與部署前檢查

部署前務必執行以下檢查，確保程式碼品質與正確的文字編碼（防止中文亂碼）：

### 1. 語法檢查
```bash
node --check app.js
```

### 2. 編碼檢查（防止 UTF-8 BOM 與 PUA 私有區字元）
```bash
python3 -c "
import re
with open('app.js', 'r', encoding='utf-8') as f:
    js = f.read()
# 檢查 BOM
with open('app.js', 'rb') as f:
    bom = f.read(3)
    assert bom != b'\xef\xbb\xbf', '有 BOM'
# 檢查私有使用區字元 (PUA)
pua = re.findall(r'[\ue000-\uf8ff]', js)
assert len(pua) == 0, f'有 {len(pua)} 個 PUA 字元'
print('✓ app.js 編碼與 PUA 檢查通過')
"
```

## 部署

### 手動部署
```bash
# 複製檔案至 GitHub Pages 倉庫
copy "C:\Users\chiwe\Downloads\TimeClock\app.js" "C:\Users\chiwe\Documents\GitHub\Website\TimeClock\app.js"
copy "C:\Users\chiwe\Downloads\TimeClock\index.html" "C:\Users\chiwe\Documents\GitHub\Website\TimeClock\index.html"
copy "C:\Users\chiwe\Downloads\TimeClock\output.css" "C:\Users\chiwe\Documents\GitHub\Website\TimeClock\output.css"
copy "C:\Users\chiwe\Downloads\TimeClock\README.md" "C:\Users\chiwe\Documents\GitHub\Website\TimeClock\README.md"
copy "C:\Users\chiwe\Downloads\TimeClock\sw.js" "C:\Users\chiwe\Documents\GitHub\Website\TimeClock\sw.js"
```

## 授權

本專案為個人使用，未開放授權。
