import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";



const config = {
  apiDomain: (process.env.API_DOMAIN || "").replace(/\/+$/, ""),
  ingestPath: process.env.INGEST_PATH || "/api/v1/ingest",
  apiKey: process.env.API_KEY || "",
  clientName: process.env.CLIENT_NAME || "docker-test-cam",
  topic: process.env.TOPIC || "Vienna",
  location: process.env.LOCATION || "",
  imagesDir: process.env.IMAGES_DIR || "./images",
  intervalMs: Number(process.env.INTERVAL_SECONDS || 300) * 1000,
  tempMin: Number(process.env.TEMP_MIN ?? -5),
  tempMax: Number(process.env.TEMP_MAX ?? 28),
  humidityMin: Number(process.env.HUMIDITY_MIN ?? 35),
  humidityMax: Number(process.env.HUMIDITY_MAX ?? 95),
  pressureMin: Number(process.env.PRESSURE_MIN ?? 995),
  pressureMax: Number(process.env.PRESSURE_MAX ?? 1035),
};


const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);




function randomFloat(min, max, decimals = 1) {
  const val = Math.random() * (max - min) + min;
  return Number(val.toFixed(decimals));
}


function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  return "image/jpeg";
}



async function loadImages(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => SUPPORTED_EXTENSIONS.has(path.extname(name).toLowerCase()))
    .sort((a, b) => a.localeCompare(b))
    .map((name) => path.join(dir, name));
}




function generateTelemetry() {
  return {
    temperature: randomFloat(config.tempMin, config.tempMax, 1),
    humidity: randomFloat(config.humidityMin, config.humidityMax, 1),
    pressure: randomFloat(config.pressureMin, config.pressureMax, 1),
  };
}




async function sendSnapshot(imagePath) {
  const url = `${config.apiDomain}${config.ingestPath}`;
  const buffer = await fs.readFile(imagePath);
  const fileName = path.basename(imagePath);
  const mimeType = getMimeType(imagePath);

  const timestamp = new Date().toISOString();
  const { temperature, humidity, pressure } = generateTelemetry();

  const formData = new FormData();
  formData.append("image", new Blob([buffer], { type: mimeType }), fileName);
  formData.append("topic", config.topic);
  formData.append("timestamp", timestamp);
  formData.append("temperature", String(temperature));
  formData.append("humidity", String(humidity));
  formData.append("pressure", String(pressure));
  formData.append("clientName", config.clientName);
  if (config.location) {
    formData.append("location", config.location);
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "X-API-Key": config.apiKey,
    },
    body: formData,
  });


  const bodyText = await response.text();
  console.log(
    `[${timestamp}] file=${fileName} topic=${config.topic} temp=${temperature}°C hum=${humidity}% press=${pressure}hPa -> HTTP ${response.status} ${bodyText}`
  );
}




async function main() {
  if (!config.apiDomain || !config.apiKey) {
    console.error("Missing required API_DOMAIN or API_KEY in environment/.env");
    process.exit(1);
  }

  const images = await loadImages(config.imagesDir);
  if (images.length === 0) {
    console.error(`No supported images found in "${config.imagesDir}"`);
    process.exit(1);
  }

  let index = 0;


  const runTick = async () => {
    const currentImage = images[index % images.length];
    index += 1;
    try {
      await sendSnapshot(currentImage);
    } catch (err) {
      console.error(`Failed to send snapshot (${currentImage}):`, err.message);
    }
  };

  console.log(
    `Starting client "${config.clientName}" for topic "${config.topic}" with ${images.length} image(s) every ${config.intervalMs / 1000}s.`
  );


  await runTick();
  setInterval(runTick, config.intervalMs);
}



main();
