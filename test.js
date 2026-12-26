
// =====================================================
// SPLIT SKY — CHICAGO × ABU DHABI
// Scriptable | Small Home Screen Widget
// Weather API: Open-Meteo
// =====================================================

const CONFIG = {
  fahrenheit: false,
  showCondition: true,
  refreshMinutes: 30
};

const CITIES = [
  {
    name: "CHICAGO",
    lat: 41.8781,
    lon: -87.6298,
    zone: "America/Chicago",
    type: "chicago"
  },
  {
    name: "ABU DHABI",
    lat: 24.4539,
    lon: 54.3773,
    zone: "Asia/Dubai",
    type: "abu"
  }
];

// -----------------------------------------------------
// DATE AND TIME
// -----------------------------------------------------

function dateParts(date, zone, options) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    ...options
  }).formatToParts(date);
}

function getPart(parts, type) {
  return parts.find(p => p.type === type)?.value || "";
}

function getCityTime(city) {
  const now = new Date();

  const t = dateParts(now, city.zone, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });

  const d = dateParts(now, city.zone, {
    weekday: "short",
    day: "numeric",
    month: "short"
  });

  return {
    time: `${getPart(t, "hour")}:${getPart(t, "minute")}`,
    period: getPart(t, "dayPeriod"),
    day: getPart(d, "weekday"),
    date: `${getPart(d, "day")} ${getPart(d, "month")}`
  };
}

function getLocalHour(zone) {
  const parts = dateParts(new Date(), zone, {
    hour: "numeric",
    hourCycle: "h23"
  });

  return Number(getPart(parts, "hour"));
}

// -----------------------------------------------------
// WEATHER
// -----------------------------------------------------

