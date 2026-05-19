// 默认用户账号
const DEFAULT_USER = {
    username: 'admin',
    password: '123456'
};

// 初始书籍数据
const INITIAL_BOOKS = [
    {
        id: '1',
        title: '活着',
        author: '余华',
        description: '讲述了在时代与社会的变迁中，一个普通人苦难而坚韧的一生',
        year: 1992,
        category: '文学',
        coverEmoji: '📖'
    },
    {
        id: '2',
        title: '三体',
        author: '刘慈欣',
        description: '一部震撼人心的科幻小说，讲述了人类与外星文明的第一次接触',
        year: 2008,
        category: '科幻',
        coverEmoji: '🚀'
    },
    {
        id: '3',
        title: '百年孤独',
        author: '加西亚·马尔克斯',
        description: '魔幻现实主义的代表作，讲述了布恩迪亚家族七代人的故事',
        year: 1967,
        category: '文学',
        coverEmoji: '🌙'
    },
    {
        id: '4',
        title: '人类简史',
        author: '尤瓦尔·赫拉利',
        description: '从认知革命到科学革命，探索人类演化的宏大历程',
        year: 2011,
        category: '历史',
        coverEmoji: '📚'
    },
    {
        id: '5',
        title: '编程珠玑',
        author: 'Jon Bentley',
        description: '计算机科学经典之作，讲述了高效算法和优雅代码的奥秘',
        year: 1986,
        category: '技术',
        coverEmoji: '💻'
    },
    {
        id: '6',
        title: '小王子',
        author: '安托万·德·圣-埃克苏佩里',
        description: '一个关于爱与责任的寓言故事，写给所有曾经是孩子的大人',
        year: 1943,
        category: '童话',
        coverEmoji: '⭐'
    }
];

class BookApp {
    constructor() {
        this.currentUser = null;
        this.books = [];
        this.init();
    }

    init() {
        this.loadData();
        this.checkAuth();
    }

