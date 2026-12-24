import type {
  AlertRule,
  DigestSetting,
  DiscussionComment,
  MarketIndexData,
  MarketIndexKey,
  NewsItem,
  StockRecord,
  StockSearchItem,
} from '../types/stock';

export const NEWS_IMAGES = {
  finance:
    'https://lh3.googleusercontent.com/aida/ALJJyrATm7Bsl1TorAgjBlMPr6PxMndtnd7u2EzLlBnskb-C23rphghuBnNQp9S3u9d58nvSe9pNbBnYFhGN5u00squQd_7AAnujcm8RKe46fz-gEtsYISmx3Z5NTtydkk25Tv-FTXZCdaTPBApzN8VWPB6TXZ4mJ3WMVX6ZEDrDkFvL1jdVhht6BZCcSJhccYrlF0HagABjybBZoSvgAFf85DOu5rAYA-r425ICSZEewos-ymtFPjUOQHSoexghvMQ',
  datacenter:
    'https://lh3.googleusercontent.com/aida/ALJJyrCnV4p2YnS2EOJ5nPtAQDadcKQi8WUHh61hXljovMgZdIZq4ibnksdW4mVtiFPvvVQennNJkSEHSJaNMx25-62vAPuceOZJ1u97LQicDxEtxHaiRJx6BwYvRF-MF16kIjWLRYnu4ZKtz44y-cwPYatGORbngARjAGkRQpjsJ2WhXYictE5yKyAzg7TRKghujbD2g26jgFvsScbt6N2zxIkEzAwq0lz4VE-uBFeczLiM_4a2jqt3WWTeSlOK',
  semiconductor:
    'https://lh3.googleusercontent.com/aida/ALJJyrD8E9ksXm9E2JoUPHeXVX_3ZYxwX6sOo2uSOHfdJXGdSgeSaB4Jfak8fbFWtubqU14uaEE-rGObA_feM3a4S6aFx2BUDufqo-xDn71un0gbTMScINku9vXyuih5MOqU8RFT5D4KxknXqMsBxS1G_OuPVghcYLJ57DDWg9qtljwxPY-WS7FH3Net0izuHQMRJK0d_roLQxONZhPT2BxSCshWSE1-XDtCiDi0rQIftRtXGbSv9kGO8Tyi83GkvaVU6g',
} as const;

export function getNewsImageMeta(item: NewsItem): { src: string; caption: string } {
  if (item.image) {
    return {
      src: item.image,
      caption: item.caption || '圖說：相關產業與市場現場實景（資料照）',
    };
  }
  if (item.category === '法人籌碼') {
    return {
      src: NEWS_IMAGES.finance,
      caption: '圖說：全球金融市場交易與法人資金動向（資料照）',
    };
  }
  if (item.category === '法說與財報') {
    return {
      src: NEWS_IMAGES.datacenter,
      caption: '圖說：企業雲端與 AI 資料中心基礎建設布局（資料照）',
    };
  }
  return {
    src: NEWS_IMAGES.semiconductor,
    caption: '圖說：先進製程與科技供應鏈產線實景（資料照）',
  };
}

export function buildFullParagraphs(stock: { ticker: string; name: string }, item: NewsItem): string[] {
  if (Array.isArray(item.fullBody) && item.fullBody.length > 0) {
    return item.fullBody;
  }
  const label = `${stock.ticker} ${stock.name}`;
  return [
    item.summary,
    `法人機構進一步分析，${label} 近期受惠於核心產品線需求穩健與高毛利業務比重提升，在 ${item.category} 面向展現出優於同業的營運韌性，市場普遍預期下一季營收與獲利表現將維持正向成長軌道。`,
    '觀察盤面交易節奏與籌碼結構，短線資金在重要均線附近承接意願明確，後續建議投資人持續追蹤公司即將公布的月營收數據、法說會資本支出指引以及國際同業財報表現，作為中長線布局的參考依據。',
  ];
}

