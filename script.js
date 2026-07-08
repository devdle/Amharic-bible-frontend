let currentChapter = 1;
let currentBookId = null;
const API_BASE = "https://amharic-bible-backend-production.up.railway.app";
// ── fetch all books and populate dropdown ──
async function loadBooks() {
    const response = await fetch(`${API_BASE}/api/books`);
    const books = await response.json();

    const select = document.querySelector("#book-select");
    books.forEach((book) => {
        const option = document.createElement("option");
        option.value = book.id;
        option.textContent = book.amharic_title;
        select.appendChild(option);
    });

    const initialBook = books[42];
    if (initialBook) {
        select.value = initialBook.id;
        currentBookId = initialBook.id;
        loadChapters(initialBook.id, 1);
    }
}

// ── fetch chapters for a book, then load the requested chapter ──
async function loadChapters(bookId, chapterNumber) {
    const response = await fetch(`${API_BASE}/api/chapters/${bookId}`);
    const chapters = await response.json();

    const chapterGrid = document.querySelector("#chapter-grid");
    chapterGrid.innerHTML = "";

    const targetChapter = Math.min(Math.max(chapterNumber, 1), chapters.length || 1);
    const chapter = chapters.find((c) => c.chapter_number === targetChapter);
    if (!chapter) return;

    chapters.forEach((chapterItem) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chapter-btn";
        button.textContent = chapterItem.chapter_number;

        if (chapterItem.chapter_number === targetChapter) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            loadChapters(bookId, chapterItem.chapter_number);
        });

        chapterGrid.appendChild(button);
    });

    currentBookId = bookId;
    currentChapter = targetChapter;

    const totalChapters = chapters.length;
    document.querySelector("#next-btn").dataset.total = totalChapters;
    document.querySelector("#prev-btn").disabled = targetChapter === 1;
    document.querySelector("#next-btn").disabled = targetChapter === totalChapters;

    const select = document.querySelector("#book-select");
    const selectedOption = select.options[select.selectedIndex];
    document.querySelector("#chapter-label").textContent =
        selectedOption.textContent + " — Chapter " + targetChapter + " / " + totalChapters;

    loadVerses(chapter.id);
}

// ── fetch and render verses ──
async function loadVerses(chapterId) {
    const response = await fetch(`${API_BASE}/api/verses/${chapterId}`);
    const verses = await response.json();

    const container = document.querySelector("#verse-container");
    container.innerHTML = "";

    verses.forEach(verse => {
        const p = document.createElement("p");
        p.textContent = verse.verse_number + ". " + verse.verse_text;
        container.appendChild(p);
    });
}

// ── dropdown change ──
document.querySelector("#book-select").addEventListener("change", () => {
    const select = document.querySelector("#book-select");
    const bookId = select.value;
    currentChapter = 1;
    loadChapters(bookId, 1);
});

// ── next/previous buttons ──
document.querySelector("#next-btn").addEventListener("click", () => {
    const total = Number(document.querySelector("#next-btn").dataset.total);
    if (currentChapter < total) {
        loadChapters(currentBookId, currentChapter + 1);
    }
});

document.querySelector("#prev-btn").addEventListener("click", () => {
    if (currentChapter > 1) {
        loadChapters(currentBookId, currentChapter - 1);
    }
});

// ── start ──
loadBooks();

