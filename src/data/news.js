// News / product updates shown on /news.
//
// HOW TO ADD A POST
// Copy the entry below, put it anywhere in the list (order does not matter: the page sorts by date,
// newest first) and fill in:
//   id       unique, lowercase latin kebab-case, e.g. "firmware-2-1". It becomes the post's address,
//            dvision.com.ua/news/firmware-2-1, so do not change it after publishing.
//   date     "YYYY-MM-DD"
//   pinned   true to show it as a large card under the title (the 2 newest pinned posts are used)
//   image    hero picture from public/, e.g. "/products/detector-1.jpg" (also used for Google/social previews)
//   video    optional, shown after the text: a YouTube link (https://youtu.be/…, …/watch?v=…, …/shorts/…)
//            or a video file put in public/, e.g. "/news/firmware-2-1.mp4"
//   sample   optional true for test posts: hidden from search engines and left out of the sitemap
//   uk / en  title, summary (one or two sentences: the card text and the Google description) and
//            body (the full post page):
//              "text"                  a paragraph
//              { list: ["a", "b"] }    a bullet list; an item can nest a list: { text: "a", list: [...] }
//              [label](url)            a link inside any text, e.g. "[Інструкція](/manual)"
//              { video: true }         puts the post's video at this point (otherwise it goes after the text)
//
// Each post gets its own page and is added to the sitemap at build time, so search engines can index it.
// `npm test` checks the entries (ids, dates, both languages, links, video).

const MANUAL_PC_CONNECTION = "/manual#374874c8-aa8d-80e2-9935-dca5efdcd5af";
const SOCIAL_VIDEO = {
  instagram: "https://www.instagram.com/reel/DdEP-BOq180/",
  facebook: "https://www.facebook.com/share/r/14zkTSvyTG5/",
  tiktok: "https://vt.tiktok.com/ZSsPSh1UA/",
};

export const newsPosts = [
  {
    id: "vezha-video-streaming",
    date: "2026-11-29",
    pinned: true,
    image: "/news/vezha-video-streaming.png",
    video: "/news/vezha-video-streaming.mp4",
    uk: {
      title: "Стрімінг live-відео з детектора D·Vision SDR у систему VEZHA",
      summary:
        "Виявлений відеопотік з D·Vision SDR можна транслювати безпосередньо у систему VEZHA, а також у Zoom та інші платформи.",
      body: [
        "У D·Vision SDR доступна функція стрімінгу — виявлений відеопотік можна транслювати безпосередньо у систему VEZHA. Це практичний інструмент, який допомагає вашому підрозділу та суміжникам краще розуміти обстановку на конкретній ділянці.",
        "Окрім системи VEZHA, доступна трансляція на інші релевантні платформи, зокрема у Zoom.",
        "Як це працює:",
        {
          list: [
            {
              text: `Підключіть пристрій до ПК через функцію «Віддалений моніторинг». Покрокова інструкція доступна в [розділі «Інструкція»](${MANUAL_PC_CONNECTION}) на сайті. Коротке відео можна переглянути в наших соцмережах:`,
              list: [
                `[Instagram](${SOCIAL_VIDEO.instagram})`,
                `[Facebook](${SOCIAL_VIDEO.facebook})`,
                `[TikTok](${SOCIAL_VIDEO.tiktok})`,
              ],
            },
            "Після підключення відкривається можливість транслювати сигнал на потрібний сервіс або платформу. Детальніше — у відео.",
          ],
        },
        { video: true },
        "Окрім трансляції відеопотоку в реальному часі, можна передавати відеозаписи зі збереженої SD-картки — наприклад, коли потрібно показати обстановку за певний проміжок часу.",
        "Детальніше про налаштування стрімінгу — дивіться у відео вище.",
      ],
    },
    en: {
      title: "Streaming live video from the D·Vision SDR detector to VEZHA",
      summary:
        "A video stream detected by D·Vision SDR can be streamed directly to the VEZHA system, as well as to Zoom and other platforms.",
      body: [
        "D·Vision SDR has a streaming feature: a detected video stream can be sent directly to the VEZHA system. It is a practical tool that helps your unit and adjacent units better understand the situation in a specific area.",
        "Besides VEZHA, you can stream to other relevant platforms, including Zoom.",
        "How it works:",
        {
          list: [
            {
              text: `Connect the device to a PC using the Remote Monitoring feature. Step-by-step instructions are in the [Manual section](${MANUAL_PC_CONNECTION}) of the site. A short video is available on our social media:`,
              list: [
                `[Instagram](${SOCIAL_VIDEO.instagram})`,
                `[Facebook](${SOCIAL_VIDEO.facebook})`,
                `[TikTok](${SOCIAL_VIDEO.tiktok})`,
              ],
            },
            "Once connected, you can stream the signal to the service or platform you need. See the video for details.",
          ],
        },
        { video: true },
        "Besides live streaming, you can also send video recordings saved on the SD card, for example when you need to show the situation over a certain period of time.",
        "For more on setting up streaming, see the video above.",
      ],
    },
  },
];