async function getWeather(city) {
  const unit = CONFIG.fahrenheit
    ? "fahrenheit"
    : "celsius";

  const url =
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${city.lat}` +
    `&longitude=${city.lon}` +
    "&current=temperature_2m,weather_code,is_day" +
    `&temperature_unit=${unit}` +
    `&timezone=${encodeURIComponent(city.zone)}`;

  try {
    const request = new Request(url);
    request.timeoutInterval = 15;

    const data = await request.loadJSON();
    const current = data.current;

    return {
      temp: Math.round(current.temperature_2m),
      code: current.weather_code,
      isDay: current.is_day === 1
    };

  } catch (error) {
    console.log("Weather error: " + city.name + " " + error);

    return {
      temp: null,
      code: -1,
      isDay: getLocalHour(city.zone) >= 6 &&
             getLocalHour(city.zone) < 18
    };
  }
}

function getCondition(code, isDay) {
  if (code === -1)
    return ["Unavailable", "cloud.fill", "cloud"];

  if (code === 0)
    return ["Clear", isDay ? "sun.max.fill" : "moon.stars.fill", "clear"];

  if (code === 1)
    return ["Mostly clear", "cloud.sun.fill", "clear"];

  if (code === 2)
    return ["Partly cloudy", "cloud.sun.fill", "cloud"];

  if (code === 3)
    return ["Cloudy", "cloud.fill", "cloud"];

  if ([45, 48].includes(code))
    return ["Fog", "cloud.fog.fill", "cloud"];

  if ([51, 53, 55, 56, 57].includes(code))
    return ["Drizzle", "cloud.drizzle.fill", "rain"];

  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code))
    return ["Rain", "cloud.rain.fill", "rain"];

  if ([71, 73, 75, 77, 85, 86].includes(code))
    return ["Snow", "cloud.snow.fill", "snow"];

  if ([95, 96, 99].includes(code))
    return ["Storm", "cloud.bolt.rain.fill", "storm"];

  return ["Cloudy", "cloud.fill", "cloud"];
}

// -----------------------------------------------------
// BACKGROUND PALETTES
// -----------------------------------------------------

function getPalette(city, weather) {
  const condition = getCondition(
    weather.code,
    weather.isDay
  )[2];

  const day = weather.isDay;

  if (condition === "snow") {
    return city.type === "chicago"
      ? ["#10243F", "#284B70", "#668BAF", "#B6D0E5"]
      : ["#344253", "#63778B", "#B79C82", "#E5C6A0"];
  }

  if (condition === "rain" || condition === "storm") {
    return city.type === "chicago"
      ? ["#101B2C", "#263D56", "#52677D", "#8292A0"]
      : ["#292B39", "#454854", "#766C69", "#A88A73"];
  }

  if (condition === "cloud") {
    return city.type === "chicago"
      ? ["#17283E", "#354E68", "#72889C", "#A9BAC8"]
      : ["#333947", "#656471", "#A18C80", "#C4A68F"];
  }

  if (city.type === "chicago") {
    return day
      ? ["#15365A", "#32628B", "#789FBE", "#C1D6E7"]
      : ["#07152A", "#112B4D", "#25476D", "#496888"];
  }

  return day
    ? ["#764A36", "#B96E43", "#E8A45F", "#FFD28D"]
    : ["#24233B", "#49364E", "#865044", "#C17D4E"];
}

// -----------------------------------------------------
// BACKGROUND DRAWING
// -----------------------------------------------------

function drawSkyline(ctx, x, base, width, city, night) {
  const building = night ? "#101D2D" : "#263C4C";
  const far = night ? "#1B2C40" : "#526879";

  // Background buildings
  const buildings = [
    [0.02, 0.14, 0.20],
    [0.16, 0.12, 0.25],
    [0.30, 0.15, 0.18],
    [0.70, 0.13, 0.25],
    [0.85, 0.14, 0.20]
  ];

  for (const b of buildings) {
    ctx.setFillColor(new Color(far));
    ctx.fillRect(new Rect(
      x + width * b[0],
      base - width * b[2],
      width * b[1],
      width * b[2]
    ));
  }

  ctx.setFillColor(new Color(building));

  if (city.type === "chicago") {

    // Chicago skyline
    ctx.fillRect(new Rect(
      x + width * 0.43,
      base - width * 0.48,
      width * 0.13,
      width * 0.48
    ));

    ctx.fillRect(new Rect(
      x + width * 0.59,
      base - width * 0.29,
      width * 0.12,
      width * 0.29
    ));

    ctx.fillRect(new Rect(
      x + width * 0.27,
      base - width * 0.24,
      width * 0.13,
      width * 0.24
    ));

    // Tall tower antenna
    ctx.fillRect(new Rect(
      x + width * 0.49,
      base - width * 0.55,
      2,
      width * 0.08
    ));

  } else {

    // Abu Dhabi skyline
    ctx.fillRect(new Rect(
      x + width * 0.12,
      base - width * 0.21,
      width * 0.15,
      width * 0.21
    ));

    ctx.fillRect(new Rect(
      x + width * 0.73,
      base - width * 0.25,
      width * 0.13,
      width * 0.25
    ));

    // Mosque structure
    ctx.fillRect(new Rect(
      x + width * 0.33,
      base - width * 0.16,
      width * 0.34,
      width * 0.16
    ));

    ctx.fillEllipse(new Rect(
      x + width * 0.42,
      base - width * 0.31,
      width * 0.16,
      width * 0.19
    ));

    // Minarets
    ctx.fillRect(new Rect(
      x + width * 0.28,
      base - width * 0.39,
      width * 0.025,
      width * 0.39
    ));

    ctx.fillRect(new Rect(
      x + width * 0.69,
      base - width * 0.42,
      width * 0.025,
      width * 0.42
    ));
  }

  // Foreground
  ctx.setFillColor(new Color(night ? "#0A1421" : "#1A2C3B"));

  ctx.fillRect(new Rect(
    x,
    base,
    width,
    320 - base
  ));

  // Building lights at night
  if (night) {
    ctx.setFillColor(new Color("#E9C78F"));

    for (let i = 0; i < 9; i++) {
      const px = x + width * (0.10 + i * 0.085);
      ctx.fillRect(new Rect(
        px,
        base - width * (0.10 + (i % 3) * 0.035),
        2,
        3
      ));
    }
  }
}

function drawBackground(weatherList) {
  const W = 640;
  const H = 640;
  const HALF = 320;

  const ctx = new DrawContext();
  ctx.size = new Size(W, H);
  ctx.opaque = true;
  ctx.respectScreenScale = true;

  for (let i = 0; i < 2; i++) {
    const city = CITIES[i];
    const weather = weatherList[i];
    const colors = getPalette(city, weather);
    const x = i * HALF;

    // Gradient background
    const gradient = new LinearGradient();
    gradient.colors = colors.map(c => new Color(c));
    gradient.locations = [0, 0.35, 0.7, 1];
    gradient.startPoint = new Point(0, 0);
    gradient.endPoint = new Point(0, 1);

    ctx.setFillColor(new Color(colors[0]));
    ctx.fillRect(new Rect(x, 0, HALF, H));

    // Draw gradient bands
    for (let y = 0; y < H; y += 4) {
      const t = y / H;
      const index = Math.min(2, Math.floor(t * 3));
      ctx.setFillColor(new Color(colors[index]));
      ctx.fillRect(new Rect(x, y, HALF, 5));
    }

    // Sun / moon
    if (weather.isDay) {
      ctx.setFillColor(new Color(
        city.type === "chicago" ? "#D6E9F7" : "#FFE09A",
        0.85
      ));

      ctx.fillEllipse(new Rect(
        x + HALF * 0.67,
        H * 0.53,
        34,
        34
      ));

    } else {
      ctx.setFillColor(new Color("#E2E8F5", 0.8));

      ctx.fillEllipse(new Rect(
        x + HALF * 0.68,
        H * 0.13,
        20,
        20
      ));
    }

    // Weather particles
    const condition = getCondition(
      weather.code,
      weather.isDay
    )[2];

    if (condition === "snow") {
      ctx.setFillColor(new Color("#FFFFFF", 0.7));

      for (let n = 0; n < 35; n++) {
        const px = x + ((n * 43 + 17) % HALF);
        const py = (n * 61 + 23) % 260;

        ctx.fillEllipse(new Rect(px, py, 4, 4));
      }
    }

    if (condition === "rain" || condition === "storm") {
      ctx.setStrokeColor(new Color("#DCEBFA", 0.5));
      ctx.setLineWidth(2);

      for (let n = 0; n < 24; n++) {
        const px = x + ((n * 37 + 13) % HALF);
        const py = (n * 47 + 20) % 270;

        const path = new Path();
        path.move(new Point(px, py));
        path.addLine(new Point(px - 7, py + 15));

        ctx.addPath(path);
        ctx.strokePath();
      }
    }

    drawSkyline(
      ctx,
      x,
      565,
      HALF,
      city,
      !weather.isDay
    );
  }

  // Center divider
  ctx.setFillColor(new Color("#FFFFFF", 0.35));
  ctx.fillRect(new Rect(HALF - 1, 0, 2, H));

  return ctx.getImage();
}

// -----------------------------------------------------
// TEXT COMPONENTS
// -----------------------------------------------------

function addLabel(stack, text, size, color, weight) {
  const item = stack.addText(text);

  if (weight === "bold") {
    item.font = Font.boldSystemFont(size);
  } else if (weight === "semibold") {
    item.font = Font.semiboldSystemFont(size);
  } else if (weight === "medium") {
    item.font = Font.mediumSystemFont(size);
  } else {
    item.font = Font.systemFont(size);
  }

  item.textColor = new Color(color);
  item.lineLimit = 1;
  item.minimumScaleFactor = 0.7;

  return item;
}

function addWeatherIcon(stack, symbolName) {
  const symbol = SFSymbol.named(symbolName);
  symbol.applyFont(Font.systemFont(25));

  const image = stack.addImage(symbol.image);
  image.imageSize = new Size(22, 22);
  image.tintColor = new Color("#FFFFFF");
}

// -----------------------------------------------------
// CITY COLUMN
// -----------------------------------------------------

function addCity(parent, city, weather) {
  const time = getCityTime(city);
  const condition = getCondition(
    weather.code,
    weather.isDay
  );

  const column = parent.addStack();
  column.layoutVertically();
  column.centerAlignContent();
  column.spacing = 3;

  // City name
  addLabel(
    column,
    city.name,
    11,
    "#FFFFFF",
    "semibold"
  );

  column.addSpacer(3);

  // Time
  const timeRow = column.addStack();
  timeRow.centerAlignContent();
  timeRow.spacing = 2;

  addLabel(
    timeRow,
    time.time,
    24,
    "#FFFFFF",
    "semibold"
  );

  addLabel(
    timeRow,
    time.period,
    10,
    "#FFFFFF",
    "medium"
  );

  // Date
  addLabel(
    column,
    `${time.day}, ${time.date}`,
    10,
    "#F5F5F5",
    "medium"
  );

  column.addSpacer(5);

  // Weather
  const weatherRow = column.addStack();
  weatherRow.centerAlignContent();
  weatherRow.spacing = 5;

  addWeatherIcon(weatherRow, condition[1]);

  addLabel(
    weatherRow,
    weather.temp === null
      ? "—"
      : `${weather.temp}°`,
    17,
    "#FFFFFF",
    "semibold"
  );

  if (CONFIG.showCondition) {
    addLabel(
      column,
      condition[0],
      9,
      "#F5F5F5",
      "medium"
    );
  }
}

// -----------------------------------------------------
// MAIN WIDGET
// -----------------------------------------------------

async function createWidget() {
  const weather = await Promise.all(
    CITIES.map(city => getWeather(city))
  );

  const widget = new ListWidget();

  widget.setPadding(8, 5, 8, 5);
  widget.backgroundImage = drawBackground(weather);
  widget.spacing = 0;

  const main = widget.addStack();
  main.layoutHorizontally();
  main.centerAlignContent();
  main.spacing = 0;

  // Chicago
  const left = main.addStack();
  left.size = new Size(155, 150);
  left.centerAlignContent();

  addCity(left, CITIES[0], weather[0]);

  // Divider
  const divider = main.addStack();
  divider.size = new Size(1, 120);
  divider.backgroundColor = new Color("#FFFFFF", 0.25);

  // Abu Dhabi
  const right = main.addStack();
  right.size = new Size(155, 150);
  right.centerAlignContent();

  addCity(right, CITIES[1], weather[1]);

  widget.refreshAfterDate = new Date(
    Date.now() + CONFIG.refreshMinutes * 60 * 1000
  );

  widget.url = "https://open-meteo.com/";

  return widget;
}

// -----------------------------------------------------
// EXECUTION
// -----------------------------------------------------

const widget = await createWidget();

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentSmall();
}

Script.complete();