export const INITIAL_STOCK_DB: Record<string, StockRecord> = {
  '2330': {
    ticker: '2330',
    name: '台積電',
    sector: '半導體業 · 上市',
    price: '1,055.00',
    change: '▲ +15.00 (+1.44%)',
    isUp: true,
    news: [
      {
        title: '台積電 2 奈米試產良率優於預期，北美 AI 大客戶訂單能見度看至 2027 年',
        source: '經濟日報',
        time: '今天 14:15',
        category: '產業動態',
        summary:
          '供應鏈消息指出，台積電新竹寶山廠 2 奈米試產進度順利，良率表現超前原定目標，明年下半年將如期進入量產階段，吸引多家高效能運算與手機晶片大廠提前鎖定產能。',
      },
      {
        title: '外資連三日買超台積電逾 1.8 萬張，目標價上看 1,250 元',
        source: '工商時報',
        time: '今天 11:40',
        category: '法人籌碼',
        summary:
          '受惠先進製程漲價效應與 CoWoS 產能倍增計畫，三大法人今日合計買超台積電，美系外資最新報告重申「加碼」評等，看好明年毛利率維持高檔水準。',
      },
      {
        title: '台積電亞利桑那二廠設備進機啟動，明年資本支出估維持高檔',
        source: '鉅亨網',
        time: '昨天 17:30',
        category: '法說與財報',
        summary:
          '隨美國新廠第一期工程穩步推進，二廠潔淨室與關鍵機台陸續到位，法人預估明年資本支出將聚焦 2 奈米與先進封裝擴充。',
      },
      {
        title: 'CoWoS 先進封裝產能供不應求，台積電攜手設備廠加速擴線',
        source: '中央社',
        time: '昨天 09:20',
        category: '產業動態',
        summary:
          'AI 伺服器需求強勁帶動先進封裝產能持續吃緊，台積電透過嘉義與中科新廠同步擴產，預期明年總產能將再翻倍。',
      },
    ],
  },
  '2454': {
    ticker: '2454',
    name: '聯發科',
    sector: '半導體業 · 上市',
    price: '1,340.00',
    change: '▲ +25.00 (+1.90%)',
    isUp: true,
    news: [
      {
        title: '聯發科天璣 9400 旗艦晶片獲陸系手機廠全面採用，Q4 營收挑戰財測上緣',
        source: '工商時報',
        time: '今天 13:50',
        category: '法說與財報',
        summary:
          '受惠新一代旗艦手機晶片出貨放量，聯發科第四季手機業務動能強勁，法人預期單季營收有機會優於原先財測區間上緣。',
      },
      {
        title: '聯發科搶進資料中心 ASIC 市場，明年下半年貢獻顯著營收',
        source: '經濟日報',
        time: '今天 10:15',
        category: '產業動態',
        summary:
          '聯發科持續深化與雲端服務大廠的客製化晶片合作，加上車用座艙平台陸續通過認證，非手機業務比重將穩步提升。',
      },
      {
        title: '投信連續五日加碼聯發科，高殖利率題材吸引長線買盤進駐',
        source: '鉅亨網',
        time: '昨天 16:05',
        category: '法人籌碼',
        summary:
          '在權值股輪動格局下，具備 AI 邊緣運算題材與穩定現金股利政策的聯發科獲得國內投信青睞，籌碼面呈現穩步集中。',
      },
    ],
  },
  '2317': {
    ticker: '2317',
    name: '鴻海',
    sector: '其他電子業 · 上市',
    price: '204.50',
    change: '▼ -1.50 (-0.73%)',
    isUp: false,
    news: [
      {
        title: '鴻海 GB200 AI 伺服器機櫃本月小量出貨，明年第一季放量成長',
        source: '經濟日報',
        time: '今天 13:20',
        category: '產業動態',
        summary:
          '鴻海墨西哥與台灣廠區已完成液冷系統測試，新一代 AI 伺服器機櫃預計本月開始交付客戶，明年伺服器營收占比將持續攀升。',
      },
      {
        title: '鴻海 11 月營收創歷年同期新高，消費智能與雲端網路雙引擎驅動',
        source: '中央社',
        time: '昨天 18:10',
        category: '法說與財報',
        summary:
          '受惠歐美年底旺季備貨與 AI 伺服器拉貨動能，鴻海公布單月營收表現亮眼，公司對第四季整體營運展望維持正向。',
      },
      {
        title: '外資調節部分消費電子持股，鴻海短線於 200 元整數關卡震盪整理',
        source: '鉅亨網',
        time: '昨天 12:30',
        category: '法人籌碼',
        summary:
          '短線漲多後部分外資進行獲利了結，不過長線資金仍看好明年電動車與 AI 伺服器雙重成長動能，下檔支撐強勁。',
      },
    ],
  },
  '2603': {
    ticker: '2603',
    name: '長榮',
    sector: '航運業 · 上市',
    price: '218.00',
    change: '▲ +4.50 (+2.11%)',
    isUp: true,
    news: [
      {
        title: '歐美線年底長約談判啟動，長榮受惠運價支撐營運看旺至農曆年前',
        source: '工商時報',
        time: '今天 12:45',
        category: '產業動態',
        summary:
          '受紅海繞道與農曆年前提前出貨潮影響，遠東至歐洲及美西線艙位維持高裝載率，有助長榮明年新年度長約談判取得較佳條件。',
      },
      {
        title: '高股息 ETF 換股名單受矚目，長榮穩健獲利與配息潛力成焦點',
        source: '經濟日報',
        time: '昨天 15:20',
        category: '法人籌碼',
        summary:
          '市場關注年底多檔高股息 ETF 成分股調整，長榮因今年前三季獲利亮眼、帳上現金充沛，成為法人點名的熱門標的。',
      },
    ],
  },
  '2881': {
    ticker: '2881',
    name: '富邦金',
    sector: '金融保險業 · 上市',
    price: '91.80',
    change: '▲ +0.60 (+0.66%)',
    isUp: true,
    news: [
      {
        title: '富邦金前 11 月稅後淨利突破千億元，每股盈餘穩居金控之冠',
        source: '中央社',
        time: '今天 14:00',
        category: '法說與財報',
        summary:
          '受惠旗下壽險投資收益回溫與銀行淨利差穩健成長，富邦金控自結獲利表現優於市場預期，資本適足率維持良好水準。',
      },
      {
        title: '美債殖利率回穩帶動壽險金控評價回升，外資買盤回補富邦金',
        source: '鉅亨網',
        time: '昨天 11:05',
        category: '法人籌碼',
        summary:
          '隨市場對明年降息路徑預期趨於穩定，大型壽險金控淨值壓力減輕，近期吸引外資與壽險買盤穩步進駐。',
      },
    ],
  },
};

