
// 1. CSS INJECTION
const style = document.createElement('style');
style.textContent = `
    :root { 
        --primary: #4f46e5; --secondary: #0f172a; --accent: #f59e0b; 
        --bg: #f8fafc; --white: #ffffff; --text: #1e293b; --error: #ef4444;
    }
    * { box-sizing: border-box; transition: 0.3s ease; font-family: 'Inter', sans-serif; }
    body { margin: 0; background: var(--bg); color: var(--text); }

    header { background: var(--secondary); color: white; padding: 1rem 5%; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 1000; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
    .logo { font-size: 1.5rem; font-weight: 800; cursor: pointer; }
    .logo span { color: #818cf8; }
    .nav-links { list-style: none; display: flex; gap: 20px; padding: 0; }
    .nav-links li { cursor: pointer; font-weight: 500; color: #94a3b8; }
    .nav-links li:hover { color: white; }

    .container { padding: 20px 5%; max-width: 1400px; margin: auto; }
    .grid-layout { display: grid; grid-template-columns: 1.8fr 1.2fr; gap: 20px; }

    .box { background: var(--white); border-radius: 15px; padding: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); margin-bottom: 20px; border: 1px solid #e2e8f0; }
    .box-chat { border-top: 5px solid var(--primary); background: #fdfdfd; }
    .box-assign { border-top: 5px solid var(--accent); background: #fffcf9; }

    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .animate-up { animation: slideUp 0.5s ease-out both; }

    #chat-display { height: 300px; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 10px; }
    .msg { padding: 10px 15px; border-radius: 12px; font-size: 0.9rem; max-width: 85%; animation: slideUp 0.3s ease; }
    .t-msg { background: var(--primary); color: white; align-self: flex-start; }
    .s-msg { background: #e2e8f0; align-self: flex-end; }

    canvas { width: 100%; height: 320px; background: white; border: 2px dashed #cbd5e1; border-radius: 10px; cursor: crosshair; }

    input, textarea, select { width: 100%; padding: 12px; border-radius: 8px; border: 1px solid #d1d5db; margin-top: 8px; outline: none; }
    button { background: var(--primary); color: white; border: none; padding: 12px 20px; border-radius: 8px; cursor: pointer; font-weight: 600; margin-top: 10px; }
    button:hover { filter: brightness(1.2); transform: translateY(-2px); }
    
    .contact-container { max-width: 600px; margin: 40px auto; }
    footer { text-align: center; padding: 40px; background: var(--secondary); color: #64748b; margin-top: 40px; }
    .hidden { display: none !important; }
`;
document.head.appendChild(style);

// 2. STATE MANAGEMENT
let state = {
    role: 'student',
    currentPage: 'home',
    messages: JSON.parse(localStorage.getItem('messages')) || [],
    assignments: JSON.parse(localStorage.getItem('assignments')) || []
};

