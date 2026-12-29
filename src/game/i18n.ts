import type {
  BoardTheme,
  Difficulty,
  DisplayMode,
  Language,
  MatchOutcome,
  PlayMode,
  PlayerMark,
} from './types';

export function isValidLanguage(value: unknown): value is Language {
  return value === 'vi' || value === 'en';
}

export interface TranslationBundle {
  appName: string;
  pageTitle: string;
  tagline: string;
  appVersion: string;
  gamesCountUnit: string;
  formatGamesCount: (n: number) => string;
  formatWinsCount: (n: number) => string;
  winsCountSuffix: string;
  winRatePrefix: string;
  heroTitle: string;
  heroSubtitle: string;
  startGame: string;
  openOnlineLobby: string;
  settingsBtn: string;
  settingsAria: string;
  selectPlayMode: string;
  playModeSubtitle: Record<PlayMode, string>;
  playModes: Record<PlayMode, { label: string; ariaLabel: string }>;
  onlineBannerTitle: string;
  onlineBannerDesc: string;
  onlineBannerNote: string;
  local2pBannerTitle: string;
  local2pBannerDescPre: string;
  local2pBannerDescMid: string;
  local2pBannerDescPost: string;
  chooseDifficulty: string;
  changeAnytime: string;
  difficulties: Record<
    Difficulty,
    { label: string; shortLabel: string; fullLabel: string; subtitle: string }
  >;
  selected: string;
  select: string;
  chooseYourMark: string;
  markXTitle: string;
  markXSub: string;
  markOTitle: string;
  markOSub: string;
  boardPalette: string;
  themeLabels: Record<BoardTheme, { label: string; ariaLabel: string }>;
  displayModeLabels: Record<DisplayMode, string>;
  titleFooterHint: string;
  backToTitle: string;
  backToTitleAria: string;
  backAria: string;
  hintsLabel: string;
  hintsAria: string;
  muteAria: string;
  unmuteAria: string;
  newGameBtn: string;
  turnCountLabel: string;
  viewResult: string;
  statusHeadlines: {
    draw: string;
    p1Win: string;
    p2Win: string;
    playerWin: string;
    aiWin: string;
    p1Turn: string;
    p2Turn: string;
    aiThinking: (mark: PlayerMark) => string;
    playerTurn: (mark: PlayerMark) => string;
  };
  insight2pTitle: string;
  insight2pLastMove: (cellLabel: string, isGameOver: boolean, nextTurn: PlayerMark) => string;
  insight2pOpening: (firstTurn: PlayerMark) => string;
  insightAiTitle: string;
  nodesUnit: string;
  readyToCalculate: string;
  aiThinkingDesc: string;
  playerOpeningDesc: string;
  aiOpeningDesc: string;
  gameFooterHint: string;
  footerVs2P: string;
  footerVsAI: (playerMark: PlayerMark, aiMark: PlayerMark) => string;
  boardGridAria: string;
  boardCellAria: (num: number, posLabel: string, statusText: string) => string;
  boardCellOccupied: (mark: PlayerMark) => string;
  boardCellHint: (label: string) => string;
  boardCellEmpty: string;
  lastMoveBadge: string;
  statsAsideAria: string;
  openingMark2P: string;
  p1First: string;
  p2First: string;
  p1MarkLabel: string;
  p2MarkLabel: string;
  aiLevelLabel: string;
  yourMarkLabel: string;
  xFirstShort: string;
  oSecondShort: string;
  p2ScoreboardTitle: string;
  resetBtn: string;
  p1ScoreLabel: string;
  drawLabel: string;
  p2ScoreLabel: string;
  p2StatsPreservedNote: string;
  matchStatsTitle: string;
  totalGamesLabel: (n: number) => string;
  youWonLabel: string;
  aiWonLabel: string;
  winRateLabel: string;
  unbeatenRateLabel: string;
  winStreakLabel: string;
  unbeatenStreakLabel: string;
  bestPrefix: string;
  byDifficultyTitle: string;
  noGamesPlayed: string;
  recentHistoryTitle: string;
  cancelBtn: string;
  confirmClearBtn: string;
  clearStatsBtn: string;
  emptyHistoryMsg: string;
  historyMark: (mark: PlayerMark) => string;
  historyMovesSec: (moves: number, sec: number) => string;
  outcomes: Record<MatchOutcome, string>;
  wdlShort: (w: number, d: number, l: number) => string;
  trendTitle: string;
  trendEmpty: string;
  tooltipGame: (label: string) => string;
  tooltipMoves: (moves: number) => string;
  modalSubtitles: {
    p2Draw: (moves: number) => string;
    p2Win: (winner: PlayerMark, moves: number) => string;
    playerWin: (diff: string, moves: number) => string;
    draw: (diff: string, moves: number) => string;
    aiWin: (diff: string) => string;
    onlineWin: (opponent: string, moves: number) => string;
    onlineDraw: (opponent: string, moves: number) => string;
    onlineLoss: (opponent: string, moves: number) => string;
  };
  modalMovesTile: string;
  modalDurationTile: string;
  modalTotalGamesTile: string;
  modalUnbeatenStreakTile: string;
  modalRoomCodeTile: string;
  modal2PScoreLine: string;
  modalOverallRecordLine: string;
  modalRecordFull: (w: number, d: number, l: number) => string;
  modalPlayAgain: string;
  modalSwapMarks: string;
  modalInspectBoard: string;
  filterAll: string;
  filterEmptyMsg: string;
  replayTitle: string;
  replayAria: string;
  replayHint: string;
  // Settings screen (matches Android screenshots)
  settingsTitle: string;
  settingsLangSection: string;
  settingsLangDesc: string;
  settingsAppearanceSection: string;
  settingsDisplayMode: string;
  settingsColorPalette: string;
  settingsSoundSection: string;
  settingsSoundTitle: string;
  settingsSoundDesc: string;
  settingsHapticsTitle: string;
  settingsHapticsDesc: string;
  settingsAccountSection: string;
  settingsAccountNotConnected: string;
  settingsAccountNotConnectedDesc: string;
  settingsOnlineRecord: string;
  settingsOpenOnlineSetup: string;
  settingsDangerZone: string;
  settingsDangerDesc: string;
  settingsDeleteAccountBtn: string;
  settingsAboutSection: string;
  settingsVersionLabel: string;
  // Online lobby notice (until Firebase web config is provided)
  onlineLobbyTitle: string;
  onlineLobbySub: string;
  onlinePendingBadge: string;
  onlineSetupStepsTitle: string;
  onlineSetupStep1: string;
  onlineSetupStep2: string;
  onlineSetupStep3: string;
  onlineProjectLabel: string;
  onlineDbLabel: string;
  onlineCollectionsLabel: string;
  onlinePlayOfflineBtn: string;
  onlineCopyDomainsBtn: string;
  onlineCopiedDomains: string;
  // Live Firebase Auth & Online Multiplayer
  authSignInBtn: string;
  authSigningIn: string;
  authSignOutBtn: string;
  authSignedInAs: string;
  authSyncedBadge: string;
  authNotSignedInTitle: string;
  authNotSignedInDesc: string;
  authDeleteConfirmTitle: string;
  authDeleteConfirmDesc: string;
  authDeleteConfirmBtn: string;
  authDeleting: string;
  authDeleteSuccess: string;
  authDeleteRealBtn: string;
  authSyncNowBtn: string;
  authSyncing: string;
  onlineQuickMatchBtn: string;
  onlineFindingMatch: string;
  onlineCreatePrivateBtn: string;
  onlineCreatePublicBtn: string;
  onlineJoinCodeLabel: string;
  onlineJoinCodePlaceholder: string;
  onlineJoinBtn: string;
  onlinePublicRoomsTitle: string;
  onlineNoPublicRooms: string;
  onlineWaitingTitle: string;
  onlineWaitingDesc: string;
  onlineRoomCodeLabel: string;
  onlineCopyCodeBtn: string;
  onlineCopiedCode: string;
  onlineLeaveRoomBtn: string;
  onlineRoomPrivateTag: string;
  onlineRoomPublicTag: string;
  onlineOpponentLeftTitle: string;
  onlineOpponentLeftDesc: string;
  onlineBackToLobbyBtn: string;
  onlineYourTurn: (mark: PlayerMark) => string;
  onlineOpponentTurn: (name: string, mark: PlayerMark) => string;
  onlineYouWon: string;
  onlineOpponentWon: (name: string) => string;
  onlineRematchBtn: string;
  onlineRematchWaiting: (votes: number) => string;
  onlineVsLabel: (opponent: string) => string;
  onlineRoomCreatedAt: string;
  onlineYourMarkIs: (mark: PlayerMark) => string;
  onlineIntroTitle: string;
  onlineIntroYouFirst: (mark: PlayerMark) => string;
  onlineIntroOpponentFirst: (opponent: string, oppMark: PlayerMark, myMark: PlayerMark) => string;
  onlineIntroYouTag: string;
  onlineIntroOpponentTag: string;
  onlineIntroFirstBadge: string;
  onlineIntroCountdown: (seconds: number) => string;
  onlineIntroPlayNowBtn: string;
  onlineWebAppTip: string;
  pwaInstallTitleBtn: string;
  pwaInstallHeaderBtn: string;
  pwaInstallAria: string;
  pwaInstallNativeAria: string;
  pwaModalTitle: string;
  pwaModalSub: string;
  pwaCloseAria: string;
  pwaIosHeading: string;
  pwaIosStep1: string;
  pwaIosStep2: string;
  pwaDesktopHeading: string;
  pwaDesktopStep1: string;
  pwaDesktopStep2: string;
  pwaCopyLink: string;
  pwaCopiedLink: string;
  pwaCopyFailed: string;
  closeBtn: string;
  offlineToast: string;
  languageSwitchAria: string;
  themeHintTitle: string;
  themeHintDesc: string;
  themeHintDismissBtn: string;
  themeHintCloseAria: string;
}