export const EXTRA_STOCKS: Record<string, Omit<StockSearchItem, 'code'>> = {
  NVDA: { name: '輝達 NVIDIA', sector: '美股 NASDAQ · 半導體', price: '$142.40', change: '▲ +3.85 (+2.78%)', isUp: true },
  AAPL: { name: '蘋果 Apple', sector: '美股 NASDAQ · 消費電子', price: '$246.75', change: '▲ +1.90 (+0.78%)', isUp: true },
  TSLA: { name: '特斯拉 Tesla', sector: '美股 NASDAQ · 電動車', price: '$389.20', change: '▲ +11.40 (+3.02%)', isUp: true },
  MSFT: { name: '微軟 Microsoft', sector: '美股 NASDAQ · 雲端軟體', price: '$446.00', change: '▲ +2.80 (+0.63%)', isUp: true },
  GOOGL: { name: 'Alphabet Google', sector: '美股 NASDAQ · 網際網路', price: '$177.10', change: '▼ -0.95 (-0.53%)', isUp: false },
  AMZN: { name: '亞馬遜 Amazon', sector: '美股 NASDAQ · 電商雲端', price: '$226.10', change: '▲ +3.10 (+1.39%)', isUp: true },
  META: { name: 'Meta', sector: '美股 NASDAQ · 社群平台', price: '$619.30', change: '▲ +6.20 (+1.01%)', isUp: true },
  AMD: { name: '超微 AMD', sector: '美股 NASDAQ · 半導體', price: '$138.60', change: '▲ +2.15 (+1.58%)', isUp: true },
  TSM: { name: '台積電 ADR', sector: '美股 NYSE · 半導體', price: '$199.40', change: '▲ +3.20 (+1.63%)', isUp: true },
  NFLX: { name: '網飛 Netflix', sector: '美股 NASDAQ · 串流媒體', price: '$914.50', change: '▲ +8.40 (+0.93%)', isUp: true },
  '7203': { name: '豐田汽車 Toyota', sector: '日股 TSE · 汽車工業', price: '¥2,785', change: '▲ +38 (+1.38%)', isUp: true },
  '6758': { name: '索尼 Sony', sector: '日股 TSE · 消費電子', price: '¥3,240', change: '▲ +45 (+1.41%)', isUp: true },
  '9984': { name: '軟銀集團 SoftBank', sector: '日股 TSE · 投資控股', price: '¥9,420', change: '▼ -110 (-1.15%)', isUp: false },
  '0700': { name: '騰訊控股 Tencent', sector: '港股 HKEX · 網路科技', price: 'HK$412.60', change: '▲ +5.40 (+1.33%)', isUp: true },
  '9988': { name: '阿里巴巴 Alibaba', sector: '港股 HKEX · 電商雲端', price: 'HK$85.40', change: '▼ -0.80 (-0.93%)', isUp: false },
  '1211': { name: '比亞迪 BYD', sector: '港股 HKEX · 新能源車', price: 'HK$268.00', change: '▲ +4.20 (+1.59%)', isUp: true },
  '005930': { name: '三星電子 Samsung', sector: '韓股 KRX · 半導體', price: '₩54,800', change: '▼ -400 (-0.72%)', isUp: false },
  ASML: { name: '艾司摩爾 ASML', sector: '歐股 / NASDAQ · 半導體設備', price: '$718.90', change: '▲ +12.30 (+1.74%)', isUp: true },
  LVMH: { name: 'LVMH 精品集團', sector: '歐股 EPA · 精品消費', price: '€642.50', change: '▲ +5.80 (+0.91%)', isUp: true },
  '0050': { name: '元大台灣50', sector: '台股 · 指數型 ETF', price: '196.40', change: '▲ +1.65 (+0.85%)', isUp: true },
  '0056': { name: '元大高股息', sector: '台股 · 高股息 ETF', price: '37.85', change: '▲ +0.20 (+0.53%)', isUp: true },
  '00878': { name: '國泰永續高股息', sector: '台股 · 高股息 ETF', price: '22.94', change: '▲ +0.12 (+0.53%)', isUp: true },
  '2303': { name: '聯電', sector: '台股 · 半導體業', price: '44.65', change: '▼ -0.35 (-0.78%)', isUp: false },
  '2308': { name: '台達電', sector: '台股 · 電子零組件', price: '398.50', change: '▲ +6.50 (+1.66%)', isUp: true },
  '2382': { name: '廣達', sector: '台股 · 電腦及週邊', price: '296.00', change: '▲ +4.50 (+1.54%)', isUp: true },
  '3231': { name: '緯創', sector: '台股 · 電腦及週邊', price: '118.50', change: '▲ +1.50 (+1.28%)', isUp: true },
  '2891': { name: '中信金', sector: '台股 · 金融保險業', price: '38.45', change: '▲ +0.35 (+0.92%)', isUp: true },
  '2882': { name: '國泰金', sector: '台股 · 金融保險業', price: '68.90', change: '▲ +0.50 (+0.73%)', isUp: true },
  '2412': { name: '中華電', sector: '台股 · 通信網路業', price: '124.50', change: '▲ +0.50 (+0.40%)', isUp: true },
  '3008': { name: '大立光', sector: '台股 · 光電業', price: '2,540.00', change: '▼ -20.00 (-0.78%)', isUp: false },
  '3711': { name: '日月光投控', sector: '台股 · 半導體業', price: '162.50', change: '▲ +2.50 (+1.56%)', isUp: true },
  '2357': { name: '華碩', sector: '台股 · 電腦及週邊', price: '612.00', change: '▲ +8.00 (+1.32%)', isUp: true },
  '2609': { name: '陽明', sector: '台股 · 航運業', price: '76.40', change: '▲ +1.20 (+1.60%)', isUp: true },
  '2002': { name: '中鋼', sector: '台股 · 鋼鐵工業', price: '22.15', change: '▼ -0.15 (-0.67%)', isUp: false },
};

