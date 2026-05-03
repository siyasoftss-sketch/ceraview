
        // ── App State ──
        let primaryEditor = null;
        let secondaryEditor = null;
        let minimapEnabled = true;
        let isSplit = false;
        
        const files = {
            'js': {
                lang: 'javascript',
                content: `// Welcome to Ceraview Premium Editor
// This powers multi-cursor, minimap, and formatting.

function calculatePremiumLevel(user) {
    const features = ['minimap', 'split-screen', 'bracket-pairs'];
    return features.map(f => f.toUpperCase());
}

const user = { name: "Ceraview", active: true };
console.log(calculatePremiumLevel(user));
`
            },
            'html': {
                lang: 'html',
                content: `<!DOCTYPE html>
<html>
<head>
    <title>Ceraview Mock</title>
</head>
<body>
    <h1>Premium HTML Editor</h1>
    <ul>
        <li>Tag auto-close</li>
        <li>Format document</li>
    </ul>
</body>
</html>`
            },
            'css': {
                lang: 'css',
                content: `:root {
    --accent: #bd93f9;
}
.sidebar {
    background-color: var(--accent);
    color: #fff;
    display: flex;
}`
            }
        };

        let currentFile = 'js';

        // ── Init Monaco ──
        if (typeof require === 'undefined') {
            document.getElementById('loader').innerHTML = "<div style='color:red; padding: 20px;'><h3 style='color:red'>Network Error:</h3><p>CDN failed to load Monaco Editor (Require is undefined). Please check internet or proxy settings.</p></div>";
        } else {
            require.config({ paths: { 'vs': 'https://unpkg.com/monaco-editor@0.45.0/min/vs' }});

            // Setup Monaco Environment to bypass Web Worker CORS
            window.MonacoEnvironment = {
                getWorkerUrl: function(workerId, label) {
                    return `data:text/javascript;charset=utf-8,${encodeURIComponent(`
                        self.MonacoEnvironment = { baseUrl: 'https://unpkg.com/monaco-editor@0.45.0/min/' };
                        importScripts('https://unpkg.com/monaco-editor@0.45.0/min/vs/base/worker/workerMain.js');
                    `)}`;
                }
            };

            require(['vs/editor/editor.main'], function() {
                
                // Define Custom Theme based on requested Dracula/Dark
            monaco.editor.defineTheme('dracula', {
                base: 'vs-dark',
                inherit: true,
                rules: [
                    { background: '282a36' },
                    { token: 'comment', foreground: '6272a4' },
                    { token: 'keyword', foreground: 'ff79c6' },
                    { token: 'string', foreground: 'f1fa8c' },
                ],
                colors: {
                    'editor.background': '#282a36',
                    'editor.lineHighlightBackground': '#44475a',
                    'editorLineNumber.foreground': '#6272a4',
                }
            });

            // Create Primary Editor
            primaryEditor = monaco.editor.create(document.getElementById('monaco-host-1'), {
                value: files['js'].content,
                language: 'javascript',
                theme: 'vs-dark',
                automaticLayout: true,
                minimap: { enabled: true },
                fontSize: 14,
                fontFamily: "'Fira Code', monospace",
                lineNumbers: "on",
                wordWrap: "on",
                bracketPairColorization: { enabled: true },
                cursorBlinking: "smooth",
                smoothScrolling: true,
                formatOnPaste: true,
            });

            // Create Secondary Editor (Split view)
            secondaryEditor = monaco.editor.create(document.getElementById('monaco-host-2'), {
                value: files['html'].content,
                language: 'html',
                theme: 'vs-dark',
                automaticLayout: true,
                minimap: { enabled: false }, // disable on secondary for space
            });

            // Events
            primaryEditor.onDidChangeCursorPosition(e => {
                document.getElementById('sb-cursor').innerText = "Ln " + e.position.lineNumber + ", Col " + e.position.column;
            });
            
            primaryEditor.onDidChangeModelContent(() => {
                const text = primaryEditor.getValue();
                files[currentFile].content = text;
                const charCount = text.length;
                const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
                document.getElementById('sb-words').innerText = wordCount + " Words, " + charCount + " Chars";
            });

            // Custom Commands
            primaryEditor.addAction({
                id: 'fake-save',
                label: 'Save Document',
                keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS],
                run: function() {
                    alert('Fake Save triggered! File ' + currentFile + ' saved locally.');
                }
            });

            // Show UI
            document.getElementById('loader').style.display = 'none';
        });
        }

        // ── UI Shell Functions ──
        
        function switchFile(ext) {
            currentFile = ext;
            if(primaryEditor) {
                // Update Monaco Model
                const model = primaryEditor.getModel();
                monaco.editor.setModelLanguage(model, files[ext].lang);
                primaryEditor.setValue(files[ext].content);
                
                // Update UI Tabs
                document.querySelectorAll('.editor-tab').forEach(t => t.classList.remove('active'));
                document.getElementById('tab-' + ext).classList.add('active');
                
                document.querySelectorAll('.file-item').forEach(i => i.classList.remove('active'));
                document.querySelector('.file-item[onclick="switchFile(\'' + ext + '\')"]').classList.add('active');

                document.getElementById('sb-lang').innerText = files[ext].lang.toUpperCase();
            }
        }

        function toggleSidebar() {
            const sb = document.getElementById('sidebar');
            const actFiles = document.getElementById('act-files');
            if (sb.style.width === '0px') {
                sb.style.width = '250px';
                sb.style.borderRight = '1px solid var(--border-color)';
                actFiles.classList.add('active');
            } else {
                sb.style.width = '0px';
                sb.style.borderRight = 'none';
                actFiles.classList.remove('active');
            }
        }

        function toggleSplit() {
            isSplit = !isSplit;
            const h2 = document.getElementById('monaco-host-2');
            h2.style.display = isSplit ? 'block' : 'none';
        }

        function toggleMinimap() {
            if(!primaryEditor) return;
            minimapEnabled = !minimapEnabled;
            primaryEditor.updateOptions({ minimap: { enabled: minimapEnabled } });
        }

        function toggleZen() {
            document.body.classList.toggle('zen-mode');
            if(primaryEditor) primaryEditor.layout();
            if(isSplit) secondaryEditor.layout();
        }

        function saveFile() {
            if(!primaryEditor) return;
            const text = primaryEditor.getValue();
            const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "ceraview_" + currentFile + ".txt";
            link.click();
        }

        function mockGit() {
            alert("Git integration is a mock feature for this frontend-only build. Changes tracked locally.");
        }

        function handleFileUpload(e) {
            const file = e.target.files[0];
            if(!file || !primaryEditor) return;
            const reader = new FileReader();
            reader.onload = function(evt) {
                primaryEditor.setValue(evt.target.result);
                document.getElementById('sb-lang').innerText = "PLAINTEXT";
            };
            reader.readAsText(file);
        }

        // ── Command Palette Logic ──
        const cmdPalette = document.getElementById('cmdPalette');
        const cmdInput = document.getElementById('cmdInput');
        const cmdList = document.getElementById('cmdList');

        const commands = [
            { label: 'Theme: Set Dark (VS Code)', action: () => setTheme('dark', 'vs-dark') },
            { label: 'Theme: Set Light', action: () => setTheme('light', 'vs') },
            { label: 'Theme: Set Dracula', action: () => setTheme('dracula', 'dracula') },
            { label: 'Format Document (Prettier)', action: () => primaryEditor.getAction('editor.action.formatDocument').run() },
            { label: 'Toggle Word Wrap', action: () => primaryEditor.getAction('editor.action.toggleWordWrap').run() },
            { label: 'Convert to Uppercase', action: () => primaryEditor.getAction('editor.action.transformToUppercase').run() },
            { label: 'Convert to Lowercase', action: () => primaryEditor.getAction('editor.action.transformToLowercase').run() },
            { label: 'View: Toggle Split Screen', action: () => toggleSplit() },
            { label: 'View: Toggle Zen Mode', action: () => toggleZen() },
        ];

        function triggerCmdPalette(filterText = '') {
            cmdPalette.classList.add('show');
            cmdInput.focus();
            cmdInput.value = filterText === 'theme' ? '>Theme' : '>';
            renderCmds();
        }

        function closeCmdPalette() {
            cmdPalette.classList.remove('show');
            if(primaryEditor) primaryEditor.focus();
        }

        function renderCmds() {
            const query = cmdInput.value.replace('>', '').trim().toLowerCase();
            cmdList.innerHTML = '';
            commands.forEach(cmd => {
                if(cmd.label.toLowerCase().includes(query)) {
                    const div = document.createElement('div');
                    div.className = 'cmd-item';
                    div.innerHTML = "<span>" + cmd.label + "</span> <span style='color:var(--text-muted);font-size:11px'>Mock</span>";
                    div.onclick = () => { cmd.action(); closeCmdPalette(); };
                    cmdList.appendChild(div);
                }
            });
        }

        cmdInput.addEventListener('keyup', (e) => {
            if(e.key === 'Escape') closeCmdPalette();
            else renderCmds();
        });

        // Global F1 intercept
        window.addEventListener('keydown', e => {
            if(e.key === 'F1') {
                e.preventDefault();
                triggerCmdPalette();
            } else if (e.key === 'Escape' && cmdPalette.classList.contains('show')) {
                closeCmdPalette();
            }
        });

        function setTheme(uiTheme, monacoTheme) {
            document.documentElement.setAttribute('data-theme', uiTheme);
            if(primaryEditor) monaco.editor.setTheme(monacoTheme);
        }

        // ── Calculator Widget ──
        const calcWidget = document.getElementById('calcWidget');
        const calcDisplay = document.getElementById('calcDisplay');
        let calcVal = '';

        function toggleCalc() {
            calcWidget.style.display = calcWidget.style.display === 'block' ? 'none' : 'block';
        }

        function calcPress(val) {
            if(val === 'C') { calcVal = ''; calcDisplay.innerText = '0'; }
            else if(val === '=') {
                try { calcVal = eval(calcVal).toString(); calcDisplay.innerText = calcVal; } 
                catch(e) { calcDisplay.innerText = 'Err'; calcVal = ''; }
            }
            else {
                calcVal += val;
                calcDisplay.innerText = calcVal;
            }
        }

        // ── Draggable Resizer ──
        const resizer = document.getElementById('resizer');
        const sidebar = document.getElementById('sidebar');
        let isResizing = false;

        resizer.addEventListener('mousedown', (e) => { isResizing = true; });
        document.addEventListener('mousemove', (e) => {
            if (!isResizing) return;
            const newWidth = e.clientX - 50; // account for activity bar
            if (newWidth > 150 && newWidth < 600) {
                sidebar.style.width = newWidth + 'px';
                if(primaryEditor) primaryEditor.layout();
                if(secondaryEditor) secondaryEditor.layout();
            }
        });
        document.addEventListener('mouseup', () => { isResizing = false; });
    