// 3. CORE LOGIC
const app = {
    init() {
        this.renderHeader();
        this.renderFooter();
        this.renderPage();
        this.syncTabs();
    },

    renderHeader() {
        const header = document.getElementById('main-header');
        header.innerHTML = `
            <div class="logo" onclick="app.navigate('home')">Virtual<span>Classroom</span></div>
            <nav><ul class="nav-links">
                <li onclick="app.navigate('home')">Home</li>
                <li onclick="app.navigate('about')">About</li>
                <li onclick="app.navigate('contact')">Contact</li>
            </ul></nav>
            <div>
                <select id="role-select" onchange="app.setRole(this.value)">
                    <option value="student" ${state.role === 'student' ? 'selected' : ''}>🎓 Student</option>
                    <option value="teacher" ${state.role === 'teacher' ? 'selected' : ''}>👨‍🏫 Teacher</option>
                </select>
            </div>
        `;
    },

    renderFooter() {
        document.getElementById('main-footer').innerHTML = `<p>&copy;  Virtual Classroom System. Maida mohamed.</p>`;
    },

    navigate(page) {
        state.currentPage = page;
        this.renderPage();
    },

    setRole(newRole) {
        state.role = newRole;
        this.renderPage();
    },

    renderPage() {
        const root = document.getElementById('dynamic-pages');
        
        if (state.currentPage === 'home') {
            root.innerHTML = `
                <div class="grid-layout">
                    <div class="left-col">
                        <div class="box animate-up">
                            <h3>📢 Announcements</h3>
                            <p style="color:#666; font-size:0.9rem;">Welcome to your dashboard. Check below for live drawing and updates.</p>
                        </div>
                        <div class="box animate-up" style="animation-delay:0.1s">
                            <h3>Interactive Whiteboard (Live Sync)</h3>
                            <canvas id="whiteboard"></canvas>
                            <div style="margin-top:10px">
                                <button style="background:#ef4444" onclick="app.clearCanvas()">Clear Board</button>
                                <input type="color" id="color-picker" style="width:50px; height:40px; padding:2px; vertical-align:middle">
                            </div>
                        </div>
                    </div>
                    <div class="right-col">
                        <div class="box box-chat animate-up" style="animation-delay:0.2s">
                            <h3>💬 Chat Room</h3>
                            <div id="chat-display">${this.renderMessages()}</div>
                            <input type="text" id="chat-input" placeholder="Message...">
                            <button onclick="app.sendMsg()">Send</button>
                        </div>
                        <div class="box box-assign animate-up" style="animation-delay:0.3s">
                            <h3>📚 Assignment Portal</h3>
                            <div class="${state.role === 'teacher' ? '' : 'hidden'}">
                                <input type="file" id="file-input">
                                <button style="background:#10b981; width:100%" onclick="app.uploadFile()">Upload Assignment</button>
                                <hr>
                            </div>
                            <ul id="file-list" style="list-style:none; padding:0">${this.renderFiles()}</ul>
                        </div>
                    </div>
                </div>
            `;
            this.initWhiteboard();
            this.loadCanvas();
        } 
        else if (state.currentPage === 'about') {
            root.innerHTML = `
                <div class="box animate-up" style="max-width:800px; margin:auto; line-height:1.6;">
                    <h2>About Virtual Classroom</h2>
                    <p>Virtual Classroom is a cutting-edge e-learning platform designed to bridge the gap between educators and students in a digital environment. Our mission is to provide interactive, real-time tools that make remote learning as effective as face-to-face instruction.</p>
                    <h3>Key Features:</h3>
                    <ul>
                        <li><strong> Whiteboard:</strong> Teachers can illustrate concepts in real-time.</li>
                        <li><strong>Secure File Sharing:</strong> Easily distribute assignments and resources.</li>
                        <li><strong>Instant Chat:</strong> Engage in meaningful classroom discussions.</li>
                        <li><strong>Role-Based Access:</strong> Tailored interfaces for both teachers and students.</li>
                    </ul>
                </div>
            `;
        }
        else if (state.currentPage === 'contact') {
            root.innerHTML = `
                <div class="box animate-up contact-container">
                    <h2>Contact Support</h2>
                    <p>Have questions? Send us a message and our team will get back to you.</p>
                    <div id="contact-form">
                        <label>Email Address</label>
                        <input type="email" id="contact-email" placeholder="example@mail.com">
                        
                        <label>Phone Number</label>
                        <input type="tel" id="contact-phone" placeholder="+252 ...">
                        
                        <label>Message</label>
                        <textarea id="contact-message" rows="5" placeholder="How can we help you?"></textarea>
                        
                        <button style="width:100%; margin-top:20px;" onclick="app.submitContact()">Send Message</button>
                    </div>
                </div>
            `;
        }
    },

    renderMessages() { return state.messages.map(m => `<div class="msg ${m.r}-msg">${m.t}</div>`).join(''); },
    renderFiles() { return state.assignments.length ? state.assignments.map(f => `<li style="padding:8px; border-bottom:1px solid #eee">📄 ${f}</li>`).join('') : '<li>No files available.</li>'; },

    sendMsg() {
        const input = document.getElementById('chat-input');
        if(!input.value) return;
        state.messages.push({ t: `<b>${state.role.toUpperCase()}:</b> ${input.value}`, r: state.role === 'teacher' ? 't' : 's' });
        localStorage.setItem('messages', JSON.stringify(state.messages));
        this.renderPage();
    },

    uploadFile() {
        const input = document.getElementById('file-input');
        if(input.files[0]) {
            state.assignments.push(input.files[0].name);
            localStorage.setItem('assignments', JSON.stringify(state.assignments));
            this.renderPage();
        }
    },

    submitContact() {
        const email = document.getElementById('contact-email').value;
        const phone = document.getElementById('contact-phone').value;
        const msg = document.getElementById('contact-message').value;

        if(!email || !phone || !msg) {
            alert("Please fill in all fields.");
            return;
        }
        alert(`Thank you! Message sent from ${email}. We will contact you at ${phone}.`);
        this.navigate('home');
    },

    initWhiteboard() {
        const cvs = document.getElementById('whiteboard');
        if(!cvs) return;
        const ctx = cvs.getContext('2d');
        let drawing = false;
        cvs.width = cvs.offsetWidth; cvs.height = 320;
        
        cvs.onmousedown = () => { if(state.role === 'teacher') drawing = true; };
        cvs.onmouseup = () => { 
            drawing = false; 
            ctx.beginPath(); 
            localStorage.setItem('whiteboard_data', cvs.toDataURL());
        };
        cvs.onmousemove = (e) => {
            if(!drawing) return;
            const rect = cvs.getBoundingClientRect();
            ctx.lineWidth = 3; ctx.lineCap = 'round';
            ctx.strokeStyle = document.getElementById('color-picker').value;
            ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top); 
            ctx.stroke();
            localStorage.setItem('whiteboard_data', cvs.toDataURL());
        };
        app.clearCanvas = () => {
            ctx.clearRect(0,0,cvs.width,cvs.height);
            localStorage.removeItem('whiteboard_data');
        };
    },

    loadCanvas() {
        const data = localStorage.getItem('whiteboard_data');
        if (data) {
            const cvs = document.getElementById('whiteboard');
            if(!cvs) return;
            const ctx = cvs.getContext('2d');
            const img = new Image();
            img.onload = () => ctx.drawImage(img, 0, 0);
            img.src = data;
        }
    },

    syncTabs() {
        window.addEventListener('storage', (e) => {
            if (e.key === 'messages' || e.key === 'assignments') {
                state.messages = JSON.parse(localStorage.getItem('messages')) || [];
                state.assignments = JSON.parse(localStorage.getItem('assignments')) || [];
                this.renderPage();
            }
            if (e.key === 'whiteboard_data') {
                this.loadCanvas();
            }
        });
    }
};

app.init();