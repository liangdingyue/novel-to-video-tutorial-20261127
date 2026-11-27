const video = document.querySelector("#lesson-video");
const chapterButtons = [...document.querySelectorAll(".chapter")];
const railButtons = [...document.querySelectorAll(".rail-link")];
const currentNumber = document.querySelector("#current-number");
const currentTitle = document.querySelector("#lesson-title");
const currentRange = document.querySelector("#current-range");
const currentSummary = document.querySelector("#current-summary");
const completionCount = document.querySelector("#completion-count");

const chapters = [
  {
    start: 0,
    end: 10,
    number: "01",
    title: "上传小说文档",
    range: "00:00–00:10",
    summary: "选择优化模型，上传 TXT、Markdown 或 Word 小说文档。",
    section: "#step-01",
  },
  {
    start: 10,
    end: 34,
    number: "02",
    title: "AI 优化分镜",
    range: "00:10–00:34",
    summary: "生成分镜脚本，并检查人物、场景、镜头动作和对白。",
    section: "#step-02",
  },
  {
    start: 34,
    end: 47,
    number: "03",
    title: "提取角色与场景",
    range: "00:34–00:47",
    summary: "选择角色与场景类型，批量识别小说中的关键设定。",
    section: "#step-03",
  },
  {
    start: 47,
    end: 58,
    number: "04",
    title: "生成设定描述",
    range: "00:47–00:58",
    summary: "为每个角色和场景生成独立、可编辑的视觉描述。",
    section: "#step-04",
  },
  {
    start: 58,
    end: 67,
    number: "05",
    title: "检查参考图",
    range: "00:58–01:07",
    summary: "核对人物、场景和描述，确保参考图准确并保持一致。",
    section: "#step-05",
  },
  {
    start: 67,
    end: 74.17,
    number: "06",
    title: "配置视频任务",
    range: "01:07–01:14",
    summary: "确认模型、画幅、分辨率和帧数，再批量生成视频。",
    section: "#step-06",
  },
];

const completed = new Set();
let activeChapter = -1;

function setActiveChapter(index) {
  if (index === activeChapter && currentTitle.textContent === chapters[index].title) {
    return;
  }

  activeChapter = index;
  const chapter = chapters[index];

  chapterButtons.forEach((button, buttonIndex) => {
    button.classList.toggle("is-active", buttonIndex === index);
    button.setAttribute("aria-current", buttonIndex === index ? "true" : "false");
  });

  railButtons.forEach((button, buttonIndex) => {
    button.classList.toggle("is-active", buttonIndex === index);
    button.setAttribute("aria-current", buttonIndex === index ? "step" : "false");
  });

  currentNumber.textContent = chapter.number;
  currentTitle.textContent = chapter.title;
  currentRange.textContent = chapter.range;
  currentSummary.textContent = chapter.summary;
}

function chapterAt(time) {
  const index = chapters.findIndex(
    (chapter) => time >= chapter.start && time < chapter.end,
  );
  return index === -1 ? chapters.length - 1 : index;
}

function updateCompletion(time) {
  chapters.forEach((chapter, index) => {
    if (time >= chapter.end - 0.2) {
      completed.add(index);
    }
  });

  chapterButtons.forEach((button, index) => {
    button.classList.toggle("is-complete", completed.has(index));
  });

  completionCount.textContent = `${completed.size} / ${chapters.length}`;
}

function seekToChapter(index, shouldScroll = false) {
  const chapter = chapters[index];
  video.currentTime = chapter.start;
  setActiveChapter(index);

  const playPromise = video.play();
  if (playPromise) {
    playPromise.catch(() => undefined);
  }

  if (shouldScroll) {
    document.querySelector(chapter.section).scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
}

chapterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    seekToChapter(Number(button.dataset.chapter));
    video.scrollIntoView({ behavior: "smooth", block: "center" });
  });
});

railButtons.forEach((button) => {
  button.addEventListener("click", () => {
    seekToChapter(Number(button.dataset.chapter), true);
  });
});

video.addEventListener("timeupdate", () => {
  setActiveChapter(chapterAt(video.currentTime));
  updateCompletion(video.currentTime);
});

video.addEventListener("ended", () => {
  completed.add(chapters.length - 1);
  updateCompletion(video.duration);
});

setActiveChapter(0);