export const QUICK_SHORTCUTS = [
  { code: '2330', label: '台積電' },
  { code: 'NVDA', label: '輝達' },
  { code: 'AAPL', label: '蘋果' },
  { code: 'TSLA', label: '特斯拉' },
  { code: '7203', label: '豐田' },
  { code: '0700', label: '騰訊' },
];

export function buildDynamicStock(
  ticker: string,
  name: string,
  meta?: Omit<StockSearchItem, 'code'> | null
): StockRecord {
  const label = ticker ? `${ticker} ${name}` : name;
  const isAlpha = /^[A-Za-z.]{1,6}$/.test(ticker || '');
  const info = meta || {
    name: name || ticker,
    sector: isAlpha ? '全球股市 · 美歐掛牌' : '全球股市 · 上市櫃焦點',
    price: isAlpha ? '$148.20' : '128.50',
    change: '▲ +1.85 (+1.26%)',
    isUp: true,
  };
  return {
    ticker: ticker || '全球',
    name: info.name,
    sector: info.sector,
    price: info.price,
    change: info.change,
    isUp: info.isUp,
    news: [
      {
        title: `${info.name} 營運動能穩健，全球機構法人看好本季財報表現`,
        source: '鉅亨網',
        time: '今天 14:10',
        category: '法說與財報',
        summary: `市場關注 ${label} 最新財測與市場需求變化，法人報告指出受惠核心業務成長與產品組合優化，本季獲利動能維持穩健。`,
      },
      {
        title: `國際資金近期布局 ${info.name}，成交量溫和放大引發市場關注`,
        source: '經濟日報',
        time: '今天 11:25',
        category: '法人籌碼',
        summary: `隨全球主要股市交投熱絡，${label} 買盤承接力道穩健，機構投資人近五個交易日呈現偏多配置。`,
      },
      {
        title: `${info.name} 持續深化全球供應鏈與技術布局，明年展望維持正向`,
        source: '工商時報',
        time: '昨天 16:40',
        category: '產業動態',
        summary: `針對明年全球產業景氣循環，${label} 管理層表示將持續優化成本結構並拓展高毛利市場版圖。`,
      },
    ],
  };
}

