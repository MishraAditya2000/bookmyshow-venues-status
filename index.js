const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const jsdom = require("jsdom");

const player = require("play-sound")((opts = {}));
const nodemailer = require("nodemailer");

const dotenv = require("dotenv");
const cron = require("cron").CronJob;
dotenv.config({
  path: "./.env",
});

const baseURL = "https://www.in.bookmyshow.com";

const movieURL =
  "/movies/bhubaneswar/dhurandhar/buytickets/ET00452447/20251206";

// const inputURL = `https://in.bookmyshow.com/movies/bhubaneswar/tere-ishk-mein/buytickets/ET00362760/20251204`;
const inputURL = `https://in.bookmyshow.com/movies/bhubaneswar/dhurandhar/buytickets/ET00452447/20251206`;

function playAlertSound() {
  player.play(path.join(process.cwd(), "air_raid_siren.mp3"), (err) => {
    if (err) console.error("Error playing sound:", err);
  });
}

const sendMail = async ({ to, subject, html }) => {
  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.hostinger.com", // Hostinger SMTP server
      port: 465, // SSL Port (587 for TLS)
      secure: true, // true for 465, false for 587
      auth: {
        user: process.env.MAIL_USER, // full email address
        pass: process.env.MAIL_PASS, // email password / SMTP password
      },
    });

    const mailOptions = {
      from: `"Check My Ticket" <${process.env.MAIL_USER}>`,
      to,
      subject,
      html,
    };
    console.log(to);
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent: ", info.messageId);
    return { success: true, info };
  } catch (error) {
    console.error("Mail Error:", error);
    return { success: false, error };
  }
};

const fetchAvailableTheater = async () => {
  try {
    console.log(process.env.TO_EMAIL);
    const browser = await puppeteer.launch({
      headless: true, // run with visible browser for debugging
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-blink-features=AutomationControlled",
      ],
      defaultViewport: null,
    });

    const page = await browser.newPage();

    // Set a real User-Agent string
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
        "(KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36"
    );

    // Remove navigator.webdriver flag
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, "webdriver", {
        get: () => false,
      });
    });

    await page.goto(inputURL, { waitUntil: "networkidle2" });

    const content = await page.content();
    const filePath = path.join(__dirname, "scrapped.html");
    fs.writeFileSync(filePath, content, "utf8");
    console.log(`HTML saved to ${filePath}`);
    // console.log(content);
    await browser.close();
    fs.readFile("./scrapped.html", "utf8", (err, data) => {
      if (err) throw err;
      // console.log(data);
      const regex =
        /<span[^>]*class=["'][^"']*sc-1qdowf4-0 kVfEkA[^"']*["'][^>]*>(.*?)<\/span>/g;

      const results = [...data.matchAll(regex)].map((m) => m[1].trim());
      if (results.includes("Maharaja (Christie 4K, DOLBY ATMOS 64 CHANNEL)")) {
        console.log(process.env.TO_EMAIL);

        sendMail({
          to: [process.env.TO_EMAIL],
          subject: "Tickets Avaiable at Maharaja",
          html: `<h2>Hello 👋</h2><p>Fast Fast Book Kro.</p>`,
        });

        // playAlertSound();
      } else {
        console.log("Keep Patience");
      }
    });
  } catch (error) {
    throw new Error(`Unexpected Error: ${error.message}`);
  }
};

const job = new cron("*/10 * * * *", fetchAvailableTheater);

job.start();
