/* Scroll-through report. Charts are drawn from window.REPORT_DATA (scripts/build_report_data.py). */
(function () {
  'use strict';

  var DATA = window.REPORT_DATA;
  var MARKETS = DATA.markets;
  var root = document.documentElement;
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var svgNS = 'http://www.w3.org/2000/svg';

  /* ---------- Copy ---------- */

  var TERMS = {
    'room_type[T.Private room]': ['Private room', '개인실'], bath_shared: ['Shared bath', '공용 욕실'],
    bedrooms: ['+1 bedroom', '침실 +1'], bath_n: ['+1 bathroom', '욕실 +1'], accommodates: ['+1 guest', '수용 인원 +1'],
    amen_ac: ['A/C', '에어컨'], 'property_group[T.condo]': ['Condo', '콘도'], amen_dishwasher: ['Dishwasher', '식기세척기'],
    host_is_superhost: ['Superhost', '슈퍼호스트'], amen_self_checkin: ['Self check-in', '셀프 체크인'],
    dist_km: ['Distance', '거리'], 'I(dist_km ** 2)': ['Distance²', '거리²'], has_license: ['Licence', '라이선스'],
    'region[T.Scarborough]': ['Scarborough', '스카버러'], 'region[T.North York]': ['North York', '노스욕'],
    'region[T.Etobicoke]': ['Etobicoke', '에토비코'], 'region[T.East York]': ['East York', '이스트욕'],
    beds: ['Beds', '침대'], n_amenities: ['Amenity count', '편의시설 수'],
    log_price: ['log(price)', 'log(가격)'], review_scores_rating: ['Rating', '평점'], log_n_reviews: ['Reviews', '리뷰 수'],
    log_host_listings: ['Host listings', '호스트 숙소 수'], host_years: ['Host years', '호스트 경력'],
    minimum_nights: ['Min. nights', '최소 숙박']
  };
  var CORR_NAMES = { accommodates: ['Guests', '수용 인원'], bedrooms: ['Bedrooms', '침실'], bath_n: ['Bathrooms', '욕실'], dist_km: ['Distance', '거리'] };

  var STRINGS = {
    en: {
      skip: 'Skip to the first slide', navWriting: 'Writing', navProjects: 'Projects',
      coverMeta: 'Business Analytics II, Fall 2026', coverTitle: 'What drives Airbnb prices in Toronto?',
      coverLead: 'A regression on 16,170 listings, and why the same feature is worth different amounts to different guests.',
      coverHint: 'Scroll to go through the slides',
      shortName: 'Short-term', monthlyName: 'Monthly', short1: 'Short-term, 1–27 nights', monthly1: 'Monthly, 28–31 nights',
      marketsMeta: 'Context', marketsTitle: 'One city, two markets, two models',
      marketsTake: 'Price is quoted for the minimum stay, and 28+ night listings quote a discounted monthly rate. Pooling them would measure the quote, not the listing.',
      perNight: 'median per night, {n} listings', dotNote: 'Each dot is about 12 listings',
      funnelMeta: 'Data', funnelTitle: '22,198 listings down to 16,170 clean ones',
      funnelAlt: 'Listings remaining after each cleaning step, from 22,198 to 7,759 short-term and 8,411 monthly.',
      fRaw: 'Raw', fPrice: 'Has a price', fQuote: 'Valid quote', fRoom: 'Entire home or private room', fComplete: 'Complete data', fClean: 'Clean, split by market',
      varsMeta: 'Variables', varsTitle: 'Seven groups of predictors',
      varsTake: 'The target is <code>log(price)</code>, so each effect reads as a percentage change in price.',
      vSpace: 'Space', vSpaceD: 'guests, bedrooms, beds, baths', vPrivacy: 'Privacy', vPrivacyD: 'room type, shared bath',
      vLocation: 'Location', vLocationD: 'distance, distance², five regions', vAmenities: 'Amenities', vAmenitiesD: 'count plus nine flags',
      vReputation: 'Reputation', vReputationD: 'rating, reviews, superhost', vHost: 'Host', vHostD: 'tenure, listings, verification',
      vProperty: 'Property', vPropertyD: 'type, minimum nights, licence',
      corrMeta: 'Correlation', corrTitle: 'Size variables move together',
      corrAlt: 'Correlation matrix of twelve variables. Guests, bedrooms, beds and bathrooms are strongly correlated.',
      checksMeta: 'Method', checksTitle: 'Five checks to the final model',
      checksTake: 'Final model: log(price) with distance², HC3 robust standard errors, one model per market.',
      c1: 'OLS', c1d: 'All predictors, same specification in both markets', c2: 'VIF', c2d: 'Highest is 6.7, below the cut-off of 10',
      c3: 'Breusch–Pagan', c3d: 'Variance is not constant, so use robust errors', c4: 'Residuals', c4d: 'No curved pattern, but heavier tails',
      c5: 'Distance²', c5d: 'The price curve bends, so add a squared term',
      vifMeta: 'Diagnostics', vifTitle: 'VIF below 10, variance not constant',
      vifAlt: 'Six highest variance inflation factors in each market, all below the cut-off of 10.',
      bpNote: '{m}, Breusch–Pagan p = {p}',
      residMeta: 'Diagnostics', residTitle: 'Residuals: no pattern, heavier tails',
      residScatterShort: 'Short-term residuals', residScatterMonthly: 'Monthly residuals', qqShort: 'Short-term Q–Q', qqMonthly: 'Monthly Q–Q',
      residAlt: 'Residuals against fitted log price, centred on zero with no curve.',
      qqAlt: 'Normal Q–Q plot. Points leave the reference line in the tails.',
      fitted: 'Fitted log(price)', residual: 'Residual', theory: 'Normal quantile', sample: 'Residual quantile',
      fitMeta: 'Fit', fitTitle: 'The models explain about 70% of price',
      fitAlt: 'R squared is 72 percent in the short-term market and 69 percent in the monthly market.',
      fitTake: 'The rest is what listing data cannot see: photos, interior quality, the exact building, events.',
      explained: 'explained', unexplained: 'unexplained',
      breakTitle: 'What drives the price?', b1: 'Common drivers', b2: 'Market differences', b3: 'Why they differ',
      privacyMeta: 'Finding 1, common drivers', privacyTitle: 'Privacy is the biggest price driver',
      privacyAlt: 'Percentage effect on price by market. A private room lowers price about 31 percent in both markets.',
      locationMeta: 'Finding 1, location', locationTitle: 'Price falls fastest near downtown',
      locationAlt: 'Modelled price against distance from the CN Tower. Both markets fall steeply near downtown; monthly bottoms out near 18 km.',
      locationTakeT: 'Short-term prices are {a}% lower 5 km out and keep falling. Monthly prices bottom out {b} km from the CN Tower, about {c}% below downtown.',
      axisKm: 'Distance from the CN Tower', axisPct: 'Price vs. downtown',
      diffMeta: 'Finding 2, market differences', diffTitle: 'Same feature, different value',
      diffAlt: 'Percentage effect on price by market for six features. Superhost and self check-in change sign between markets.',
      diffTake: 'Short stays pay for bedrooms and trust. Monthly stays pay for space and comfort.',
      whyMeta: 'Finding 3, why', whyTitle: 'Different hosts, different guests',
      soloShare: 'of listings belong to single-listing hosts',
      whyShort: 'Guests pay for trust', whyShortD: 'Superhost {a}, self check-in {b}',
      whyMonthly: 'Guests pay for comfort', whyMonthlyD: 'Dishwasher {a}, licence {b}',
      whyTake: 'Under-28-night stays are allowed only in a host\'s principal residence, which fits the split. This reading is an interpretation of the coefficients, not a test.',
      hostsMeta: 'For hosts', hostsTitle: 'Four moves for hosts',
      m1: 'Rent the whole place', m1d: 'A private room prices about 31% below an entire home',
      m2: 'Match the home to the market', m2d: 'A bedroom pays twice as much short-term; guest capacity pays nearly three times as much monthly',
      m3: 'Get licensed', m3d: 'Monthly premium. Only {a}% of monthly listings have a licence. This is an association.',
      m4: 'Add a dishwasher', m4d: 'Monthly premium. Only {a}% of monthly listings have one.',
      airbnbMeta: 'For Airbnb', airbnbTitle: 'Two markets, two pricing playbooks',
      airbnbTake: 'One price guide for both markets would misprice both.',
      p1: 'Reviews', p2: 'Superhost', p3: 'Self check-in', p4: 'Bedrooms', p5: 'Licence', p6: 'Dishwasher', p7: 'Parking', p8: 'Guest capacity',
      limitsMeta: 'Limitations', limitsTitle: 'What this analysis cannot claim',
      l1: 'Association, not causation', l1d: 'Review count has a negative coefficient, most likely because cheaper listings get booked more.',
      l2: 'Asking price, not revenue', l2d: 'Occupancy is not modelled, so a premium is not a profit estimate.',
      l3: 'One snapshot, June 2026', l3d: 'Seasonality is not captured.',
      l4: 'About 30% unexplained', l4d: 'Market gaps are compared by size and sign, not formally tested.',
      modelMeta: 'Final models', modelTitle: 'The models, with real coefficients',
      modelNote: 'Distance is km to the CN Tower. HC3 robust standard errors. A coefficient b means a (e^b − 1) × 100 percent change in price.',
      moreTerms: '+ {n} more terms: amenities, reviews, host, region, property type',
      closeTitle: 'What to take away', ct1: 'Privacy comes first', ct2: 'Two markets, two sets of values', ct3: 'Act by segment',
      linkNotebook: 'Analysis notebook', linkRepo: 'GitHub repository', linkSlides: 'Original slides (PDF)', linkData: 'All coefficients (CSV)',
      closeNote: 'Began as a two-person team project in Business Analytics II at Korea University. Data from Inside Airbnb, Toronto snapshot of 15 June 2026.',
      themeDark: 'Switch to dark theme', themeLight: 'Switch to light theme', langLabel: '한국어로 보기',
      prev: 'Previous slide', next: 'Next slide'
    },
    ko: {
      skip: '첫 슬라이드로 건너뛰기', navWriting: '글', navProjects: '프로젝트',
      coverMeta: 'Business Analytics II, 2026년 가을', coverTitle: '토론토 에어비앤비 가격은 무엇으로 결정될까?',
      coverLead: '숙소 16,170개를 회귀분석해, 같은 특성의 가치가 숙박객에 따라 왜 달라지는지 살펴봅니다.',
      coverHint: '스크롤하면 다음 슬라이드로 넘어갑니다',
      shortName: '단기', monthlyName: '월 단위', short1: '단기, 1–27박', monthly1: '월 단위, 28–31박',
      marketsMeta: '배경', marketsTitle: '한 도시, 두 시장, 두 모델',
      marketsTake: '가격은 최소 숙박 기간 기준의 호가이고, 28박 이상 숙소는 할인된 월 요금을 제시합니다. 두 시장을 합치면 숙소가 아니라 호가 방식을 측정하게 됩니다.',
      perNight: '1박 중앙값, 숙소 {n}개', dotNote: '점 하나는 숙소 약 12개입니다',
      funnelMeta: '데이터', funnelTitle: '숙소 22,198개에서 정제된 16,170개로',
      funnelAlt: '정제 단계별로 남은 숙소 수. 22,198개에서 단기 7,759개, 월 단위 8,411개가 됩니다.',
      fRaw: '원본', fPrice: '가격 있음', fQuote: '정상 호가', fRoom: '집 전체 또는 개인실', fComplete: '결측 없음', fClean: '정제 후 시장 분리',
      varsMeta: '변수', varsTitle: '설명변수 일곱 그룹',
      varsTake: '종속변수가 <code>log(price)</code>이므로 각 효과는 가격 변화율로 읽습니다.',
      vSpace: '공간', vSpaceD: '수용 인원, 침실, 침대, 욕실', vPrivacy: '프라이버시', vPrivacyD: '객실 유형, 공용 욕실',
      vLocation: '위치', vLocationD: '거리, 거리², 권역 5개', vAmenities: '편의시설', vAmenitiesD: '개수와 항목 9개',
      vReputation: '평판', vReputationD: '평점, 리뷰, 슈퍼호스트', vHost: '호스트', vHostD: '경력, 숙소 수, 인증',
      vProperty: '건물', vPropertyD: '유형, 최소 숙박, 라이선스',
      corrMeta: '상관관계', corrTitle: '크기 변수들은 함께 움직입니다',
      corrAlt: '변수 12개의 상관행렬. 수용 인원, 침실, 침대, 욕실의 상관이 높습니다.',
      checksMeta: '방법', checksTitle: '최종 모델까지 다섯 단계 점검',
      checksTake: '최종 모델: log(price)에 거리² 추가, HC3 강건 표준오차, 시장별 개별 모델.',
      c1: 'OLS', c1d: '모든 변수, 두 시장에 같은 명세', c2: 'VIF', c2d: '최댓값 6.7로 기준 10 미만',
      c3: 'Breusch–Pagan', c3d: '분산이 일정하지 않아 강건 표준오차 사용', c4: '잔차', c4d: '곡선 패턴은 없고 꼬리가 두꺼움',
      c5: '거리²', c5d: '가격 곡선이 휘어 제곱항 추가',
      vifMeta: '진단', vifTitle: 'VIF는 10 미만, 분산은 일정하지 않음',
      vifAlt: '시장별 VIF 상위 6개. 모두 기준 10 미만입니다.',
      bpNote: '{m}, Breusch–Pagan p = {p}',
      residMeta: '진단', residTitle: '잔차: 패턴은 없고 꼬리는 두껍습니다',
      residScatterShort: '단기 잔차', residScatterMonthly: '월 단위 잔차', qqShort: '단기 Q–Q', qqMonthly: '월 단위 Q–Q',
      residAlt: '적합값 대비 잔차. 0을 중심으로 분포하고 곡선 패턴이 없습니다.',
      qqAlt: '정규 Q–Q 플롯. 양쪽 꼬리에서 기준선을 벗어납니다.',
      fitted: '적합 log(가격)', residual: '잔차', theory: '정규 분위수', sample: '잔차 분위수',
      fitMeta: '적합도', fitTitle: '모델은 가격 변동의 약 70%를 설명합니다',
      fitAlt: '결정계수는 단기 시장 72%, 월 단위 시장 69%입니다.',
      fitTake: '나머지는 사진, 인테리어, 정확한 건물, 행사처럼 숙소 데이터에 없는 요인입니다.',
      explained: '설명됨', unexplained: '설명 안 됨',
      breakTitle: '가격을 결정하는 것은?', b1: '공통 요인', b2: '시장별 차이', b3: '차이가 나는 이유',
      privacyMeta: '발견 1, 공통 요인', privacyTitle: '프라이버시가 가격에 가장 큰 영향을 줍니다',
      privacyAlt: '시장별 가격 효과. 개인실은 두 시장 모두 가격이 약 31% 낮습니다.',
      locationMeta: '발견 1, 위치', locationTitle: '가격은 도심 근처에서 가장 빠르게 떨어집니다',
      locationAlt: 'CN 타워 거리에 따른 모델 가격. 두 시장 모두 도심 근처에서 급격히 떨어지고, 월 단위는 약 18km에서 가장 낮습니다.',
      locationTakeT: '단기 가격은 5km 지점에서 {a}% 낮고 그 뒤로도 계속 떨어집니다. 월 단위 가격은 CN 타워에서 {b}km 지점에서 도심보다 약 {c}% 낮은 최저점에 이릅니다.',
      axisKm: 'CN 타워로부터의 거리', axisPct: '도심 대비 가격',
      diffMeta: '발견 2, 시장별 차이', diffTitle: '같은 특성, 다른 가치',
      diffAlt: '특성 6개의 시장별 가격 효과. 슈퍼호스트와 셀프 체크인은 시장에 따라 부호가 바뀝니다.',
      diffTake: '단기 숙박객은 침실과 신뢰에, 월 단위 숙박객은 공간과 편의에 돈을 냅니다.',
      whyMeta: '발견 3, 이유', whyTitle: '호스트도 숙박객도 다릅니다',
      soloShare: '숙소가 1개뿐인 호스트의 비중',
      whyShort: '신뢰에 돈을 냅니다', whyShortD: '슈퍼호스트 {a}, 셀프 체크인 {b}',
      whyMonthly: '편의에 돈을 냅니다', whyMonthlyD: '식기세척기 {a}, 라이선스 {b}',
      whyTake: '28박 미만 숙박은 호스트의 주 거주지에서만 허용되며, 이 구도와 맞아떨어집니다. 이 해석은 계수를 읽은 것이고 별도로 검정한 결과는 아닙니다.',
      hostsMeta: '호스트를 위한 제안', hostsTitle: '호스트가 할 수 있는 네 가지',
      m1: '집 전체를 빌려주기', m1d: '개인실은 집 전체보다 약 31% 저렴합니다',
      m2: '시장에 맞는 집 구성하기', m2d: '침실의 가치는 단기에서 2배, 수용 인원의 가치는 월 단위에서 3배 가까이 큽니다',
      m3: '라이선스 받기', m3d: '월 단위 프리미엄. 월 단위 숙소의 {a}%만 라이선스가 있습니다. 연관성 결과입니다.',
      m4: '식기세척기 놓기', m4d: '월 단위 프리미엄. 월 단위 숙소의 {a}%만 갖추고 있습니다.',
      airbnbMeta: '에어비앤비를 위한 제안', airbnbTitle: '시장이 둘이면 가격 전략도 둘',
      airbnbTake: '두 시장에 같은 가격 가이드를 쓰면 양쪽 모두 가격이 어긋납니다.',
      p1: '리뷰', p2: '슈퍼호스트', p3: '셀프 체크인', p4: '침실', p5: '라이선스', p6: '식기세척기', p7: '주차', p8: '수용 인원',
      limitsMeta: '한계', limitsTitle: '이 분석으로 말할 수 없는 것',
      l1: '인과가 아닌 연관성', l1d: '리뷰 수의 계수가 음수인 것은 저렴한 숙소가 더 많이 예약되기 때문일 가능성이 큽니다.',
      l2: '수익이 아닌 호가', l2d: '예약률을 모델링하지 않아, 프리미엄이 곧 이익은 아닙니다.',
      l3: '2026년 6월 단일 시점', l3d: '계절성은 반영되지 않습니다.',
      l4: '약 30%는 설명 안 됨', l4d: '시장 간 차이는 크기와 부호로 비교했고 통계 검정은 하지 않았습니다.',
      modelMeta: '최종 모델', modelTitle: '실제 계수로 본 모델',
      modelNote: '거리는 CN 타워까지의 km입니다. HC3 강건 표준오차를 썼습니다. 계수 b는 가격이 (e^b − 1) × 100% 변한다는 뜻입니다.',
      moreTerms: '+ 나머지 {n}개 항: 편의시설, 리뷰, 호스트, 권역, 건물 유형',
      closeTitle: '핵심 정리', ct1: '프라이버시가 먼저', ct2: '두 시장, 서로 다른 가치', ct3: '시장에 맞게 움직이기',
      linkNotebook: '분석 노트북', linkRepo: 'GitHub 레포', linkSlides: '원본 슬라이드 (PDF)', linkData: '전체 계수 (CSV)',
      closeNote: '고려대학교 Business Analytics II 2인 팀 과제에서 출발한 프로젝트입니다. 데이터는 Inside Airbnb 토론토 2026년 6월 15일 스냅샷입니다.',
      themeDark: '어두운 테마로 전환', themeLight: '밝은 테마로 전환', langLabel: 'View in English',
      prev: '이전 슬라이드', next: '다음 슬라이드'
    }
  };

  var lang = 'en';
  try { if (localStorage.getItem('lang') === 'ko') lang = 'ko'; } catch (error) {}

  function t(key, values) {
    var text = STRINGS[lang][key];
    Object.keys(values || {}).forEach(function (name) { text = text.replace('{' + name + '}', values[name]); });
    return text;
  }
  function termName(term) { var pair = CORR_NAMES[term] || TERMS[term]; return pair ? pair[lang === 'ko' ? 1 : 0] : term; }
  function signed(value, digits) { return (value >= 0 ? '+' : '−') + Math.abs(value).toFixed(digits === undefined ? 0 : digits) + '%'; }
  function plain(value, digits) { return (value < 0 ? '−' : '') + Math.abs(value).toFixed(digits === undefined ? 0 : digits); }
  function count(value) { return Number(value).toLocaleString('en-US'); }
  function effect(market, term) { return MARKETS[market].effects[term]; }
  function escapeText(value) { return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function $all(selector, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(selector)); }

  /* ---------- SVG helper ---------- */

  function canvasFor(element) {
    element.innerHTML = '';
    var svg = document.createElementNS(svgNS, 'svg');
    var width = element.clientWidth, height = element.clientHeight;
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    var label = element.dataset.label;
    if (label) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', t(label)); } else { svg.setAttribute('aria-hidden', 'true'); }
    element.appendChild(svg);
    return { svg: svg, width: width, height: height };
  }
  function mark(parent, tag, attributes, text) {
    var node = document.createElementNS(svgNS, tag);
    Object.keys(attributes).forEach(function (name) {
      if (attributes[name] !== undefined && attributes[name] !== null) node.setAttribute(name, attributes[name]);
    });
    if (text !== undefined) node.textContent = text;
    parent.appendChild(node);
    return node;
  }
  function scale(from0, from1, to0, to1) { return function (value) { return to0 + (value - from0) / (from1 - from0) * (to1 - to0); }; }
  function marketColor(market) { return 'var(--' + market + ')'; }

  /* ---------- Charts ---------- */

  function project(lon, lat, box) {
    /* Equirectangular projection fitted to the city outline, corrected for latitude. */
    var x = (lon - box.lon0) * box.k, y = (box.lat1 - lat) * box.k / box.cosLat;
    return [box.x0 + x, box.y0 + y];
  }
  function mapBox(width, height) {
    var ring = DATA.outline[0];
    var lons = ring.map(function (p) { return p[0]; }), lats = ring.map(function (p) { return p[1]; });
    var lon0 = Math.min.apply(null, lons), lon1 = Math.max.apply(null, lons);
    var lat0 = Math.min.apply(null, lats), lat1 = Math.max.apply(null, lats);
    var cosLat = Math.cos(43.7 * Math.PI / 180);
    var k = Math.min(width / (lon1 - lon0), height * cosLat / (lat1 - lat0) * 0.86);
    return { lon0: lon0, lat1: lat1, k: k, cosLat: cosLat,
      x0: (width - (lon1 - lon0) * k) / 2, y0: Math.max(0, height * 0.02) };
  }
  function drawMap(element) {
    var c = canvasFor(element), box = mapBox(c.width, c.height);
    mark(c.svg, 'path', { 'class': 'outline', d: 'M' + DATA.outline[0].map(function (p) { return project(p[0], p[1], box).join(' '); }).join('L') + 'Z' });
    var tower = project(DATA.cn_tower[0], DATA.cn_tower[1], box);
    var kmPx = box.k / 111.32 / box.cosLat;
    [5, 10, 15].forEach(function (km) {
      mark(c.svg, 'circle', { 'class': 'ring', cx: tower[0], cy: tower[1], r: km * kmPx });
    });
    mark(c.svg, 'text', { x: tower[0] + 15 * kmPx + 4, y: tower[1] + 3 }, '15 km');
    element.dataset.towerX = tower[0]; element.dataset.towerY = tower[1];
    var towerMark = mark(c.svg, 'circle', { 'class': 'tower', cx: tower[0], cy: tower[1], r: 4.5 });
    towerMark.style.zIndex = 5;
    mark(c.svg, 'text', { 'class': 'tower-label', x: tower[0] + 8, y: tower[1] + 15 }, 'CN Tower');
  }

  function drawFunnel(element) {
    var c = canvasFor(element);
    var short = MARKETS.short.n, monthly = MARKETS.monthly.n;
    var rows = [['fRaw', 22198], ['fPrice', 18277], ['fQuote', 17804], ['fRoom', 17727], ['fComplete', 16462], ['fClean', short + monthly]];
    var left = c.width < 560 ? 0 : 190, right = 62, top = 4;
    var band = (c.height - top) / rows.length, bar = Math.min(band * 0.46, 26);
    var x = scale(0, 22198, left, c.width - right);
    rows.forEach(function (row, i) {
      var y = top + band * i;
      var barY = left ? y + (band - bar) / 2 : y + 22;
      mark(c.svg, 'text', { x: 0, y: left ? y + band / 2 + 4 : y + 14 }, t(row[0]));
      if (i < rows.length - 1) {
        var rect = mark(c.svg, 'rect', { 'class': 'grow-x', x: left, y: barY, width: x(row[1]) - left, height: bar, rx: 4, fill: 'var(--muted-2)', 'data-tip': t(row[0]) + ': ' + count(row[1]) });
        rect.style.transformOrigin = left + 'px 0';
        mark(c.svg, 'text', { 'class': 'value', x: x(row[1]) + 8, y: barY + bar / 2 + 4 }, count(row[1]));
      } else {
        [['short', left, x(short)], ['monthly', x(short) + 2, x(short + monthly)]].forEach(function (part) {
          var segment = mark(c.svg, 'rect', { 'class': 'grow-x', x: part[1], y: barY, width: part[2] - part[1], height: bar, rx: 4, fill: marketColor(part[0]), 'data-tip': t(part[0] + 'Name') + ': ' + count(MARKETS[part[0]].n) });
          segment.style.transformOrigin = left + 'px 0';
          mark(c.svg, 'text', { x: part[1] + 8, y: barY + bar / 2 + 4, style: 'fill:#fff;font-size:12px;font-family:var(--font-mono)' }, count(MARKETS[part[0]].n));
        });
      }
    });
  }

  function heatColor(value) {
    var share = Math.round(Math.abs(value) * 100);
    return 'color-mix(in oklab, var(--' + (value >= 0 ? 'short' : 'monthly') + ') ' + share + '%, var(--surface-2))';
  }
  function drawHeat(element) {
    var c = canvasFor(element), vars = DATA.corr_vars, n = vars.length;
    var left = 92, bottom = 76;
    var size = Math.floor(Math.min((c.width - left) / n, (c.height - bottom) / n));
    var values = MARKETS[element.dataset.market].corr;
    vars.forEach(function (name, row) {
      mark(c.svg, 'text', { x: left - 8, y: row * size + size / 2 + 4, 'text-anchor': 'end', style: 'font-size:11px' }, termName(name));
      var bx = left + row * size + size / 2, by = n * size + 8;
      mark(c.svg, 'text', { x: bx, y: by, 'text-anchor': 'end', transform: 'rotate(-55 ' + bx + ' ' + by + ')', style: 'font-size:11px' }, termName(name));
      vars.forEach(function (other, col) {
        var value = values[row * n + col];
        mark(c.svg, 'rect', { x: left + col * size + 1, y: row * size + 1, width: size - 2, height: size - 2, rx: 2, style: 'fill:' + heatColor(value), 'data-tip': termName(name) + ' × ' + termName(other) + ': ' + plain(value, 2) });
      });
    });
  }

  function drawVif(element) {
    var c = canvasFor(element), market = element.dataset.market, rows = MARKETS[market].vif;
    var left = 112, right = 40, band = Math.min(c.height / (rows.length + 0.6), 52), bar = Math.min(band * 0.42, 18);
    var x = scale(0, 10, left, c.width - right);
    rows.forEach(function (row, i) {
      var y = band * i, barY = y + (band - bar) / 2;
      mark(c.svg, 'text', { x: 0, y: y + band / 2 + 4 }, termName(row[0]));
      var rect = mark(c.svg, 'rect', { 'class': 'grow-x', x: left, y: barY, width: x(row[1]) - left, height: bar, rx: 4, fill: marketColor(market), 'data-tip': termName(row[0]) + ': VIF ' + row[1].toFixed(2) });
      rect.style.transformOrigin = left + 'px 0';
      mark(c.svg, 'text', { 'class': 'value', x: x(row[1]) + 6, y: barY + bar / 2 + 4 }, row[1].toFixed(1));
    });
    var bottom = band * rows.length;
    mark(c.svg, 'line', { 'class': 'axis', x1: x(10), x2: x(10), y1: 0, y2: bottom, 'stroke-dasharray': '4 4' });
    mark(c.svg, 'text', { 'class': 'tick', x: x(10), y: bottom + 16, 'text-anchor': 'middle' }, 'VIF = 10');
  }

  function plotFrame(c, xRange, yRange, xLabel, yLabel) {
    var left = 34, bottom = 34, top = 6, right = 8;
    var x = scale(xRange[0], xRange[1], left, c.width - right);
    var y = scale(yRange[0], yRange[1], c.height - bottom, top);
    mark(c.svg, 'line', { 'class': 'axis', x1: left, x2: c.width - right, y1: c.height - bottom, y2: c.height - bottom });
    mark(c.svg, 'line', { 'class': 'axis', x1: left, x2: left, y1: top, y2: c.height - bottom });
    mark(c.svg, 'text', { 'class': 'tick', x: (left + c.width - right) / 2, y: c.height - 8, 'text-anchor': 'middle' }, xLabel);
    mark(c.svg, 'text', { 'class': 'tick', x: 0, y: 0, 'text-anchor': 'middle', transform: 'translate(10 ' + (c.height - bottom) / 2 + ') rotate(-90)' }, yLabel);
    return { x: x, y: y };
  }
  function drawResiduals(element) {
    var c = canvasFor(element), market = element.dataset.market, d = MARKETS[market];
    var frame = plotFrame(c, [3, 8], [-2, 3], t('fitted'), t('residual'));
    mark(c.svg, 'line', { 'class': 'axis', 'stroke-dasharray': '4 3', x1: frame.x(3), x2: frame.x(8), y1: frame.y(0), y2: frame.y(0) });
    d.fitted.forEach(function (value, i) {
      mark(c.svg, 'circle', { cx: frame.x(value), cy: frame.y(d.resid[i]), r: 1.6, fill: marketColor(market), 'fill-opacity': .4 });
    });
  }
  function drawQQ(element) {
    var c = canvasFor(element), market = element.dataset.market, d = MARKETS[market];
    var frame = plotFrame(c, [-3.2, 3.2], [-2, 3], t('theory'), t('sample'));
    mark(c.svg, 'line', { stroke: 'var(--ink-2)', 'stroke-width': 1, 'stroke-dasharray': '4 3', x1: frame.x(-3.2), x2: frame.x(3.2), y1: frame.y(-3.2 * d.resid_sd), y2: frame.y(3.2 * d.resid_sd) });
    d.qq_theory.forEach(function (value, i) {
      mark(c.svg, 'circle', { cx: frame.x(value), cy: frame.y(d.qq_sample[i]), r: 2.4, fill: marketColor(market), 'data-tip': plain(value, 2) + ', ' + plain(d.qq_sample[i], 2) });
    });
  }

  function drawFit(element) {
    var c = canvasFor(element), left = 0, right = 0;
    var markets = ['short', 'monthly'], band = c.height / 2, bar = Math.min(26, band * 0.22);
    markets.forEach(function (market, i) {
      var d = MARKETS[market], y = band * i, share = d.r2 * 100;
      var x = scale(0, 100, left, c.width - right);
      var barY = y + band * 0.68;
      mark(c.svg, 'text', { x: 0, y: y + band * 0.60, style: 'font-family:var(--font-display);font-weight:600;font-size:' + Math.min(72, band * .52) + 'px;letter-spacing:-.03em;fill:var(--ink)' }, Math.round(share) + '%');
      mark(c.svg, 'text', { x: c.width - 4, y: barY - 8, 'text-anchor': 'end' }, t(market + 'Name') + ', n = ' + count(d.n));
      mark(c.svg, 'rect', { x: x(share) + 2, y: barY, width: x(100) - x(share) - 2, height: bar, rx: 4, style: 'fill:var(--surface-2)', 'data-tip': t('unexplained') + ': ' + (100 - share).toFixed(1) + '%' });
      var rect = mark(c.svg, 'rect', { 'class': 'grow-x', x: left, y: barY, width: x(share) - left, height: bar, rx: 4, fill: marketColor(market), 'data-tip': t('explained') + ': ' + share.toFixed(1) + '%' });
      rect.style.transformOrigin = left + 'px 0';
    });
  }

  var TERM_SETS = {
    common: ['room_type[T.Private room]', 'bath_shared', 'bedrooms', 'bath_n', 'accommodates', 'amen_ac'],
    differ: ['bedrooms', 'accommodates', 'property_group[T.condo]', 'amen_dishwasher', 'host_is_superhost', 'amen_self_checkin']
  };
  function drawBars(element) {
    var c = canvasFor(element), terms = TERM_SETS[element.dataset.terms];
    var narrow = c.width < 560, left = narrow ? 0 : 130, right = 46, top = 2;
    var band = (c.height - top) / terms.length, bar = Math.min((band - (narrow ? 22 : 10)) / 2 - 1, 16);
    var values = [];
    terms.forEach(function (term) { values.push(effect('short', term).pct, effect('monthly', term).pct); });
    var min = Math.min(0, Math.min.apply(null, values)), max = Math.max(0, Math.max.apply(null, values));
    var pad = 44, x = scale(min, max, left + pad, c.width - right);
    mark(c.svg, 'line', { 'class': 'axis', x1: x(0), x2: x(0), y1: 0, y2: c.height });
    terms.forEach(function (term, i) {
      var y = top + band * i;
      var rowTop = narrow ? y + 18 : y + (band - bar * 2 - 2) / 2;
      mark(c.svg, 'text', { x: 0, y: narrow ? y + 13 : y + band / 2 + 4 }, termName(term));
      ['short', 'monthly'].forEach(function (market, j) {
        var e = effect(market, term), barY = rowTop + j * (bar + 2);
        var x0 = Math.min(x(0), x(e.pct)), width = Math.abs(x(e.pct) - x(0));
        var rect = mark(c.svg, 'rect', { 'class': 'grow-x', x: x0, y: barY, width: width, height: bar, rx: 3, fill: marketColor(market),
          'data-tip': termName(term) + ', ' + t(market + 'Name') + ': ' + signed(e.pct, 1) + ' (' + signed(e.low, 1) + ' to ' + signed(e.high, 1) + ')' });
        rect.style.transformOrigin = x(0) + 'px 0';
        mark(c.svg, 'text', { 'class': 'value', x: e.pct < 0 ? x0 - 5 : x0 + width + 5, y: barY + bar / 2 + 4, 'text-anchor': e.pct < 0 ? 'end' : 'start' }, signed(e.pct));
      });
    });
  }

  function curveAt(market, km) {
    var curve = MARKETS[market].curve, i = 0;
    while (i < curve.km.length - 2 && curve.km[i + 1] < km) i += 1;
    var share = (km - curve.km[i]) / (curve.km[i + 1] - curve.km[i]);
    return curve.pct[i] + share * (curve.pct[i + 1] - curve.pct[i]);
  }
  function drawCurve(element) {
    var c = canvasFor(element), left = 46, right = 76, top = 10, bottom = 42;
    var x = scale(0, 25, left, c.width - right), y = scale(-50, 0, c.height - bottom, top);
    [0, -10, -20, -30, -40, -50].forEach(function (value) {
      mark(c.svg, 'line', { 'class': 'grid', x1: left, x2: c.width - right, y1: y(value), y2: y(value) });
      mark(c.svg, 'text', { 'class': 'tick', x: left - 8, y: y(value) + 4, 'text-anchor': 'end' }, plain(value) + '%');
    });
    [0, 5, 10, 15, 20, 25].forEach(function (value) {
      mark(c.svg, 'text', { 'class': 'tick', x: x(value), y: c.height - bottom + 18, 'text-anchor': 'middle' }, value + ' km');
    });
    mark(c.svg, 'text', { 'class': 'tick', x: (left + c.width - right) / 2, y: c.height - 4, 'text-anchor': 'middle' }, t('axisKm'));
    mark(c.svg, 'text', { 'class': 'tick', x: 0, y: 0, 'text-anchor': 'middle', transform: 'translate(10 ' + (c.height - bottom) / 2 + ') rotate(-90)' }, t('axisPct'));
    ['short', 'monthly'].forEach(function (market) {
      var curve = MARKETS[market].curve;
      var d = curve.km.map(function (km, i) { return (i ? 'L' : 'M') + x(km).toFixed(1) + ' ' + y(curve.pct[i]).toFixed(1); }).join('');
      mark(c.svg, 'path', { 'class': 'grow-line', d: d, pathLength: 1, fill: 'none', stroke: marketColor(market), 'stroke-width': 2, 'stroke-linecap': 'round' });
      var end = curve.km.length - 1;
      mark(c.svg, 'text', { x: x(curve.km[end]) + 7, y: y(curve.pct[end]) + 4 }, t(market + 'Name'));
    });
    var low = MARKETS.monthly.curve.turning_km;
    mark(c.svg, 'circle', { cx: x(low), cy: y(curveAt('monthly', low)), r: 4.5, fill: 'var(--monthly)', stroke: 'var(--canvas)', 'stroke-width': 2 });
    mark(c.svg, 'circle', { cx: x(5), cy: y(curveAt('short', 5)), r: 4.5, fill: 'var(--short)', stroke: 'var(--canvas)', 'stroke-width': 2 });

    var cross = mark(c.svg, 'line', { 'class': 'axis', y1: top, y2: c.height - bottom, opacity: 0 });
    var hit = mark(c.svg, 'rect', { x: left, y: top, width: c.width - left - right, height: c.height - top - bottom, fill: 'transparent' });
    hit.addEventListener('pointermove', function (event) {
      var bounds = c.svg.getBoundingClientRect();
      var km = Math.max(0, Math.min(23.5, (event.clientX - bounds.left - left) / (c.width - left - right) * 25));
      cross.setAttribute('x1', x(km)); cross.setAttribute('x2', x(km)); cross.setAttribute('opacity', 1);
      showTip(km.toFixed(1) + ' km: ' + t('shortName') + ' ' + signed(curveAt('short', km), 1) + ', ' + t('monthlyName') + ' ' + signed(curveAt('monthly', km), 1), event);
    });
    hit.addEventListener('pointerleave', function () { cross.setAttribute('opacity', 0); hideTip(); });
  }

  var DRAW = { map: drawMap, funnel: drawFunnel, heat: drawHeat, vif: drawVif, resid: drawResiduals, qq: drawQQ, fit: drawFit, bars: drawBars, curve: drawCurve };

  /* ---------- Text blocks ---------- */

  function renderText() {
    root.setAttribute('lang', lang);
    $all('[data-i18n]').forEach(function (node) { node.textContent = t(node.dataset.i18n); });
    $all('[data-i18n-html]').forEach(function (node) { node.innerHTML = t(node.dataset.i18nHtml); });

    var s = MARKETS.short, m = MARKETS.monthly;
    var values = {
      shortPrice: '$' + Math.round(s.median_price), monthlyPrice: '$' + Math.round(m.median_price),
      shortNote: t('perNight', { n: count(s.n) }), monthlyNote: t('perNight', { n: count(m.n) }),
      vifShort: t('bpNote', { m: t('shortName'), p: s.bp_p.toExponential(0).replace('e-', ' × 10⁻').replace('43', '⁴³') }),
      vifMonthly: t('bpNote', { m: t('monthlyName'), p: m.bp_p.toExponential(1).replace('e-', ' × 10⁻').replace('34', '³⁴') }),
      locationTake: t('locationTakeT', { a: Math.round(Math.abs(curveAt('short', 5))), b: Math.round(m.curve.turning_km), c: Math.round(Math.abs(curveAt('monthly', m.curve.turning_km))) })
    };
    Object.keys(values).forEach(function (key) { $all('[data-value="' + key + '"]').forEach(function (node) { node.textContent = values[key]; }); });

    $all('[data-legend]').forEach(function (node) {
      node.innerHTML = '<span class="market-name market-short">' + t('shortName') + '</span><span class="market-name market-monthly">' + t('monthlyName') + '</span>';
    });

    function fill(name, items) { $all('[data-list="' + name + '"]').forEach(function (node) { node.innerHTML = items.join(''); }); }
    fill('predictors', [['vSpace', 4], ['vPrivacy', 2], ['vLocation', 7], ['vAmenities', 10], ['vReputation', 4], ['vHost', 4], ['vProperty', 6]].map(function (row) {
      return '<li><strong>' + t(row[0]) + '</strong><span class="units" role="img" aria-label="' + row[1] + '">' + new Array(row[1] + 1).join('<i></i>') + '</span><span class="detail">' + t(row[0] + 'D') + '</span></li>';
    }));
    fill('checks', ['c1', 'c2', 'c3', 'c4', 'c5'].map(function (key, i) {
      return '<li><span class="step">' + (i + 1) + '</span><strong>' + t(key) + '</strong><p>' + t(key + 'd') + '</p></li>';
    }));
    fill('breakList', ['b1', 'b2', 'b3'].map(function (key, i) { return '<li><span>' + (i + 1) + '</span>' + t(key) + '</li>'; }));
    var moves = [
      [signed(effect('short', 'room_type[T.Private room]').pct), 'm1', {}],
      ['2×', 'm2', {}],
      [signed(effect('monthly', 'has_license').pct), 'm3', { a: Math.round(m.licensed) }],
      [signed(effect('monthly', 'amen_dishwasher').pct), 'm4', { a: Math.round(m.dishwasher) }]
    ];
    fill('moves', moves.map(function (row) {
      return '<li><span class="big">' + row[0] + '</span><div><strong>' + t(row[1]) + '</strong><p>' + t(row[1] + 'd', row[2]) + '</p></div></li>';
    }));
    fill('playShort', ['p1', 'p2', 'p3', 'p4'].map(function (key) { return '<li>' + t(key) + '</li>'; }));
    fill('playMonthly', ['p5', 'p6', 'p7', 'p8'].map(function (key) { return '<li>' + t(key) + '</li>'; }));
    fill('limits', ['l1', 'l2', 'l3', 'l4'].map(function (key) { return '<li><strong>' + t(key) + '</strong><p>' + t(key + 'd') + '</p></li>'; }));
    fill('closeList', ['ct1', 'ct2', 'ct3'].map(function (key) { return '<li>' + t(key) + '</li>'; }));

    $all('[data-why]').forEach(function (node) {
      var market = node.dataset.why, d = MARKETS[market], isShort = market === 'short';
      var detail = isShort
        ? t('whyShortD', { a: signed(effect('short', 'host_is_superhost').pct), b: signed(effect('short', 'amen_self_checkin').pct) })
        : t('whyMonthlyD', { a: signed(effect('monthly', 'amen_dishwasher').pct), b: signed(effect('monthly', 'has_license').pct) });
      node.innerHTML = '<p class="market-name market-' + market + '">' + t(market + 'Name') + '</p>' +
        '<p class="figure-number">' + Math.round(d.single_host) + '%</p><p class="note">' + t('soloShare') + '</p>' +
        '<div class="why-share"><span style="width:' + d.single_host + '%;background:var(--' + market + ')"></span></div>' +
        '<p class="why-claim">' + t(isShort ? 'whyShort' : 'whyMonthly') + '</p><p class="note">' + detail + '</p>';
    });

    var EQUATION_TERMS = {
      short: ['room_type[T.Private room]', 'bath_shared', 'bedrooms', 'bath_n', 'accommodates', 'dist_km', 'I(dist_km ** 2)', 'amen_ac', 'host_is_superhost', 'property_group[T.condo]'],
      monthly: ['room_type[T.Private room]', 'has_license', 'bath_shared', 'property_group[T.condo]', 'bath_n', 'accommodates', 'bedrooms', 'amen_dishwasher', 'dist_km', 'I(dist_km ** 2)']
    };
    $all('[data-equation]').forEach(function (node) {
      var market = node.dataset.equation, d = MARKETS[market], terms = EQUATION_TERMS[market];
      var total = Object.keys(d.effects).length - 1;
      function coefficient(term) {
        var value = d.effects[term].coef, digits = Math.abs(value) < 0.01 ? 4 : 3;
        return (value < 0 ? '− ' : '+ ') + Math.abs(value).toFixed(digits);
      }
      node.innerHTML = '<p class="market-name market-' + market + '">' + t(market + 'Name') + '</p>' +
        '<p class="lhs">log(price) = ' + d.effects.Intercept.coef.toFixed(3) + '</p><table>' +
        terms.map(function (term) { return '<tr><td>' + coefficient(term) + '</td><td>× ' + escapeText(termName(term)) + '</td></tr>'; }).join('') +
        '</table><p class="more">' + t('moreTerms', { n: total - terms.length }) + '</p>' +
        '<p class="fit">adj. R² ' + d.adj_r2.toFixed(3) + ', n = ' + count(d.n) + '</p>';
    });

    var langButton = document.getElementById('lang-toggle');
    langButton.textContent = lang === 'ko' ? 'EN' : 'KO';
    langButton.setAttribute('aria-label', t('langLabel'));
    langButton.title = t('langLabel');
    document.getElementById('prev-slide').setAttribute('aria-label', t('prev'));
    document.getElementById('next-slide').setAttribute('aria-label', t('next'));
    syncThemeButton();
  }

  function drawCharts() { $all('[data-chart]').forEach(function (node) { DRAW[node.dataset.chart](node); }); }

  /* ---------- Tooltip ---------- */

  var tip = document.getElementById('tooltip');
  function showTip(text, event) {
    tip.textContent = text; tip.classList.add('show');
    var x = Math.min(event.clientX + 14, innerWidth - tip.offsetWidth - 8);
    tip.style.left = x + 'px'; tip.style.top = Math.max(8, event.clientY - tip.offsetHeight - 12) + 'px';
  }
  function hideTip() { tip.classList.remove('show'); }
  document.addEventListener('pointermove', function (event) {
    var target = event.target.closest ? event.target.closest('[data-tip]') : null;
    if (target) showTip(target.getAttribute('data-tip'), event);
    else if (event.target.tagName !== 'rect' || !event.target.closest('[data-chart="curve"]')) hideTip();
  });

  /* ---------- Listing dots ---------- */

  var dotCanvas = document.getElementById('dots');
  var context = dotCanvas.getContext('2d');
  var dots = [];
  var anchors = {};
  var slides = $all('.slide');
  var colors = {};

  function buildDots() {
    dots = [];
    ['short', 'monthly'].forEach(function (market) {
      MARKETS[market].dots.forEach(function (d, index) {
        dots.push({ market: market, lon: d[0], lat: d[1], bin: d[2], index: index, delay: Math.random() });
      });
    });
  }
  function docRect(element) {
    var r = element.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height };
  }
  function layoutDots() {
    root.classList.add('measuring');
    ['map', 'map-end', 'hist-short', 'hist-monthly'].forEach(function (name) {
      var node = document.querySelector('[data-anchor="' + name + '"]');
      if (node) anchors[name] = docRect(node);
    });
    root.classList.remove('measuring');

    var columns = MARKETS.short.price_hist.length;
    var bins = {};
    ['short', 'monthly'].forEach(function (market) {
      bins[market] = [];
      for (var bin = 0; bin < columns; bin += 1) bins[market].push([]);
    });
    dots.forEach(function (dot) { bins[dot.market][dot.bin].push(dot); });
    ['short', 'monthly'].forEach(function (market) {
      var rect = anchors['hist-' + market];
      var columnWidth = rect.width / columns;
      var tallest = Math.max.apply(null, bins[market].map(function (list) { return list.length; }));
      var step = 3;
      for (var trial = 13; trial >= 3; trial -= 0.5) {
        if (Math.ceil(tallest / Math.floor((columnWidth - 2) / trial)) * trial <= rect.height - 4) { step = trial; break; }
      }
      var perRow = Math.max(1, Math.floor((columnWidth - 2) / step));
      anchors['size-' + market] = step * 0.4;
      bins[market].forEach(function (list, bin) {
        list.forEach(function (dot, i) {
          dot.histX = rect.x + bin * columnWidth + 1 + (i % perRow) * step + step / 2;
          dot.histY = rect.y + rect.height - step / 2 - 1 - Math.floor(i / perRow) * step;
        });
      });
    });

    ['map', 'map-end'].forEach(function (name) {
      var rect = anchors[name], box = mapBox(rect.width, rect.height);
      dots.forEach(function (dot) {
        var p = project(dot.lon, dot.lat, box);
        dot[name === 'map' ? 'mapX' : 'endX'] = rect.x + p[0];
        dot[name === 'map' ? 'mapY' : 'endY'] = rect.y + p[1];
      });
    });
    var style = getComputedStyle(root);
    colors.short = style.getPropertyValue('--short').trim();
    colors.monthly = style.getPropertyValue('--monthly').trim();
  }
  function sizeCanvas() {
    var ratio = Math.min(devicePixelRatio || 1, 2);
    dotCanvas.width = innerWidth * ratio; dotCanvas.height = innerHeight * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function ease(value) { return value * value * (3 - 2 * value); }
  function clamp01(value) { return Math.max(0, Math.min(1, value)); }

  function drawDots(position) {
    context.clearRect(0, 0, innerWidth, innerHeight);
    var last = slides.length - 1;
    var fromMap = position <= 1;
    var toEnd = position >= last - 1;
    if (!fromMap && !toEnd && position > 2) return;

    var opacity = 1, travel;
    if (position <= 1) travel = clamp01(position);
    else if (position <= 2) { travel = 1; opacity = 1 - clamp01((position - 1.05) * 3); }
    else { travel = clamp01(position - (last - 1)); opacity = clamp01((position - (last - 1)) * 2.2); }
    if (opacity <= 0) return;
    var mobileSkip = innerWidth <= 900 && position > 1.6 && position < last - 1;
    if (mobileSkip) return;

    context.globalAlpha = opacity * 0.9;
    var mapSize = innerWidth < 600 ? 1.5 : 2;
    dots.forEach(function (dot) {
      var x, y, startX, startY, endX, endY;
      if (position <= 2) { startX = dot.mapX; startY = dot.mapY; endX = dot.histX; endY = dot.histY; }
      else { startX = dot.histX; startY = dot.histY; endX = dot.endX; endY = dot.endY; }
      var share;
      if (reduceMotion) share = travel < 0.5 ? 0 : 1;
      else share = ease(clamp01(travel * 1.35 - dot.delay * 0.35));
      if (position > 2) { x = dot.endX; y = dot.endY; }
      else { x = startX + (endX - startX) * share; y = startY + (endY - startY) * share; }
      var histSize = Math.max(mapSize, anchors['size-' + dot.market]);
      var size = position > 2 ? mapSize : mapSize + (histSize - mapSize) * share;
      context.fillStyle = colors[dot.market];
      if (dot.market === 'monthly') context.fillRect(x - size * .9, y - size * .9 - scrollY, size * 1.8, size * 1.8);
      else { context.beginPath(); context.arc(x, y - scrollY, size, 0, 6.283); context.fill(); }
    });
    context.globalAlpha = 1;
  }

  /* ---------- Scroll ---------- */

  var progressBar = document.getElementById('progress-bar');
  var counter = document.getElementById('counter');
  var prevButton = document.getElementById('prev-slide');
  var nextButton = document.getElementById('next-slide');
  var pager = document.querySelector('.pager');
  var tops = [];
  var currentIndex = 0;

  function measure() { tops = slides.map(function (slide) { return slide.offsetTop; }); }

  function slidePosition(y) {
    for (var i = tops.length - 1; i >= 0; i -= 1) {
      if (y >= tops[i]) {
        if (i === tops.length - 1) return i;
        return i + (y - tops[i]) / (tops[i + 1] - tops[i]);
      }
    }
    return 0;
  }

  function update() {
    ticking = false;
    var y = scrollY, height = innerHeight, position = slidePosition(y);
    var animate = !reduceMotion && innerWidth > 900;

    slides.forEach(function (slide, i) {
      var inner = slide.firstElementChild;
      var rect = { top: tops[i] - y, height: slide.offsetHeight };
      var visible = rect.top < height && rect.top + rect.height > 0;
      if (!visible) { slide.style.setProperty('--p', '0'); return; }
      if (!animate) {
        slide.style.setProperty('--p', reduceMotion ? '1' : ease(clamp01((height - rect.top) / (height * 0.7))).toFixed(3));
        return;
      }
      var distance = (rect.top + rect.height / 2 - height / 2) / height;
      var away = Math.abs(distance);
      slide.style.setProperty('--p', ease(clamp01(1.1 - away * 1.6)).toFixed(3));
      inner.style.opacity = clamp01(1.25 - away * 2.1).toFixed(3);
      inner.style.transform = 'translateY(' + (distance * 56).toFixed(1) + 'px) scale(' + (1 - Math.min(away, 1) * 0.035).toFixed(4) + ')';
    });

    drawDots(position);

    var index = Math.round(position);
    var max = document.documentElement.scrollHeight - height;
    progressBar.style.transform = 'scaleX(' + (max > 0 ? clamp01(y / max) : 0).toFixed(4) + ')';
    if (index !== currentIndex || !counter.textContent) {
      currentIndex = index;
      counter.textContent = (index + 1) + ' / ' + slides.length;
      prevButton.disabled = index === 0;
      nextButton.disabled = index === slides.length - 1;
    }
    pager.classList.toggle('on-break', slides[index].classList.contains('slide-break'));
  }

  var ticking = false;
  function requestUpdate() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  function goTo(index) {
    var target = slides[Math.max(0, Math.min(slides.length - 1, index))];
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  addEventListener('scroll', requestUpdate, { passive: true });
  prevButton.addEventListener('click', function () { goTo(currentIndex - 1); });
  nextButton.addEventListener('click', function () { goTo(currentIndex + 1); });
  addEventListener('keydown', function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); goTo(currentIndex + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(currentIndex - 1); }
  });

  /* ---------- Controls ---------- */

  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M{d}"/></svg>';
  prevButton.innerHTML = CHEVRON.replace('{d}', '18 15l-6-6-6 6');
  nextButton.innerHTML = CHEVRON.replace('{d}', '6 9l6 6 6-6');

  function syncThemeButton() {
    var button = document.getElementById('theme-toggle');
    var dark = root.getAttribute('data-theme') === 'dark';
    var label = t(dark ? 'themeLight' : 'themeDark');
    button.innerHTML = dark ? SUN : MOON;
    button.setAttribute('aria-label', label); button.title = label;
  }
  document.getElementById('theme-toggle').addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (error) {}
    syncThemeButton(); relayout();
  });
  document.getElementById('lang-toggle').addEventListener('click', function () {
    lang = lang === 'ko' ? 'en' : 'ko';
    try { localStorage.setItem('lang', lang); } catch (error) {}
    var slide = slides[currentIndex];
    renderText(); relayout();
    scrollTo(0, slide.offsetTop);
  });

  function relayout() {
    drawCharts(); measure(); sizeCanvas(); layoutDots(); update();
  }
  var resizeTimer;
  addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(relayout, 120); });

  buildDots();
  renderText();
  relayout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  addEventListener('load', relayout);
})();