export const MARKET_INDICES: Record<MarketIndexKey, MarketIndexData> = {
  TAIEX: {
    key: 'TAIEX',
    shortLabel: '台灣加權',
    chipSummary: '23,148 (+0.84%)',
    title: '台灣加權指數',
    sublabel: 'TAIEX · 09:00–13:30',
    price: '23,148.60',
    change: '▲ +192.45 (+0.84%)',
    isUp: true,
    volume: '3,842.6 億',
    prevClose: 22956.15,
    ranges: {
      '1d': {
        labels: ['09:00', '10:30', '12:00', '13:30'],
        points: [
          { t: '09:00', v: 22980.1, vol: 245 },
          { t: '09:20', v: 23015.4, vol: 198 },
          { t: '09:40', v: 22998.2, vol: 176 },
          { t: '10:00', v: 23042.8, vol: 220 },
          { t: '10:20', v: 23065.1, vol: 260 },
          { t: '10:40', v: 23038.5, vol: 185 },
          { t: '11:00', v: 23088.9, vol: 210 },
          { t: '11:20', v: 23112.4, vol: 235 },
          { t: '11:40', v: 23098.6, vol: 168 },
          { t: '12:00', v: 23135.2, vol: 195 },
          { t: '12:20', v: 23158.8, vol: 230 },
          { t: '12:40', v: 23128.4, vol: 205 },
          { t: '13:00', v: 23172.1, vol: 290 },
          { t: '13:15', v: 23182.4, vol: 340 },
          { t: '13:30', v: 23148.6, vol: 410 },
        ],
      },
      '5d': {
        labels: ['11/26', '11/28', '11/30', '12/02'],
        points: [
          { t: '11/26', v: 22610.3, vol: 3210 },
          { t: '11/27', v: 22745.8, vol: 3450 },
          { t: '11/28', v: 22690.4, vol: 3180 },
          { t: '11/29', v: 22890.15, vol: 3620 },
          { t: '11/30', v: 22956.15, vol: 3540 },
          { t: '12/01', v: 23040.2, vol: 3710 },
          { t: '12/02', v: 23148.6, vol: 3842 },
        ],
      },
      '1m': {
        labels: ['11/04', '11/14', '11/24', '12/02'],
        points: [
          { t: '11/04', v: 22180.5, vol: 3100 },
          { t: '11/08', v: 22340.1, vol: 3320 },
          { t: '11/12', v: 22510.8, vol: 3490 },
          { t: '11/16', v: 22420.3, vol: 3180 },
          { t: '11/20', v: 22710.6, vol: 3580 },
          { t: '11/24', v: 22890.4, vol: 3690 },
          { t: '11/28', v: 22956.15, vol: 3540 },
          { t: '12/02', v: 23148.6, vol: 3842 },
        ],
      },
    },
  },
  SP500: {
    key: 'SP500',
    shortLabel: '美股 S&P 500',
    chipSummary: '6,086 (+0.61%)',
    title: '美股 S&P 500 指數',
    sublabel: 'NYSE · 盤後參考',
    price: '6,086.45',
    change: '▲ +36.85 (+0.61%)',
    isUp: true,
    volume: '$142.8B',
    prevClose: 6049.6,
    ranges: {
      '1d': {
        labels: ['09:30', '11:30', '14:00', '16:00'],
        points: [
          { t: '09:30', v: 6052.1, vol: 180 },
          { t: '10:30', v: 6061.4, vol: 165 },
          { t: '11:30', v: 6058.2, vol: 140 },
          { t: '12:30', v: 6069.8, vol: 155 },
          { t: '13:30', v: 6074.3, vol: 172 },
          { t: '14:30', v: 6081.1, vol: 195 },
          { t: '15:30', v: 6089.2, vol: 240 },
          { t: '16:00', v: 6086.45, vol: 310 },
        ],
      },
      '5d': {
        labels: ['11/26', '11/28', '11/30', '12/02'],
        points: [
          { t: '11/26', v: 5982.1, vol: 132 },
          { t: '11/27', v: 6012.4, vol: 138 },
          { t: '11/29', v: 6034.2, vol: 129 },
          { t: '11/30', v: 6049.6, vol: 135 },
          { t: '12/02', v: 6086.45, vol: 143 },
        ],
      },
      '1m': {
        labels: ['11/04', '11/14', '11/24', '12/02'],
        points: [
          { t: '11/04', v: 5870.2, vol: 128 },
          { t: '11/11', v: 5945.8, vol: 135 },
          { t: '11/18', v: 5920.4, vol: 131 },
          { t: '11/25', v: 6018.9, vol: 140 },
          { t: '12/02', v: 6086.45, vol: 143 },
        ],
      },
    },
  },
  NASDAQ: {
    key: 'NASDAQ',
    shortLabel: '那斯達克',
    chipSummary: '19,859 (+0.98%)',
    title: '那斯達克綜合指數',
    sublabel: 'NASDAQ · 盤後參考',
    price: '19,859.75',
    change: '▲ +192.60 (+0.98%)',
    isUp: true,
    volume: '$198.4B',
    prevClose: 19667.15,
    ranges: {
      '1d': {
        labels: ['09:30', '11:30', '14:00', '16:00'],
        points: [
          { t: '09:30', v: 19685.2, vol: 220 },
          { t: '10:30', v: 19725.6, vol: 195 },
          { t: '11:30', v: 19748.1, vol: 170 },
          { t: '12:30', v: 19782.4, vol: 188 },
          { t: '13:30', v: 19810.9, vol: 205 },
          { t: '14:30', v: 19842.3, vol: 230 },
          { t: '15:30', v: 19868.4, vol: 265 },
          { t: '16:00', v: 19859.75, vol: 340 },
        ],
      },
      '5d': {
        labels: ['11/26', '11/28', '11/30', '12/02'],
        points: [
          { t: '11/26', v: 19380.4, vol: 180 },
          { t: '11/27', v: 19490.2, vol: 185 },
          { t: '11/29', v: 19580.6, vol: 176 },
          { t: '11/30', v: 19667.15, vol: 190 },
          { t: '12/02', v: 19859.75, vol: 198 },
        ],
      },
      '1m': {
        labels: ['11/04', '11/14', '11/24', '12/02'],
        points: [
          { t: '11/04', v: 18940.1, vol: 175 },
          { t: '11/11', v: 19220.5, vol: 182 },
          { t: '11/18', v: 19160.8, vol: 179 },
          { t: '11/25', v: 19510.3, vol: 191 },
          { t: '12/02', v: 19859.75, vol: 198 },
        ],
      },
    },
  },
  N225: {
    key: 'N225',
    shortLabel: '日經 225',
    chipSummary: '39,395 (+0.42%)',
    title: '日經 225 指數',
    sublabel: 'TSE · 東京收盤',
    price: '39,395.60',
    change: '▲ +164.80 (+0.42%)',
    isUp: true,
    volume: '¥4.12 兆',
    prevClose: 39230.8,
    ranges: {
      '1d': {
        labels: ['09:00', '10:30', '13:00', '15:00'],
        points: [
          { t: '09:00', v: 39240.1, vol: 190 },
          { t: '10:00', v: 39285.4, vol: 170 },
          { t: '11:00', v: 39268.2, vol: 155 },
          { t: '12:30', v: 39312.8, vol: 165 },
          { t: '13:30', v: 39348.5, vol: 185 },
          { t: '14:30', v: 39412.2, vol: 220 },
          { t: '15:00', v: 39395.6, vol: 270 },
        ],
      },
      '5d': {
        labels: ['11/26', '11/28', '11/30', '12/02'],
        points: [
          { t: '11/26', v: 38820.1, vol: 380 },
          { t: '11/28', v: 39010.4, vol: 395 },
          { t: '11/30', v: 39230.8, vol: 405 },
          { t: '12/02', v: 39395.6, vol: 412 },
        ],
      },
      '1m': {
        labels: ['11/04', '11/14', '11/24', '12/02'],
        points: [
          { t: '11/04', v: 38450.2, vol: 360 },
          { t: '11/14', v: 38920.6, vol: 390 },
          { t: '11/24', v: 39110.4, vol: 398 },
          { t: '12/02', v: 39395.6, vol: 412 },
        ],
      },
    },
  },
  HSI: {
    key: 'HSI',
    shortLabel: '香港恆生',
    chipSummary: '20,286 (-0.31%)',
    title: '香港恆生指數',
    sublabel: 'HKEX · 香港收盤',
    price: '20,286.40',
    change: '▼ -63.10 (-0.31%)',
    isUp: false,
    volume: 'HK$1,284 億',
    prevClose: 20349.5,
    ranges: {
      '1d': {
        labels: ['09:30', '11:30', '14:00', '16:00'],
        points: [
          { t: '09:30', v: 20362.1, vol: 180 },
          { t: '10:30', v: 20340.5, vol: 160 },
          { t: '11:30', v: 20315.8, vol: 145 },
          { t: '13:30', v: 20328.4, vol: 150 },
          { t: '14:30', v: 20296.2, vol: 175 },
          { t: '15:30', v: 20274.9, vol: 205 },
          { t: '16:00', v: 20286.4, vol: 240 },
        ],
      },
      '5d': {
        labels: ['11/26', '11/28', '11/30', '12/02'],
        points: [
          { t: '11/26', v: 20480.2, vol: 1310 },
          { t: '11/28', v: 20410.8, vol: 1260 },
          { t: '11/30', v: 20349.5, vol: 1240 },
          { t: '12/02', v: 20286.4, vol: 1284 },
        ],
      },
      '1m': {
        labels: ['11/04', '11/14', '11/24', '12/02'],
        points: [
          { t: '11/04', v: 20690.4, vol: 1340 },
          { t: '11/14', v: 20520.1, vol: 1290 },
          { t: '11/24', v: 20390.6, vol: 1270 },
          { t: '12/02', v: 20286.4, vol: 1284 },
        ],
      },
    },
  },
};

