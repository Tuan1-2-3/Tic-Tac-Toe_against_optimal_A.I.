import type { BoardTheme, Difficulty, Language, MatchOutcome, PlayMode, PlayerMark } from './types';

export function isValidLanguage(value: unknown): value is Language {
  return value === 'vi' || value === 'en';
}

export interface TranslationBundle {
  appName: string;
  pageTitle: string;
  tagline: string;
  gamesCountUnit: string;
  formatGamesCount: (n: number) => string;
  formatWinsCount: (n: number) => string;
  winsCountSuffix: string;
  winRatePrefix: string;
  heroTitle: string;
  heroSubtitle: string;
  startGame: string;
  selectPlayMode: string;
  playModeSubtitle: Record<PlayMode, string>;
  playModes: Record<PlayMode, { label: string; ariaLabel: string }>;
  tournamentBannerDesc: string;
  local2pBannerTitle: string;
  local2pBannerDescPre: string;
  local2pBannerDescMid: string;
  local2pBannerDescPost: string;
  chooseDifficulty: string;
  changeAnytime: string;
  difficulties: Record<Difficulty, { label: string; shortLabel: string; fullLabel: string; subtitle: string }>;
  selected: string;
  select: string;
  chooseYourMark: string;
  markXTitle: string;
  markXSub: string;
  markOTitle: string;
  markOSub: string;
  boardPalette: string;
  themeLabels: Record<BoardTheme, { label: string; ariaLabel: string }>;
  titleFooterHint: string;
  backToTitle: string;
  backToTitleAria: string;
  headerTournamentStreak: string;
  hintsLabel: string;
  hintsAria: string;
  muteAria: string;
  unmuteAria: string;
  nextRoundBtn: string;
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
  tournamentStreakTitle: string;
  resetSession: string;
  consecutiveWins: string;
  sessionBest: string;
  currentSessionGames: (games: number) => string;
  wdlShort: (w: number, d: number, l: number) => string;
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
  };
  modalMovesTile: string;
  modalDurationTile: string;
  modalTotalGamesTile: string;
  modalTournamentStreakTile: string;
  modalUnbeatenStreakTile: string;
  modal2PScoreLine: string;
  modalTournamentSessionLine: (best: number) => string;
  modalOverallRecordLine: string;
  modalRecordFull: (w: number, d: number, l: number) => string;
  modalNextRound: string;
  modalPlayAgain: string;
  modalSwapMarks: string;
  modalInspectBoard: string;
  filterAll: string;
  filterEmptyMsg: string;
  replayTitle: string;
  replayAria: string;
  replayHint: string;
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
}

