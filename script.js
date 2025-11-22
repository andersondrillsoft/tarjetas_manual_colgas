let flashcards = [];
let currentIndex = 0;
let isFlipped = false;

// Cargar y parsear el CSV
async function loadFlashcards() {
    try {
        const response = await fetch('flashcards.csv');
        const text = await response.text();
        const lines = text.trim().split('\n');
        
        flashcards = lines.map((line, index) => {
            // Manejar comillas y comas dentro de los campos
            const parts = [];
            let currentPart = '';
            let insideQuotes = false;
            
            for (let i = 0; i < line.length; i++) {
                const char = line[i];
                
                if (char === '"') {
                    insideQuotes = !insideQuotes;
                } else if (char === ',' && !insideQuotes) {
                    parts.push(currentPart.trim());
                    currentPart = '';
                } else {
                    currentPart += char;
                }
            }
            parts.push(currentPart.trim());
            
            return {
                question: parts[0].replace(/^"|"$/g, ''),
                answer: parts[1] ? parts[1].replace(/^"|"$/g, '') : ''
            };
        }).filter(card => card.question && card.answer);
        
        displayCard();
    } catch (error) {
        console.error('Error cargando flashcards:', error);
        document.getElementById('question-text').textContent = 'Error al cargar las tarjetas';
        document.getElementById('answer-text').textContent = 'Por favor, verifica que el archivo flashcards.csv existe';
    }
}

// Mostrar la tarjeta actual
function displayCard() {
    if (flashcards.length === 0) return;
    
    const card = flashcards[currentIndex];
    document.getElementById('question-text').textContent = card.question;
    document.getElementById('answer-text').textContent = card.answer;
    document.getElementById('card-counter').textContent = `${currentIndex + 1} / ${flashcards.length}`;
    
    // Resetear el estado de volteo
    if (isFlipped) {
        flipCard();
    }
    
    // Actualizar estado de botones
    updateButtons();
}

// Voltear la tarjeta
function flipCard() {
    isFlipped = !isFlipped;
    const cardInner = document.getElementById('card-inner');
    if (isFlipped) {
        cardInner.classList.add('flipped');
    } else {
        cardInner.classList.remove('flipped');
    }
}

// Navegar a la siguiente tarjeta
function nextCard() {
    if (currentIndex < flashcards.length - 1) {
        currentIndex++;
        displayCard();
    }
}

// Navegar a la tarjeta anterior
function prevCard() {
    if (currentIndex > 0) {
        currentIndex--;
        displayCard();
    }
}

// Actualizar estado de botones de navegación
function updateButtons() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === flashcards.length - 1;
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    loadFlashcards();
    
    // Botón de voltear
    document.getElementById('flip-btn').addEventListener('click', flipCard);
    
    // Botones de navegación
    document.getElementById('next-btn').addEventListener('click', nextCard);
    document.getElementById('prev-btn').addEventListener('click', prevCard);
    
    // Click en la tarjeta para voltear
    document.getElementById('flashcard').addEventListener('click', (e) => {
        // No voltear si se hace click en los botones
        if (!e.target.closest('.controls')) {
            flipCard();
        }
    });
    
    // Navegación con teclado
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
            prevCard();
        } else if (e.key === 'ArrowRight') {
            nextCard();
        } else if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            flipCard();
        }
    });
});