export const MARKET_INDEX_ORDER: MarketIndexKey[] = ['TAIEX', 'SP500', 'NASDAQ', 'N225', 'HSI'];

export const DEFAULT_COMMENTS: DiscussionComment[] = [
  {
    id: 'c-1',
    author: '新竹工程師阿哲',
    time: '14:22',
    stance: '看多',
    text: '寶山 2 奈米試產良率超前是很大的利多，外資連續三天回補，長線繼續抱著不急著賣。',
    likes: 24,
    liked: false,
  },
  {
    id: 'c-2',
    author: '價值投資筆記',
    time: '13:45',
    stance: '看多',
    text: '目前本益比約 24 倍出頭，搭配明年 CoWoS 產能翻倍，逢回五日線反而是不錯的觀察點。',
    likes: 15,
    liked: false,
  },
  {
    id: 'c-3',
    author: '短線觀察員',
    time: '11:18',
    stance: '觀望',
    text: '短線量能有稍微放大，等明天開盤看美股費半表現再決定是否加碼。',
    likes: 8,
    liked: false,
  },
];

export const DEFAULT_DIGESTS: DigestSetting[] = [
  {
    id: 'morning-brief',
    title: '盤前焦點早報（08:30）',
    description: '彙整美股收盤表現、台積電 ADR 溢價與今日重要法說會時程',
    ariaLabel: '切換盤前焦點早報',
    enabled: true,
  },
  {
    id: 'close-summary',
    title: '收盤大盤與法人總結（13:45）',
    description: '每日收盤後推播加權指數漲跌、成交量與三大法人買賣超統計',
    ariaLabel: '切換收盤大盤總結',
    enabled: true,
  },
  {
    id: 'earnings-flash',
    title: '重大法說會與財報快訊',
    description: '自選股發布月營收、季報或召開法說會時立即推播通知',
    ariaLabel: '切換重大法說會快訊',
    enabled: false,
  },
];