const VI_BUNDLE: TranslationBundle = {
  appName: 'Tic-Tac-Toe · Đấu Trí AI',
  pageTitle: 'Tic-Tac-Toe · Đấu Trí AI',
  tagline: 'Bàn cờ chiến thuật 3×3',
  gamesCountUnit: 'ván',
  formatGamesCount: (n) => `${n} ván`,
  formatWinsCount: (n) => `${n} thắng`,
  winsCountSuffix: 'thắng',
  winRatePrefix: 'Tỷ lệ',
  heroTitle: 'Đấu trí Tic-Tac-Toe cùng AI tối ưu',
  heroSubtitle:
    'Chơi đơn cùng AI thông minh, leo chuỗi thắng liên tiếp ở Chế độ Giải đấu hoặc so tài trực tiếp 2 người chơi trên cùng bàn cờ.',
  startGame: 'Bắt đầu ván đấu',
  selectPlayMode: 'Chọn chế độ chơi',
  playModeSubtitle: {
    solo_ai: 'Đấu đơn AI',
    tournament: 'Giải đấu phiên',
    local_2p: '2 người tại chỗ',
  },
  playModes: {
    solo_ai: { label: 'Đấu AI', ariaLabel: 'Chế độ Đấu với AI' },
    tournament: { label: 'Giải đấu', ariaLabel: 'Chế độ Giải đấu (Tournament Mode)' },
    local_2p: { label: '2 Người', ariaLabel: 'Chế độ 2 Người chơi (2 Player Mode)' },
  },
  tournamentBannerDesc:
    'Tính chuỗi thắng liên tiếp theo phiên đấu giải và giữ nguyên mọi thống kê tích lũy qua từng ván.',
  local2pBannerTitle: 'Đối kháng 2 người chơi tại chỗ',
  local2pBannerDescPre: 'Người chơi 1 cầm quân ',
  local2pBannerDescMid: ' và Người chơi 2 cầm quân ',
  local2pBannerDescPost: ', luân phiên đánh trên cùng một bàn cờ và theo dõi tỷ số trực tiếp.',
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
  boardPalette: 'Bảng màu bàn cờ',
  themeLabels: {
    classic: { label: 'Cổ điển', ariaLabel: 'Bảng màu Cổ điển (Classic)' },
    ocean: { label: 'Đại dương', ariaLabel: 'Bảng màu Đại dương (Ocean)' },
    dark: { label: 'Chế độ tối', ariaLabel: 'Bảng màu Chế độ tối (Dark Mode)' },
  },
  titleFooterHint: 'Enter / Space Bắt đầu · Phím 1–9 Đánh cờ · H Gợi ý nước tối ưu · R Ván mới',
  backToTitle: 'Màn hình chính',
  backToTitleAria: 'Quay về màn hình chính',
  headerTournamentStreak: 'Chuỗi giải đấu:',
  hintsLabel: 'Gợi ý [H]',
  hintsAria: 'Bật hoặc tắt gợi ý nước tối ưu (phím H)',
  muteAria: 'Tắt âm thanh (phím M)',
  unmuteAria: 'Bật âm thanh (phím M)',
  nextRoundBtn: 'Ván tiếp [R]',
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
  tournamentStreakTitle: 'Chuỗi thắng giải đấu',
  resetSession: 'Đặt lại phiên',
  consecutiveWins: 'trận thắng liên tiếp',
  sessionBest: 'Kỷ lục phiên:',
  currentSessionGames: (games) => `Phiên hiện tại (${games} ván)`,
  wdlShort: (w, d, l) => `${w}T · ${d}H · ${l}B`,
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
  },
  modalMovesTile: 'Tổng nước',
  modalDurationTile: 'Thời gian',
  modalTotalGamesTile: 'Tổng số ván',
  modalTournamentStreakTile: 'Chuỗi giải đấu',
  modalUnbeatenStreakTile: 'Chuỗi bất bại',
  modal2PScoreLine: 'Tỷ số 2 người chơi',
  modalTournamentSessionLine: (best) => `Phiên giải đấu (Kỷ lục ${best})`,
  modalOverallRecordLine: 'Tổng thành tích hiện tại',
  modalRecordFull: (w, d, l) => `${w} Thắng · ${d} Hòa · ${l} Thua`,
  modalNextRound: 'Ván tiếp theo',
  modalPlayAgain: 'Chơi ván mới',
  modalSwapMarks: 'Đổi quân X/O',
  modalInspectBoard: 'Xem bàn cờ',
  filterAll: 'Tất cả',
  filterEmptyMsg: 'Chưa có ván nào ở độ khó này.',
  replayTitle: 'Xem lại ván đấu',
  replayAria: 'Nhấn để xem lại bàn cờ kết thúc của ván này',
  replayHint: 'Nhấn vào từng ván để xem lại bàn cờ kết thúc',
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
  pwaDesktopStep1: 'Mở ứng dụng trong một tab trình duyệt độc lập (nếu đang xem trong khung nhúng).',
  pwaDesktopStep2:
    'Nhấn biểu tượng Cài đặt ứng dụng trên thanh địa chỉ hoặc vào menu trình duyệt → Cài đặt Tic-Tac-Toe · Đấu Trí AI.',
  pwaCopyLink: 'Sao chép liên kết web',
  pwaCopiedLink: 'Đã sao chép liên kết',
  pwaCopyFailed: 'Không thể sao chép tự động, hãy sao chép từ thanh địa chỉ',
  closeBtn: 'Đóng',
  offlineToast: 'Chế độ ngoại tuyến — Đang dùng bộ nhớ đệm',
};

