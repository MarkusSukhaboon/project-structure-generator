// Format examples
const FORMAT_EXAMPLES = {
    indent: `project/
  src/
    index.js
    utils.js
  styles/
    main.css
  README.md`,
    ascii: `project/
|-- src/
|   |-- index.js
|   \`-- utils.js
|-- styles/
|   \`-- main.css
\`-- README.md`,
    unicode: `project/
├── src/
│   ├── index.js
│   └── utils.js
├── styles/
│   └── main.css
└── README.md`
};

// Set up format radio buttons
document.querySelectorAll('input[name="format"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        updateExample(e.target.value);
    });
});

// Initialize with default example
updateExample('indent');

function updateExample(format) {
    const textarea = document.getElementById('structureInput');
    textarea.placeholder = FORMAT_EXAMPLES[format];
    textarea.value = '';
}

function getCurrentFormat() {
    return document.querySelector('input[name="format"]:checked').value;
}

function parseStructure(input) {
    const format = getCurrentFormat();
    const lines = input.split('\n')
        .map(line => line.replace(/\t/g, '    ')) // Convert tabs to spaces
        .filter(line => line.trim().length > 0 && !line.trim().startsWith('#'));
    
    switch(format) {
        case 'ascii':
            return parseTree(lines, /^[|\`]-+\s*/);
        case 'unicode':
            return parseTree(lines, /^[├└][──]+\s*/);
        case 'indent':
            return parseIndented(lines);
    }
}

function parseIndented(lines) {
    const structure = [];
    const pathStack = [];
    const indentationStack = [-1]; // Start with -1 to handle root level
    
    lines.forEach(line => {
        const text = line.trim();
        if (!text || text.startsWith('#')) return;
        
        // Count leading spaces
        const indent = line.match(/^ */)[0].length;
        const isDir = text.endsWith('/');
        const name = isDir ? text.slice(0, -1) : text;
        
        // Find current level
        while (indent <= indentationStack[indentationStack.length - 1]) {
            indentationStack.pop();
            pathStack.pop();
        }
        
        // Build path
        const path = [...pathStack, name].join('/');
        
        if (isDir) {
            pathStack.push(name);
            indentationStack.push(indent);
        }
        
        structure.push({
            type: isDir ? 'dir' : 'file',
            path: path
        });
    });
    
    return structure;
}

function parseTree(lines, prefixRegex) {
    const structure = [];
    const pathStack = [];
    
    lines.forEach(line => {
        const match = line.match(prefixRegex);
        const level = match ? match[0].length / 2 : 0;
        const item = line.replace(prefixRegex, '').trim();
        const isDir = item.endsWith('/');
        const name = isDir ? item.slice(0, -1) : item;
        
        pathStack.length = level;
        const path = [...pathStack, name].join('/');
        
        if (isDir) {
            pathStack.push(name);
        }
        
        structure.push({
            type: isDir ? 'dir' : 'file',
            path: path
        });
    });
    
    return structure;
}

// Keep your existing generateZip() and downloadScript() functions