const VI_BUNDLE: TranslationBundle = {
  appName: 'Tic-Tac-Toe · Đấu Trí AI',
  pageTitle: 'Tic-Tac-Toe · Đấu Trí AI',
  tagline: 'Bàn cờ chiến thuật 3×3',
  appVersion: 'Phiên bản 5.0',
  gamesCountUnit: 'ván',
  formatGamesCount: (n) => `${n} ván`,
  formatWinsCount: (n) => `${n} thắng`,
  winsCountSuffix: 'thắng',
  winRatePrefix: 'Tỷ lệ',
  heroTitle: 'Đấu trí Tic-Tac-Toe cùng AI tối ưu',
  heroSubtitle:
    'Đấu đơn cùng AI Minimax, thách đấu người chơi thật trực tuyến qua mã phòng hoặc so tài 2 người trên cùng máy.',
  startGame: 'Bắt đầu ván đấu',
  openOnlineLobby: 'Mở phòng Online',
  settingsBtn: 'Cài đặt',
  settingsAria: 'Mở trang Cài đặt',
  selectPlayMode: 'Chọn chế độ chơi',
  playModeSubtitle: {
    solo_ai: 'Đấu đơn AI',
    online: 'Trực tuyến',
    local_2p: '2 người tại chỗ',
  },
  playModes: {
    solo_ai: { label: 'Đấu AI', ariaLabel: 'Chế độ Đấu với AI' },
    online: { label: 'Online', ariaLabel: 'Chế độ Thi đấu Online' },
    local_2p: { label: '2 Người', ariaLabel: 'Chế độ 2 Người chơi' },
  },
  onlineBannerTitle: 'Thi đấu trực tuyến thời gian thực',
  onlineBannerDesc:
    'Đăng nhập Google để ghép trận ngẫu nhiên hoặc tạo/nhập mã phòng 6 ký tự cùng bạn bè, đồng thời tự động đồng bộ lịch sử đấu lên đám mây.',
  onlineBannerNote:
    'Chế độ Đấu AI và 2 Người vẫn chơi miễn phí không cần đăng nhập.',
  local2pBannerTitle: 'Đối kháng 2 người chơi tại chỗ',
  local2pBannerDescPre: 'Người chơi 1 cầm quân ',
  local2pBannerDescMid: ' và Người chơi 2 cầm quân ',
  local2pBannerDescPost:
    ', luân phiên đánh trên cùng một bàn cờ và theo dõi tỷ số trực tiếp.',
  chooseDifficulty: 'Chọn độ khó AI',
  changeAnytime: 'Có thể đổi bất cứ lúc nào',
  difficulties: {
    easy: {
      label: 'Dễ',
      shortLabel: 'Dễ',
      fullLabel: 'Dễ',
      subtitle: 'Thân thiện cho người mới, AI thỉnh thoảng bỏ sót cơ hội',
    },
    medium: {
      label: 'Trung bình',
      shortLabel: 'Trung bình',
      fullLabel: 'Trung bình',
      subtitle: 'Phản xạ chiến thuật tốt, vẫn có thể bị đánh bại bằng thế gọng kìm',
    },
    unbeatable: {
      label: 'Tối đa',
      shortLabel: 'Tối đa',
      fullLabel: 'Tối đa (Minimax)',
      subtitle: 'Thuật toán Minimax cắt tỉa Alpha-Beta, tính toàn bộ nhánh tối ưu',
    },
  },
  selected: 'Đang chọn',
  select: 'Chọn',
  chooseYourMark: 'Chọn quân cờ của bạn',
  markXTitle: 'Quân X',
  markXSub: 'Bạn đi trước',
  markOTitle: 'Quân O',
  markOSub: 'AI đi trước',
  boardPalette: 'Bảng màu',
  themeLabels: {
    default: { label: 'Mặc định', ariaLabel: 'Bảng màu Mặc định' },
    ocean: { label: 'Đại dương', ariaLabel: 'Bảng màu Đại dương' },
    forest: { label: 'Rừng xanh', ariaLabel: 'Bảng màu Rừng xanh' },
    lavender: { label: 'Oải hương', ariaLabel: 'Bảng màu Oải hương' },
    sunset: { label: 'Hoàng hôn', ariaLabel: 'Bảng màu Hoàng hôn' },
  },
  displayModeLabels: {
    light: 'Sáng',
    dark: 'Tối',
    auto: 'Tự động',
  },
  titleFooterHint: 'Enter / Space Bắt đầu · Phím 1–9 Đánh cờ · H Gợi ý nước tối ưu · R Ván mới',
  backToTitle: 'Màn hình chính',
  backToTitleAria: 'Quay về màn hình chính',
  backAria: 'Quay lại',
  hintsLabel: 'Gợi ý [H]',
  hintsAria: 'Bật hoặc tắt gợi ý nước tối ưu (phím H)',
  muteAria: 'Tắt âm thanh (phím M)',
  unmuteAria: 'Bật âm thanh (phím M)',
  newGameBtn: 'Ván mới [R]',
  turnCountLabel: 'Nước',
  viewResult: 'Xem kết quả',
  statusHeadlines: {
    draw: 'Hòa cân não',
    p1Win: 'Người chơi 1 (X) thắng!',
    p2Win: 'Người chơi 2 (O) thắng!',
    playerWin: 'Bạn đã chiến thắng!',
    aiWin: 'AI giành chiến thắng',
    p1Turn: 'Lượt Người chơi 1 (X)',
    p2Turn: 'Lượt Người chơi 2 (O)',
    aiThinking: (mark) => `AI (${mark}) đang tính nước đi...`,
    playerTurn: (mark) => `Lượt của bạn (${mark})`,
  },
  insight2pTitle: 'Chế độ 2 người chơi',
  insight2pLastMove: (cellLabel, isOver, nextTurn) =>
    `Nước gần nhất tại ${cellLabel}. ${isOver ? 'Ván đấu đã kết thúc.' : `Đến lượt quân ${nextTurn}.`}`,
  insight2pOpening: (firstTurn) =>
    `Người chơi ${firstTurn} đi trước. Chọn một ô hoặc nhấn phím 1–9 để bắt đầu.`,
  insightAiTitle: 'Phân tích của AI',
  nodesUnit: 'nhánh',
  readyToCalculate: 'Sẵn sàng tính toán',
  aiThinkingDesc: 'Đang duyệt cây trò chơi Minimax để tìm nước đi tối ưu...',
  playerOpeningDesc: 'Hãy chọn một ô (hoặc nhấn phím 1–9) để mở màn ván đấu.',
  aiOpeningDesc: 'AI chuẩn bị đi nước mở màn đầu tiên...',
  gameFooterHint: 'Phím 1–9 Chọn ô · H Bật/tắt gợi ý Minimax · M Tắt/bật âm · R Ván mới',
  footerVs2P: 'Người chơi 1 (X) đấu với Người chơi 2 (O)',
  footerVsAI: (pMark, aMark) => `Bạn (${pMark}) đấu với AI (${aMark})`,
  boardGridAria: 'Bàn cờ Tic-Tac-Toe 3 nhân 3',
  boardCellAria: (num, posLabel, statusText) => `Ô ${num} (${posLabel}): ${statusText}`,
  boardCellOccupied: (mark) => `đã đánh ${mark}`,
  boardCellHint: (label) => `trống, gợi ý ${label}`,
  boardCellEmpty: 'trống',
  lastMoveBadge: 'Mới',
  statsAsideAria: 'Cài đặt và thống kê trận đấu',
  openingMark2P: 'Quân mở màn (2 Người)',
  p1First: 'Người chơi 1 đi trước',
  p2First: 'Người chơi 2 đi trước',
  p1MarkLabel: 'X · Người chơi 1',
  p2MarkLabel: 'O · Người chơi 2',
  aiLevelLabel: 'Cấp độ AI',
  yourMarkLabel: 'Quân cờ của bạn',
  xFirstShort: 'X · Đi trước',
  oSecondShort: 'O · Đi sau',
  p2ScoreboardTitle: 'Tỷ số 2 người chơi',
  resetBtn: 'Đặt lại',
  p1ScoreLabel: 'Người chơi 1 (X)',
  drawLabel: 'Hòa',
  p2ScoreLabel: 'Người chơi 2 (O)',
  p2StatsPreservedNote:
    'Thống kê AI tích lũy của bạn vẫn được giữ nguyên trong bộ nhớ trình duyệt khi chơi chế độ 2 người.',
  matchStatsTitle: 'Thống kê kết quả',
  totalGamesLabel: (n) => `Tổng: ${n} ván`,
  youWonLabel: 'Bạn thắng',
  aiWonLabel: 'AI thắng',
  winRateLabel: 'Tỷ lệ thắng',
  unbeatenRateLabel: 'Tỷ lệ bất bại',
  winStreakLabel: 'Chuỗi thắng',
  unbeatenStreakLabel: 'Chuỗi bất bại',
  bestPrefix: 'kỷ lục',
  byDifficultyTitle: 'Theo cấp độ AI',
  noGamesPlayed: 'Chưa đấu',
  recentHistoryTitle: 'Lịch sử gần đây',
  cancelBtn: 'Hủy',
  confirmClearBtn: 'Xác nhận xóa',
  clearStatsBtn: 'Xóa thống kê',
  emptyHistoryMsg:
    'Chưa có ván đấu nào hoàn tất. Hãy hoàn thành ván đầu tiên để xem lịch sử kết quả tại đây.',
  historyMark: (mark) => `Quân ${mark}`,
  historyMovesSec: (moves, sec) => `${moves} nước · ${sec}s`,
  outcomes: {
    win: 'Thắng',
    draw: 'Hòa',
    loss: 'Thua',
  },
  wdlShort: (w, d, l) => `${w}T · ${d}H · ${l}B`,
  trendTitle: 'Xu hướng 10 ván gần nhất',
  trendEmpty: 'Biểu đồ xu hướng Thắng / Hòa / Thua sẽ hiển thị sau ván đấu đầu tiên.',
  tooltipGame: (label) => `Ván ${label}`,
  tooltipMoves: (moves) => `${moves} nước`,
  modalSubtitles: {
    p2Draw: (moves) => `Hai người chơi chia điểm sau ${moves} nước đi.`,
    p2Win: (winner, moves) =>
      `Người chơi ${winner === 'X' ? '1 (X)' : '2 (O)'} hoàn thành 3 quân thẳng hàng sau ${moves} nước.`,
    playerWin: (diff, moves) =>
      `Bạn đã vượt qua AI ở cấp độ ${diff} chỉ trong ${moves} nước đi.`,
    draw: (diff, moves) =>
      `Thế trận cân bằng ở cấp độ ${diff} sau ${moves} nước đi.`,
    aiWin: (diff) =>
      `AI đã tận dụng sai sót để khép lại đường thắng ở cấp độ ${diff}.`,
    onlineWin: (opponent, moves) =>
      `Bạn đã vượt qua ${opponent} chỉ trong ${moves} nước đi.`,
    onlineDraw: (opponent, moves) =>
      `Thế trận cân bằng với ${opponent} sau ${moves} nước đi.`,
    onlineLoss: (opponent, moves) =>
      `${opponent} đã hoàn thành 3 quân thẳng hàng sau ${moves} nước đi.`,
  },
  modalMovesTile: 'Tổng nước',
  modalDurationTile: 'Thời gian',
  modalTotalGamesTile: 'Tổng số ván',
  modalUnbeatenStreakTile: 'Chuỗi bất bại',
  modalRoomCodeTile: 'Mã phòng',
  modal2PScoreLine: 'Tỷ số 2 người chơi',
  modalOverallRecordLine: 'Tổng thành tích hiện tại',
  modalRecordFull: (w, d, l) => `${w} Thắng · ${d} Hòa · ${l} Thua`,
  modalPlayAgain: 'Chơi ván mới',
  modalSwapMarks: 'Đổi quân X/O',
  modalInspectBoard: 'Xem bàn cờ',
  filterAll: 'Tất cả',
  filterEmptyMsg: 'Chưa có ván nào ở độ khó này.',
  replayTitle: 'Xem lại ván đấu',
  replayAria: 'Nhấn để xem lại bàn cờ kết thúc của ván này',
  replayHint: 'Nhấn vào từng ván để xem lại bàn cờ kết thúc',
  settingsTitle: 'Cài đặt',
  settingsLangSection: 'Ngôn ngữ / Language',
  settingsLangDesc: 'Chọn ngôn ngữ hiển thị cho toàn bộ ứng dụng',
  settingsAppearanceSection: 'Giao diện & Màu sắc',
  settingsDisplayMode: 'Chế độ hiển thị',
  settingsColorPalette: 'Bảng màu giao diện',
  settingsSoundSection: 'Âm thanh & Phản hồi',
  settingsSoundTitle: 'Âm thanh hiệu ứng',
  settingsSoundDesc: 'Phát âm khi đánh quân, bật gợi ý và kết thúc ván',
  settingsHapticsTitle: 'Rung phản hồi',
  settingsHapticsDesc: 'Rung khi chạm ô không hợp lệ hoặc thắng/thua (thiết bị hỗ trợ)',
  settingsAccountSection: 'Tài khoản & Đồng bộ',
  settingsAccountNotConnected: 'Chưa kết nối Firebase Web',
  settingsAccountNotConnectedDesc:
    'Cần thêm cấu hình firebaseConfig của dự án gen-lang-client-0944267758 để bật đăng nhập Google, ghép trận Online và đồng bộ đám mây với bản Android.',
  settingsOnlineRecord: 'Thành tích Online',
  settingsOpenOnlineSetup: 'Xem hướng dẫn kết nối Firebase',
  settingsDangerZone: 'Vùng nguy hiểm',
  settingsDangerDesc:
    'Khi kết nối tài khoản Firebase, bạn có thể xóa vĩnh viễn tài khoản và dữ liệu đám mây tại đây. Lịch sử offline trên máy vẫn được giữ lại.',
  settingsDeleteAccountBtn: 'Xóa tài khoản (cần đăng nhập)',
  settingsAboutSection: 'Thông tin',
  settingsVersionLabel: 'Phiên bản 5.0',
  onlineLobbyTitle: 'Phòng đấu Online',
  onlineLobbySub: 'Đồng bộ chung dữ liệu Firestore với bản app Android',
  onlinePendingBadge: 'Chờ kết nối firebaseConfig',
  onlineSetupStepsTitle: 'Cách bật đồng bộ với bản Android (3 bước nhanh)',
  onlineSetupStep1:
    'Trong Firebase Console của gen-lang-client-0944267758, bấm menu ☰ góc trên trái → bấm biểu tượng ⚙️ cạnh Project Overview → Project settings.',
  onlineSetupStep2:
    'Kéo xuống mục Your apps → bấm nút </> (Web) để thêm app web, rồi dán đoạn firebaseConfig gửi cho mình.',
  onlineSetupStep3:
    'Vào Authentication → Settings → nhấn mũi tên ← bên cạnh "User account linking" → mở Authorized domains và thêm domain bản web.',
  onlineProjectLabel: 'Project ID',
  onlineDbLabel: 'Database ID',
  onlineCollectionsLabel: 'Collection',
  onlinePlayOfflineBtn: 'Chơi Đấu AI offline ngay',
  onlineCopyDomainsBtn: 'Sao chép 2 domain web',
  onlineCopiedDomains: 'Đã sao chép domain',
  authSignInBtn: 'Đăng nhập với Google',
  authSigningIn: 'Đang đăng nhập...',
  authSignOutBtn: 'Đăng xuất',
  authSignedInAs: 'Đã đăng nhập',
  authSyncedBadge: 'Đã đồng bộ Firestore',
  authNotSignedInTitle: 'Chưa đăng nhập Google',
  authNotSignedInDesc:
    'Đăng nhập tài khoản Google để ghép trận Online thời gian thực và đồng bộ lịch sử đấu với bản app Android.',
  authDeleteConfirmTitle: 'Xóa vĩnh viễn tài khoản?',
  authDeleteConfirmDesc:
    'Tài khoản Google Firebase của bạn và toàn bộ dữ liệu trên đám mây (hồ sơ và lịch sử trận đấu) sẽ bị xóa vĩnh viễn. Dữ liệu offline trên máy này vẫn được giữ nguyên.',
  authDeleteConfirmBtn: 'Xác nhận xóa vĩnh viễn',
  authDeleting: 'Đang xóa tài khoản...',
  authDeleteSuccess: 'Đã xóa tài khoản và dữ liệu đám mây.',
  authDeleteRealBtn: 'Xóa tài khoản & dữ liệu đám mây',
  authSyncNowBtn: 'Đồng bộ ngay',
  authSyncing: 'Đang đồng bộ...',
  onlineQuickMatchBtn: 'Ghép trận ngẫu nhiên',
  onlineFindingMatch: 'Đang tìm phòng...',
  onlineCreatePrivateBtn: 'Tạo phòng riêng',
  onlineCreatePublicBtn: 'Tạo phòng công khai',
  onlineJoinCodeLabel: 'Vào bằng mã phòng',
  onlineJoinCodePlaceholder: 'VD: AB12CD',
  onlineJoinBtn: 'Vào phòng',
  onlinePublicRoomsTitle: 'Phòng công khai đang chờ',
  onlineNoPublicRooms: 'Chưa có phòng nào đang chờ. Bấm "Ghép trận ngẫu nhiên" để mở phòng mới!',
  onlineWaitingTitle: 'Đang chờ đối thủ vào phòng...',
  onlineWaitingDesc: 'Gửi mã phòng 6 ký tự này cho bạn bè hoặc đợi người chơi khác tham gia.',
  onlineRoomCodeLabel: 'Mã phòng',
  onlineCopyCodeBtn: 'Sao chép mã',
  onlineCopiedCode: 'Đã chép mã',
  onlineLeaveRoomBtn: 'Rời phòng',
  onlineRoomPrivateTag: 'Phòng riêng',
  onlineRoomPublicTag: 'Công khai',
  onlineOpponentLeftTitle: 'Đối thủ đã rời phòng',
  onlineOpponentLeftDesc: 'Trận đấu đã kết thúc do một người chơi rời khỏi phòng.',
  onlineBackToLobbyBtn: 'Về sảnh Online',
  onlineYourTurn: (mark) => `Lượt của bạn (${mark})`,
  onlineOpponentTurn: (name, mark) => `Lượt của ${name} (${mark})`,
  onlineYouWon: 'Bạn đã chiến thắng!',
  onlineOpponentWon: (name) => `${name} chiến thắng`,
  onlineRematchBtn: 'Tạo phòng mới',
  onlineRematchWaiting: (votes) => `Đang chờ đối thủ (${votes}/2)`,
  onlineVsLabel: (opponent) => `Đấu với ${opponent}`,
  onlineRoomCreatedAt: 'Đang chờ người chơi 2',
  onlineYourMarkIs: (mark) => `Bạn cầm quân ${mark}`,
  onlineIntroTitle: 'Sẵn sàng so găng!',
  onlineIntroYouFirst: (mark) => `Bạn cầm quân ${mark} và được đi nước đầu tiên.`,
  onlineIntroOpponentFirst: (opponent, oppMark, myMark) =>
    `${opponent} (${oppMark}) đi trước · bạn cầm quân ${myMark}.`,
  onlineIntroYouTag: 'Bạn',
  onlineIntroOpponentTag: 'Đối thủ',
  onlineIntroFirstBadge: 'Đi trước',
  onlineIntroCountdown: (seconds) => `Tự vào sau ${seconds}s`,
  onlineIntroPlayNowBtn: 'Vào trận ngay',
  onlineWebAppTip:
    'Mẹo: nếu đăng nhập báo lỗi khóa API Android, hãy bấm "+ Add app" → "</>" (Web) trên màn Tuan Bee của Firebase Console rồi gửi mình appId web.',
  pwaInstallTitleBtn: 'Cài ứng dụng (PWA)',
  pwaInstallHeaderBtn: 'Cài app',
  pwaInstallAria: 'Hướng dẫn cài đặt ứng dụng và chia sẻ web',
  pwaInstallNativeAria: 'Cài đặt ứng dụng Tic-Tac-Toe về thiết bị',
  pwaModalTitle: 'Cài đặt như ứng dụng (PWA)',
  pwaModalSub: 'Chạy độc lập ngoài trình duyệt và hỗ trợ chơi ngoại tuyến',
  pwaCloseAria: 'Đóng hướng dẫn cài đặt',
  pwaIosHeading: 'Trên iPhone / iPad (Safari):',
  pwaIosStep1: 'Nhấn nút Chia sẻ (Share) ở thanh công cụ Safari.',
  pwaIosStep2: 'Cuộn xuống và chọn Thêm vào Màn hình chính.',
  pwaDesktopHeading: 'Trên Chrome / Edge / Android:',
  pwaDesktopStep1:
    'Mở ứng dụng trong một tab trình duyệt độc lập (nếu đang xem trong khung nhúng).',
  pwaDesktopStep2:
    'Nhấn biểu tượng Cài đặt ứng dụng trên thanh địa chỉ hoặc vào menu trình duyệt → Cài đặt Tic-Tac-Toe.',
  pwaCopyLink: 'Sao chép liên kết web',
  pwaCopiedLink: 'Đã sao chép liên kết',
  pwaCopyFailed: 'Không thể sao chép tự động, hãy sao chép từ thanh địa chỉ',
  closeBtn: 'Đóng',
  offlineToast: 'Chế độ ngoại tuyến — Đang dùng bộ nhớ đệm',
  languageSwitchAria: 'Chuyển đổi ngôn ngữ nhanh',
  themeHintTitle: 'Đổi chủ đề & màu sắc',
  themeHintDesc: 'Chuyển Sáng/Tối và chọn 5 bảng màu ngay trong Cài đặt.',
  themeHintDismissBtn: 'Đã hiểu',
  themeHintCloseAria: 'Đóng gợi ý đổi chủ đề',
};