const EN_BUNDLE: TranslationBundle = {
  appName: 'Tic-Tac-Toe · AI Strategy',
  pageTitle: 'Tic-Tac-Toe · AI Strategy',
  tagline: '3×3 Tactical Arena',
  gamesCountUnit: 'games',
  formatGamesCount: (n) => `${n} ${n === 1 ? 'game' : 'games'}`,
  formatWinsCount: (n) => `${n} ${n === 1 ? 'win' : 'wins'}`,
  winsCountSuffix: 'wins',
  winRatePrefix: 'Win rate',
  heroTitle: 'Outsmart an optimal Tic-Tac-Toe AI',
  heroSubtitle:
    'Play solo against an adaptive Minimax AI, climb win streaks in Tournament Mode, or challenge a friend in local 2-Player mode.',
  startGame: 'Start Match',
  selectPlayMode: 'Play Mode',
  playModeSubtitle: {
    solo_ai: 'Solo vs AI',
    tournament: 'Session streak',
    local_2p: 'Local pass & play',
  },
  playModes: {
    solo_ai: { label: 'vs AI', ariaLabel: 'Solo vs AI Mode' },
    tournament: { label: 'Tournament', ariaLabel: 'Tournament Mode' },
    local_2p: { label: '2 Players', ariaLabel: 'Local 2-Player Mode' },
  },
  tournamentBannerDesc:
    'Tracks your consecutive session win streak while preserving all cumulative statistics across rounds.',
  local2pBannerTitle: 'Local 2-Player Match',
  local2pBannerDescPre: 'Player 1 plays ',
  local2pBannerDescMid: ' and Player 2 plays ',
  local2pBannerDescPost: ', taking turns on the same board with a live head-to-head scoreboard.',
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
      label: 'Unbeatable',
      shortLabel: 'Max',
      fullLabel: 'Unbeatable (Minimax)',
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
  boardPalette: 'Board Palette',
  themeLabels: {
    classic: { label: 'Classic', ariaLabel: 'Classic Color Palette' },
    ocean: { label: 'Ocean', ariaLabel: 'Ocean Color Palette' },
    dark: { label: 'Dark Mode', ariaLabel: 'Dark Mode Palette' },
  },
  titleFooterHint: 'Enter / Space Start · Keys 1–9 Place mark · H Optimal hints · R New round',
  backToTitle: 'Main Menu',
  backToTitleAria: 'Return to main menu',
  headerTournamentStreak: 'Tournament streak:',
  hintsLabel: 'Hints [H]',
  hintsAria: 'Toggle optimal move hints (key H)',
  muteAria: 'Mute sound (key M)',
  unmuteAria: 'Unmute sound (key M)',
  nextRoundBtn: 'Next [R]',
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
  tournamentStreakTitle: 'Tournament Win Streak',
  resetSession: 'Reset session',
  consecutiveWins: 'consecutive wins',
  sessionBest: 'Session best:',
  currentSessionGames: (games) => `Current session (${games} ${games === 1 ? 'game' : 'games'})`,
  wdlShort: (w, d, l) => `${w}W · ${d}D · ${l}L`,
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
  },
  modalMovesTile: 'Moves',
  modalDurationTile: 'Time',
  modalTotalGamesTile: 'Total Games',
  modalTournamentStreakTile: 'Tourney Streak',
  modalUnbeatenStreakTile: 'Unbeaten Streak',
  modal2PScoreLine: '2-Player Score',
  modalTournamentSessionLine: (best) => `Tournament Session (Best ${best})`,
  modalOverallRecordLine: 'Overall Record',
  modalRecordFull: (w, d, l) =>
    `${w} ${w === 1 ? 'Win' : 'Wins'} · ${d} ${d === 1 ? 'Draw' : 'Draws'} · ${l} ${l === 1 ? 'Loss' : 'Losses'}`,
  modalNextRound: 'Next Round',
  modalPlayAgain: 'Play Again',
  modalSwapMarks: 'Swap X/O',
  modalInspectBoard: 'Inspect Board',
  filterAll: 'All',
  filterEmptyMsg: 'No matches recorded at this difficulty yet.',
  replayTitle: 'Match Board Replay',
  replayAria: 'View final board snapshot for this match',
  replayHint: 'Click any match to view its final board',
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
  pwaDesktopStep1: 'Open the app in a standalone browser tab if viewing inside an embedded frame.',
  pwaDesktopStep2:
    'Click the Install App icon in the address bar or open the browser menu → Install Tic-Tac-Toe.',
  pwaCopyLink: 'Copy Web Link',
  pwaCopiedLink: 'Link Copied',
  pwaCopyFailed: 'Auto-copy blocked — please copy the URL from the address bar',
  closeBtn: 'Close',
  offlineToast: 'Offline Mode — Using cached assets',
};

const BUNDLES: Record<Language, TranslationBundle> = {
  vi: VI_BUNDLE,
  en: EN_BUNDLE,
};

export function getTranslations(language: Language): TranslationBundle {
  return BUNDLES[language] ?? VI_BUNDLE;
}