export const DEFAULT_ALERT_RULES: AlertRule[] = [
  { id: 'rule-1', stock: '2330 台積電', type: '價格突破', value: '1,080.00 元', active: true },
  { id: 'rule-2', stock: '2454 聯發科', type: '單日漲跌幅超過', value: '3.0%', active: true },
  { id: 'rule-3', stock: '2317 鴻海', type: '重大新聞推播', value: 'AI 伺服器 / 月營收', active: true },
];

export function parseNumericPrice(priceStr: string): number {
  const cleaned = String(priceStr || '').replace(/[^0-9.]/g, '');
  const num = parseFloat(cleaned);
  return Number.isNaN(num) || num <= 0 ? 1055 : num;
}

export function formatPriceLike(val: number, templatePrice: string): string {
  const hasDollar = templatePrice.startsWith('$');
  const hasHK = templatePrice.startsWith('HK$');
  const hasYen = templatePrice.startsWith('¥');
  const hasWon = templatePrice.startsWith('₩');
  const hasEuro = templatePrice.startsWith('€');
  const decimals = templatePrice.includes('.') ? 2 : 0;
  const formatted = val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (hasHK) return `HK$${formatted}`;
  if (hasDollar) return `$${formatted}`;
  if (hasYen) return `¥${formatted}`;
  if (hasWon) return `₩${formatted}`;
  if (hasEuro) return `€${formatted}`;
  return formatted;
}