const EN_BUNDLE: TranslationBundle = {
  appName: 'Tic-Tac-Toe · AI Strategy',
  pageTitle: 'Tic-Tac-Toe · AI Strategy',
  tagline: '3×3 Tactical Arena',
  appVersion: 'Version 5.0',
  gamesCountUnit: 'games',
  formatGamesCount: (n) => `${n} ${n === 1 ? 'game' : 'games'}`,
  formatWinsCount: (n) => `${n} ${n === 1 ? 'win' : 'wins'}`,
  winsCountSuffix: 'wins',
  winRatePrefix: 'Win rate',
  heroTitle: 'Outsmart an optimal Tic-Tac-Toe AI',
  heroSubtitle:
    'Play solo against an optimal Minimax AI, challenge real players online via room codes, or duel 2 players locally on the same device.',
  startGame: 'Start Match',
  openOnlineLobby: 'Open Online Lobby',
  settingsBtn: 'Settings',
  settingsAria: 'Open Settings',
  selectPlayMode: 'Play Mode',
  playModeSubtitle: {
    solo_ai: 'Solo vs AI',
    online: 'Multiplayer',
    local_2p: 'Local pass & play',
  },
  playModes: {
    solo_ai: { label: 'vs AI', ariaLabel: 'Solo vs AI Mode' },
    online: { label: 'Online', ariaLabel: 'Online Multiplayer Mode' },
    local_2p: { label: '2 Players', ariaLabel: 'Local 2-Player Mode' },
  },
  onlineBannerTitle: 'Real-time online multiplayer',
  onlineBannerDesc:
    'Sign in with Google for random matchmaking or create/join a 6-character room code with friends, with automatic cloud history sync.',
  onlineBannerNote:
    'vs AI and 2-Player modes remain free to play offline with no sign-in required.',
  local2pBannerTitle: 'Local 2-Player Match',
  local2pBannerDescPre: 'Player 1 plays ',
  local2pBannerDescMid: ' and Player 2 plays ',
  local2pBannerDescPost:
    ', taking turns on the same board with a live head-to-head scoreboard.',
  chooseDifficulty: 'AI Difficulty',
  changeAnytime: 'Switch anytime',
  difficulties: {
    easy: {
      label: 'Easy',
      shortLabel: 'Easy',
      fullLabel: 'Easy',
      subtitle: 'Beginner-friendly; AI occasionally misses tactical openings',
    },
    medium: {
      label: 'Medium',
      shortLabel: 'Medium',
      fullLabel: 'Medium',
      subtitle: 'Solid tactical play, still vulnerable to double-fork traps',
    },
    unbeatable: {
      label: 'Optimal',
      shortLabel: 'Optimal',
      fullLabel: 'Optimal (Minimax)',
      subtitle: 'Full Alpha-Beta pruned Minimax evaluating every optimal branch',
    },
  },
  selected: 'Selected',
  select: 'Select',
  chooseYourMark: 'Choose Your Mark',
  markXTitle: 'Play as X',
  markXSub: 'You go first',
  markOTitle: 'Play as O',
  markOSub: 'AI goes first',
  boardPalette: 'Color Palette',
  themeLabels: {
    default: { label: 'Default', ariaLabel: 'Default Color Palette' },
    ocean: { label: 'Ocean', ariaLabel: 'Ocean Color Palette' },
    forest: { label: 'Forest', ariaLabel: 'Forest Color Palette' },
    lavender: { label: 'Lavender', ariaLabel: 'Lavender Color Palette' },
    sunset: { label: 'Sunset', ariaLabel: 'Sunset Color Palette' },
  },
  displayModeLabels: {
    light: 'Light',
    dark: 'Dark',
    auto: 'Auto',
  },
  titleFooterHint: 'Enter / Space Start · Keys 1–9 Place mark · H Optimal hints · R New round',
  backToTitle: 'Main Menu',
  backToTitleAria: 'Return to main menu',
  backAria: 'Back',
  hintsLabel: 'Hints [H]',
  hintsAria: 'Toggle optimal move hints (key H)',
  muteAria: 'Mute sound (key M)',
  unmuteAria: 'Unmute sound (key M)',
  newGameBtn: 'New [R]',
  turnCountLabel: 'Move',
  viewResult: 'View Result',
  statusHeadlines: {
    draw: 'Hard-Fought Draw!',
    p1Win: 'Player 1 (X) Wins!',
    p2Win: 'Player 2 (O) Wins!',
    playerWin: 'You Won!',
    aiWin: 'AI Wins',
    p1Turn: "Player 1's Turn (X)",
    p2Turn: "Player 2's Turn (O)",
    aiThinking: (mark) => `AI (${mark}) is thinking...`,
    playerTurn: (mark) => `Your Turn (${mark})`,
  },
  insight2pTitle: '2-Player Mode',
  insight2pLastMove: (cellLabel, isOver, nextTurn) =>
    `Last move at ${cellLabel}. ${isOver ? 'Match complete.' : `${nextTurn} to play next.`}`,
  insight2pOpening: (firstTurn) =>
    `Player ${firstTurn} goes first. Pick any square or press 1–9 to start.`,
  insightAiTitle: 'AI Tactical Insight',
  nodesUnit: 'nodes',
  readyToCalculate: 'Ready to calculate',
  aiThinkingDesc: 'Searching the Minimax game tree for the optimal move...',
  playerOpeningDesc: 'Pick any square (or press keys 1–9) to open the match.',
  aiOpeningDesc: 'AI is preparing its opening move...',
  gameFooterHint: 'Keys 1–9 Pick square · H Toggle Minimax hints · M Mute/unmute · R New match',
  footerVs2P: 'Player 1 (X) vs Player 2 (O)',
  footerVsAI: (pMark, aMark) => `You (${pMark}) vs AI (${aMark})`,
  boardGridAria: '3 by 3 Tic-Tac-Toe board',
  boardCellAria: (num, posLabel, statusText) => `Cell ${num} (${posLabel}): ${statusText}`,
  boardCellOccupied: (mark) => `marked ${mark}`,
  boardCellHint: (label) => `empty, hint ${label}`,
  boardCellEmpty: 'empty',
  lastMoveBadge: 'New',
  statsAsideAria: 'Match settings and statistics',
  openingMark2P: 'Opening Mark (2P)',
  p1First: 'Player 1 goes first',
  p2First: 'Player 2 goes first',
  p1MarkLabel: 'X · Player 1',
  p2MarkLabel: 'O · Player 2',
  aiLevelLabel: 'AI Difficulty',
  yourMarkLabel: 'Your Mark',
  xFirstShort: 'X · First',
  oSecondShort: 'O · Second',
  p2ScoreboardTitle: '2-Player Scoreboard',
  resetBtn: 'Reset',
  p1ScoreLabel: 'Player 1 (X)',
  drawLabel: 'Draws',
  p2ScoreLabel: 'Player 2 (O)',
  p2StatsPreservedNote:
    'Your cumulative AI statistics remain safely stored while playing 2-Player mode.',
  matchStatsTitle: 'Match Statistics',
  totalGamesLabel: (n) => `Total: ${n} ${n === 1 ? 'game' : 'games'}`,
  youWonLabel: 'You Won',
  aiWonLabel: 'AI Won',
  winRateLabel: 'Win Rate',
  unbeatenRateLabel: 'Unbeaten Rate',
  winStreakLabel: 'Win Streak',
  unbeatenStreakLabel: 'Unbeaten Streak',
  bestPrefix: 'best',
  byDifficultyTitle: 'By AI Difficulty',
  noGamesPlayed: 'Not played',
  recentHistoryTitle: 'Recent Matches',
  cancelBtn: 'Cancel',
  confirmClearBtn: 'Confirm Clear',
  clearStatsBtn: 'Clear stats',
  emptyHistoryMsg:
    'No completed matches yet. Finish your first game to see match history here.',
  historyMark: (mark) => `Mark ${mark}`,
  historyMovesSec: (moves, sec) => `${moves} moves · ${sec}s`,
  outcomes: {
    win: 'Win',
    draw: 'Draw',
    loss: 'Loss',
  },
  wdlShort: (w, d, l) => `${w}W · ${d}D · ${l}L`,
  trendTitle: 'Last 10 Games Trend',
  trendEmpty: 'The Win / Draw / Loss trend chart will appear after your first match.',
  tooltipGame: (label) => `Game ${label}`,
  tooltipMoves: (moves) => `${moves} moves`,
  modalSubtitles: {
    p2Draw: (moves) => `Both players split the point after ${moves} moves.`,
    p2Win: (winner, moves) =>
      `Player ${winner === 'X' ? '1 (X)' : '2 (O)'} completed 3 in a row in ${moves} moves.`,
    playerWin: (diff, moves) =>
      `You defeated the ${diff} AI in just ${moves} moves.`,
    draw: (diff, moves) =>
      `Balanced match at ${diff} difficulty after ${moves} moves.`,
    aiWin: (diff) =>
      `The ${diff} AI capitalized on an opening to close out the line.`,
    onlineWin: (opponent, moves) =>
      `You defeated ${opponent} in just ${moves} moves.`,
    onlineDraw: (opponent, moves) =>
      `Balanced match against ${opponent} after ${moves} moves.`,
    onlineLoss: (opponent, moves) =>
      `${opponent} completed 3 in a row in ${moves} moves.`,
  },
  modalMovesTile: 'Moves',
  modalDurationTile: 'Time',
  modalTotalGamesTile: 'Total Games',
  modalUnbeatenStreakTile: 'Unbeaten Streak',
  modalRoomCodeTile: 'Room',
  modal2PScoreLine: '2-Player Score',
  modalOverallRecordLine: 'Overall Record',
  modalRecordFull: (w, d, l) =>
    `${w} ${w === 1 ? 'Win' : 'Wins'} · ${d} ${d === 1 ? 'Draw' : 'Draws'} · ${l} ${l === 1 ? 'Loss' : 'Losses'}`,
  modalPlayAgain: 'Play Again',
  modalSwapMarks: 'Swap X/O',
  modalInspectBoard: 'Inspect Board',
  filterAll: 'All',
  filterEmptyMsg: 'No matches recorded at this difficulty yet.',
  replayTitle: 'Match Board Replay',
  replayAria: 'View final board snapshot for this match',
  replayHint: 'Click any match to view its final board',
  settingsTitle: 'Settings',
  settingsLangSection: 'Language / Ngôn ngữ',
  settingsLangDesc: 'Choose the display language for the entire app',
  settingsAppearanceSection: 'Appearance & Colors',
  settingsDisplayMode: 'Display Mode',
  settingsColorPalette: 'Color Palette',
  settingsSoundSection: 'Sound & Haptics',
  settingsSoundTitle: 'Sound Effects',
  settingsSoundDesc: 'Play audio on moves, hints, and match results',
  settingsHapticsTitle: 'Haptic Feedback',
  settingsHapticsDesc: 'Vibrate on invalid taps or win/loss (supported devices)',
  settingsAccountSection: 'Account & Cloud Sync',
  settingsAccountNotConnected: 'Firebase Web not linked yet',
  settingsAccountNotConnectedDesc:
    'Add the web firebaseConfig from gen-lang-client-0944267758 to enable Google Sign-In, Online rooms, and cloud sync with the Android app.',
  settingsOnlineRecord: 'Online Record',
  settingsOpenOnlineSetup: 'View Firebase connection guide',
  settingsDangerZone: 'Danger Zone',
  settingsDangerDesc:
    'Once signed in with Firebase, you can permanently delete your account and cloud data here. Offline match history stays on your device.',
  settingsDeleteAccountBtn: 'Delete Account (sign-in required)',
  settingsAboutSection: 'About',
  settingsVersionLabel: 'Version 5.0',
  onlineLobbyTitle: 'Online Lobby',
  onlineLobbySub: 'Shares the same Firestore schema as the Android app',
  onlinePendingBadge: 'Waiting for firebaseConfig',
  onlineSetupStepsTitle: 'Connect to the Android Firebase project (3 quick steps)',
  onlineSetupStep1:
    'In Firebase Console for gen-lang-client-0944267758, open the ☰ menu → tap ⚙️ next to Project Overview → Project settings.',
  onlineSetupStep2:
    'Scroll to Your apps → tap </> (Web) to add a web app, then paste the firebaseConfig snippet here.',
  onlineSetupStep3:
    'Open Authentication → Settings → tap the ← arrow next to "User account linking" → open Authorized domains and add the web domains.',
  onlineProjectLabel: 'Project ID',
  onlineDbLabel: 'Database ID',
  onlineCollectionsLabel: 'Collections',
  onlinePlayOfflineBtn: 'Play vs AI offline now',
  onlineCopyDomainsBtn: 'Copy 2 web domains',
  onlineCopiedDomains: 'Domains copied',
  authSignInBtn: 'Sign in with Google',
  authSigningIn: 'Signing in...',
  authSignOutBtn: 'Sign out',
  authSignedInAs: 'Signed in',
  authSyncedBadge: 'Synced with Firestore',
  authNotSignedInTitle: 'Not signed in',
  authNotSignedInDesc:
    'Sign in with Google for real-time Online multiplayer and cloud match sync with the Android app.',
  authDeleteConfirmTitle: 'Permanently delete account?',
  authDeleteConfirmDesc:
    'Your Firebase account and all cloud data (profile and match history) will be permanently deleted. Offline stats on this device stay untouched.',
  authDeleteConfirmBtn: 'Yes, delete permanently',
  authDeleting: 'Deleting account...',
  authDeleteSuccess: 'Account and cloud data deleted.',
  authDeleteRealBtn: 'Delete account & cloud data',
  authSyncNowBtn: 'Sync now',
  authSyncing: 'Syncing...',
  onlineQuickMatchBtn: 'Quick Match',
  onlineFindingMatch: 'Finding match...',
  onlineCreatePrivateBtn: 'Create Private Room',
  onlineCreatePublicBtn: 'Create Public Room',
  onlineJoinCodeLabel: 'Join with Room Code',
  onlineJoinCodePlaceholder: 'e.g. AB12CD',
  onlineJoinBtn: 'Join',
  onlinePublicRoomsTitle: 'Open Public Rooms',
  onlineNoPublicRooms: 'No rooms waiting right now. Tap "Quick Match" to host one!',
  onlineWaitingTitle: 'Waiting for an opponent...',
  onlineWaitingDesc: 'Share this 6-character code with a friend or wait for someone to join.',
  onlineRoomCodeLabel: 'Room Code',
  onlineCopyCodeBtn: 'Copy code',
  onlineCopiedCode: 'Copied',
  onlineLeaveRoomBtn: 'Leave Room',
  onlineRoomPrivateTag: 'Private',
  onlineRoomPublicTag: 'Public',
  onlineOpponentLeftTitle: 'Opponent left the room',
  onlineOpponentLeftDesc: 'This match ended because a player left the room.',
  onlineBackToLobbyBtn: 'Back to Lobby',
  onlineYourTurn: (mark) => `Your Turn (${mark})`,
  onlineOpponentTurn: (name, mark) => `${name}'s Turn (${mark})`,
  onlineYouWon: 'You Won!',
  onlineOpponentWon: (name) => `${name} Wins`,
  onlineRematchBtn: 'New Room',
  onlineRematchWaiting: (votes) => `Waiting for opponent (${votes}/2)`,
  onlineVsLabel: (opponent) => `vs ${opponent}`,
  onlineRoomCreatedAt: 'Waiting for Player 2',
  onlineYourMarkIs: (mark) => `You play as ${mark}`,
  onlineIntroTitle: 'Match Ready!',
  onlineIntroYouFirst: (mark) => `You play as ${mark} and make the opening move.`,
  onlineIntroOpponentFirst: (opponent, oppMark, myMark) =>
    `${opponent} (${oppMark}) moves first · you play as ${myMark}.`,
  onlineIntroYouTag: 'You',
  onlineIntroOpponentTag: 'Opponent',
  onlineIntroFirstBadge: 'First',
  onlineIntroCountdown: (seconds) => `Starts in ${seconds}s`,
  onlineIntroPlayNowBtn: 'Play Now',
  onlineWebAppTip:
    'Tip: if Google Sign-In reports an Android-restricted API key, tap "+ Add app" → "</>" (Web) on the Tuan Bee Firebase screen and send over the web appId.',
  pwaInstallTitleBtn: 'Install App (PWA)',
  pwaInstallHeaderBtn: 'Install',
  pwaInstallAria: 'App installation guide and share link',
  pwaInstallNativeAria: 'Install Tic-Tac-Toe app on your device',
  pwaModalTitle: 'Install as an App (PWA)',
  pwaModalSub: 'Run standalone outside the browser with offline support',
  pwaCloseAria: 'Close installation guide',
  pwaIosHeading: 'On iPhone / iPad (Safari):',
  pwaIosStep1: 'Tap the Share button in the Safari toolbar.',
  pwaIosStep2: 'Scroll down and tap Add to Home Screen.',
  pwaDesktopHeading: 'On Chrome / Edge / Android:',
  pwaDesktopStep1:
    'Open the app in a standalone browser tab if viewing inside an embedded frame.',
  pwaDesktopStep2:
    'Click the Install App icon in the address bar or open the browser menu → Install Tic-Tac-Toe.',
  pwaCopyLink: 'Copy Web Link',
  pwaCopiedLink: 'Link Copied',
  pwaCopyFailed: 'Auto-copy blocked — please copy the URL from the address bar',
  closeBtn: 'Close',
  offlineToast: 'Offline Mode — Using cached assets',
  languageSwitchAria: 'Switch language',
  themeHintTitle: 'Themes & Colors',
  themeHintDesc: 'Switch Light/Dark mode and 5 color palettes in Settings.',
  themeHintDismissBtn: 'Got it',
  themeHintCloseAria: 'Dismiss theme tip',
};

const BUNDLES: Record<Language, TranslationBundle> = {
  vi: VI_BUNDLE,
  en: EN_BUNDLE,
};

export function getTranslations(language: Language): TranslationBundle {
  return BUNDLES[language] ?? VI_BUNDLE;
}
