const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
// const $ = require("cheerio");

const baseURL = "https://www.in.bookmyshow.com";

const movieURL =
  "/movies/bhubaneswar/coolie-the-powerhouse/buytickets/ET00452035/20250815";

// const inputURL = `${baseURL}${movieURL}`;
const inputURL = `https://in.bookmyshow.com/movies/bhubaneswar/coolie-the-powerhouse/buytickets/ET00452035/20250815`;

// const fetchAvailableTheater = async () => {
//   try {
//     const browser = await puppeteer.launch();
//     const page = await browser.newPage();

//     await page.goto(inputURL);
//     const content = await page.content();

//     console.log(content);

//     await browser.close();
//   } catch (error) {
//     throw new Error(`Unexpected Error:${error.message}`);
//   }
// };

const fetchAvailableTheater = async () => {
  try {
    const browser = await puppeteer.launch({
      headless: false, // run with visible browser for debugging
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
  } catch (error) {
    throw new Error(`Unexpected Error: ${error.message}`);
  }
};

fetchAvailableTheater();
// puppeteer
//   .launch()
//   .then(function (browser) {
//     return browser.newPage();
//   })
//   .then(function (page) {
//     return page.goto(inputURL).then(function () {
//       return page.content();
//     });
//   });