export function getStockTradingMetrics(stock: StockRecord) {
  if (stock.ticker === '2330') {
    return {
      open: '1,045.00',
      volume: '38,420',
      high: '1,060.00',
      low: '1,040.00',
      pe: '24.8',
      yieldRate: '1.52%',
      foreignNet: '+6,420 張',
      trustNet: '+840 張',
      dealerNet: '+310 張',
    };
  }
  const base = parseNumericPrice(stock.price);
  const openVal = stock.isUp ? base * 0.991 : base * 1.007;
  const highVal = base * 1.009;
  const lowVal = base * 0.985;
  const seed = stock.ticker.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return {
    open: formatPriceLike(openVal, stock.price),
    volume: (12500 + (seed % 32) * 850).toLocaleString('en-US'),
    high: formatPriceLike(highVal, stock.price),
    low: formatPriceLike(lowVal, stock.price),
    pe: (14.2 + (seed % 18)).toFixed(1),
    yieldRate: `${(1.2 + (seed % 35) * 0.1).toFixed(2)}%`,
    foreignNet: stock.isUp ? `+${(1200 + (seed % 45) * 90).toLocaleString('en-US')} 張` : `-${(980 + (seed % 25) * 70).toLocaleString('en-US')} 張`,
    trustNet: `+${(240 + (seed % 16) * 45).toLocaleString('en-US')} 張`,
    dealerNet: stock.isUp ? `+${(110 + (seed % 12) * 20).toLocaleString('en-US')} 張` : `-${(140 + (seed % 10) * 15).toLocaleString('en-US')} 張`,
  };
}
