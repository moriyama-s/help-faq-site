// app.js
document.addEventListener("DOMContentLoaded", () => {
  const faqList = document.getElementById("faq-list");
  const faqCountLabel = document.getElementById("faq-count-label");
  const faqEmpty = document.getElementById("faq-empty");

  const searchInput = document.getElementById("faq-search");
  const searchClearButton = document.querySelector(".search-clear");
  const chipButtons = Array.from(document.querySelectorAll(".chip"));

  const filterToggle = document.getElementById("filter-toggle");
  const filterPanel = document.getElementById("filter-panel");
  const backToTopButton = document.getElementById("back-to-top");

  let currentCategory = "all";
  let currentKeyword = "";

  // ===============================
  // FAQ DOM生成（テキストのみ）
  // ===============================
  function createBodyNode(section) {
    if (section.type === "p") {
      const p = document.createElement("p");
      p.textContent = section.text;
      return p;
    }
    if (section.type === "ul") {
      const ul = document.createElement("ul");
      (section.items || []).forEach(text => {
        const li = document.createElement("li");
        li.textContent = text;
        ul.appendChild(li);
      });
      return ul;
    }
    return document.createTextNode("");
  }

  function createFaqItem(faq) {
    const article = document.createElement("article");
    article.className = "faq-item";
    article.dataset.category = faq.category;
    article.dataset.id = faq.id;

    const questionBtn = document.createElement("button");
    questionBtn.className = "faq-question";
    questionBtn.type = "button";
    questionBtn.setAttribute("aria-expanded", "false");

    const questionMain = document.createElement("div");
    questionMain.className = "faq-question-main";

    const qLabel = document.createElement("div");
    qLabel.className = "faq-question-label";
    qLabel.textContent = "Q.";

    const qText = document.createElement("div");
    qText.className = "faq-question-text";
    qText.textContent = faq.question;

    const meta = document.createElement("div");
    meta.className = "faq-meta";

    const pill = document.createElement("span");
    pill.className = "faq-category-pill";
    pill.textContent = faq.categoryLabel;

    const updated = document.createElement("span");
    updated.textContent = `更新日: ${faq.updatedAt}`;

    meta.appendChild(pill);
    meta.appendChild(updated);

    questionMain.appendChild(qLabel);
    questionMain.appendChild(qText);
    questionMain.appendChild(meta);

    const icon = document.createElement("div");
    icon.className = "faq-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "›";

    questionBtn.appendChild(questionMain);
    questionBtn.appendChild(icon);

    const answer = document.createElement("div");
    answer.className = "faq-answer";
    answer.setAttribute("aria-hidden", "true");

    const answerInner = document.createElement("div");
    answerInner.className = "faq-answer-inner";

    (faq.body || []).forEach(section => {
      answerInner.appendChild(createBodyNode(section));
    });

    answer.appendChild(answerInner);
    article.appendChild(questionBtn);
    article.appendChild(answer);

    // 開閉制御
    const setOpen = (open) => {
      const isOpen = !!open;
      article.classList.toggle("is-open", isOpen);
      questionBtn.setAttribute("aria-expanded", String(isOpen));
      answer.setAttribute("aria-hidden", String(!isOpen));
      if (isOpen) {
        const fullHeight = answerInner.offsetHeight + 16;
        answer.style.maxHeight = fullHeight + "px";
      } else {
        answer.style.maxHeight = "0px";
      }
    };

    questionBtn.addEventListener("click", () => {
      const isOpen = article.classList.contains("is-open");
      setOpen(!isOpen);
    });

    setOpen(false);

    return article;
  }

  // 初期レンダリング（faq-data.js で定義した FAQ_DATA を利用）
  const faqElements = FAQ_DATA.map(createFaqItem);
  faqElements.forEach(el => faqList.appendChild(el));

  // ===============================
  // 絞り込み（カテゴリ＆キーワード）
  // ===============================
  function updateCountAndEmpty() {
    const visibleItems = faqElements.filter(
      item => item.style.display !== "none"
    );
    faqCountLabel.textContent = `表示中: ${visibleItems.length} 件`;
    faqEmpty.style.display = visibleItems.length === 0 ? "block" : "none";
  }

  function applyFilter() {
    const keyword = currentKeyword.trim().toLowerCase();

    faqElements.forEach(item => {
      const itemCategory = item.dataset.category;
      const questionText =
        item.querySelector(".faq-question-text")?.textContent.toLowerCase() || "";
      const answerText =
        item.querySelector(".faq-answer-inner")?.textContent.toLowerCase() || "";

      const matchCategory =
        currentCategory === "all" || currentCategory === itemCategory;
      const matchKeyword =
        keyword === "" ||
        questionText.includes(keyword) ||
        answerText.includes(keyword);

      if (matchCategory && matchKeyword) {
        item.style.display = "";
        item.classList.toggle("is-highlighted", keyword !== "");
      } else {
        item.style.display = "none";
        item.classList.remove("is-highlighted");
      }
    });

    updateCountAndEmpty();
  }

  // カテゴリタップ
  chipButtons.forEach(chip => {
    chip.addEventListener("click", () => {
      const selected = chip.getAttribute("data-category-filter");
      currentCategory = selected;

      chipButtons.forEach(c => {
        const isActive = c === chip;
        c.classList.toggle("is-active", isActive);
        c.setAttribute("aria-selected", String(isActive));
      });

      applyFilter();
    });
  });

  // 検索入力（簡易デバウンス）
  let searchTimer = null;
  searchInput.addEventListener("input", () => {
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      currentKeyword = searchInput.value || "";
      applyFilter();
    }, 120);
  });

  // 検索クリア
  searchClearButton.addEventListener("click", () => {
    searchInput.value = "";
    currentKeyword = "";
    searchInput.focus();
    applyFilter();
  });

  // ===============================
  // モバイル：絞り込みパネルの開閉
  // ===============================
  const isMobile = () => window.innerWidth <= 879;

  function setFilterCollapsed(collapsed) {
    if (isMobile()) {
      filterPanel.classList.toggle("is-collapsed", collapsed);
      filterToggle.textContent = collapsed
        ? "🔍 キーワード・カテゴリで絞り込む"
        : "🔍 絞り込みを閉じる";
    } else {
      filterPanel.classList.remove("is-collapsed");
    }
  }

  // 初期状態：モバイルは閉じた状態、PCは開いた状態
  if (isMobile()) {
    setFilterCollapsed(true);
  }

  filterToggle.addEventListener("click", () => {
    const collapsed = filterPanel.classList.contains("is-collapsed");
    setFilterCollapsed(!collapsed);
  });

  // 画面リサイズ時も状態調整
  window.addEventListener("resize", () => {
    if (!isMobile()) {
      filterPanel.classList.remove("is-collapsed");
    } else if (!filterPanel.classList.contains("is-collapsed")) {
      setFilterCollapsed(true);
    }
  });

  // ===============================
  // ページトップボタン
  // ===============================
  window.addEventListener("scroll", () => {
    const show = window.scrollY > 200;
    backToTopButton.classList.toggle("is-visible", show);
  });

  backToTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 初期表示の件数
  updateCountAndEmpty();
});