    loadData() {
        const savedBooks = localStorage.getItem('books');
        if (savedBooks) {
            this.books = JSON.parse(savedBooks);
        } else {
            this.books = [...INITIAL_BOOKS];
            this.saveBooks();
        }

        const savedUser = sessionStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
        }
    }

    saveBooks() {
        localStorage.setItem('books', JSON.stringify(this.books));
    }

    checkAuth() {
        if (this.currentUser) {
            this.renderDashboard();
        } else {
            this.renderLogin();
        }
    }

    renderLogin() {
        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="login-container">
                <div class="login-card">
                    <div class="login-header">
                        <h1>📚 书籍管理系统</h1>
                        <p>欢迎回来，请登录您的账户</p>
                    </div>
                    <form id="loginForm">
                        <div class="form-group">
                            <label for="username">用户名</label>
                            <input type="text" id="username" placeholder="请输入用户名" required>
                        </div>
                        <div class="form-group">
                            <label for="password">密码</label>
                            <input type="password" id="password" placeholder="请输入密码" required>
                        </div>
                        <button type="submit" class="btn btn-primary">登 录</button>
                        <div id="errorMessage" class="error-message" style="display: none;"></div>
                    </form>
                    <p style="text-align: center; margin-top: 1.5rem; color: #6b7280; font-size: 0.85rem;">
                        测试账号: admin / 123456
                    </p>
                </div>
            </div>
        `;

        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });
    }

    handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorMessage = document.getElementById('errorMessage');

        if (username === DEFAULT_USER.username && password === DEFAULT_USER.password) {
            this.currentUser = { username };
            sessionStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            this.renderDashboard();
        } else {
            errorMessage.textContent = '用户名或密码错误，请重试！';
            errorMessage.style.display = 'block';
        }
    }

    renderDashboard() {
        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="dashboard-container">
                <nav class="navbar">
                    <h1>📚 书籍管理系统</h1>
                    <div class="navbar-right">
                        <span class="user-info">👤 ${this.currentUser.username}</span>
                        <button id="logoutBtn" class="btn btn-logout">退出登录</button>
                    </div>
                </nav>
                <div class="dashboard-content">
                    <div class="search-section">
                        <div class="search-container">
                            <input type="text" id="searchInput" class="search-input" placeholder="搜索书名或作者...">
                            <button id="addBookBtn" class="btn btn-success">添加书籍</button>
                        </div>
                    </div>
                    <div id="booksGrid" class="books-grid"></div>
                </div>
                <button id="addBookFAB" class="add-book-btn">+</button>
            </div>
        `;

        this.renderBooks();

        document.getElementById('logoutBtn').addEventListener('click', () => this.handleLogout());
        document.getElementById('searchInput').addEventListener('input', (e) => this.handleSearch(e.target.value));
        document.getElementById('addBookBtn').addEventListener('click', () => this.showAddBookModal());
        document.getElementById('addBookFAB').addEventListener('click', () => this.showAddBookModal());
    }

    renderBooks(filteredBooks = null) {
        const booksToRender = filteredBooks || this.books;
        const booksGrid = document.getElementById('booksGrid');

        if (booksToRender.length === 0) {
            booksGrid.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <h3>📭</h3>
                    <p>暂无书籍，点击右下角按钮添加第一本书吧！</p>
                </div>
            `;
            return;
        }

        booksGrid.innerHTML = booksToRender.map(book => `
            <div class="book-card" data-id="${book.id}">
                <div class="book-cover">${book.coverEmoji || '📖'}</div>
                <div class="book-info">
                    <h3 class="book-title">${book.title}</h3>
                    <p class="book-author">作者: ${book.author}</p>
                    <p style="font-size: 0.85rem; color: #6b7280; margin-bottom: 0.5rem;">${book.description}</p>
                    <div class="book-meta">
                        <span class="book-category">${book.category}</span>
                        <span class="book-year">${book.year}</span>
                    </div>
                    <button class="btn btn-danger" style="margin-top: 1rem; width: 100%;" onclick="app.deleteBook('${book.id}')">删除</button>
                </div>
            </div>
        `).join('');
    }

    handleSearch(query) {
        if (!query.trim()) {
            this.renderBooks();
            return;
        }

        const filtered = this.books.filter(book =>
            book.title.toLowerCase().includes(query.toLowerCase()) ||
            book.author.toLowerCase().includes(query.toLowerCase())
        );
        this.renderBooks(filtered);
    }

    showAddBookModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>添加新书籍</h2>
                    <button class="close-btn" onclick="app.closeModal()">&times;</button>
                </div>
                <form id="addBookForm">
                    <div class="form-group">
                        <label for="bookTitle">书名</label>
                        <input type="text" id="bookTitle" required>
                    </div>
                    <div class="form-group">
                        <label for="bookAuthor">作者</label>
                        <input type="text" id="bookAuthor" required>
                    </div>
                    <div class="form-group">
                        <label for="bookDesc">描述</label>
                        <input type="text" id="bookDesc" required>
                    </div>
                    <div class="form-group">
                        <label for="bookYear">年份</label>
                        <input type="number" id="bookYear" required>
                    </div>
                    <div class="form-group">
                        <label for="bookCategory">分类</label>
                        <input type="text" id="bookCategory" required>
                    </div>
                    <div class="modal-actions">
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal()">取消</button>
                        <button type="submit" class="btn btn-primary">添加</button>
                    </div>
                </form>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('addBookForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addBook();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal();
        });
    }

    closeModal() {
        const modal = document.querySelector('.modal');
        if (modal) modal.remove();
    }

    addBook() {
        const newBook = {
            id: Date.now().toString(),
            title: document.getElementById('bookTitle').value,
            author: document.getElementById('bookAuthor').value,
            description: document.getElementById('bookDesc').value,
            year: parseInt(document.getElementById('bookYear').value),
            category: document.getElementById('bookCategory').value,
            coverEmoji: '📖'
        };

        this.books.unshift(newBook);
        this.saveBooks();
        this.renderBooks();
        this.closeModal();
    }

    deleteBook(id) {
        if (confirm('确定要删除这本书吗？')) {
            this.books = this.books.filter(book => book.id !== id);
            this.saveBooks();
            this.renderBooks();
        }
    }

    handleLogout() {
        this.currentUser = null;
        sessionStorage.removeItem('currentUser');
        this.renderLogin();
    }
}

const app = new BookApp();