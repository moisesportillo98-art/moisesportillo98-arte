// Selección de elementos principales del chat
const chatBox = document.getElementById("chat");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// Eventos: enviar mensaje al hacer click o presionar Enter
sendBtn.addEventListener("click", sendMessage);
userInput.addEventListener("keypress", e => {
  if (e.key === "Enter") sendMessage();
});

// Función para enviar mensaje
function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  addMessage(text, "user");
  userInput.value = "";

  setTimeout(() => {
    const prompt = generarPrompt(text);
    addMessage(prompt, "ai");

    // Extraer parámetros del prompt generado
    const idea = text;
    const tone = extraerValor(prompt, "tono debe ser");
    const detail = extraerValor(prompt, "nivel de detalle");
    const language = extraerValor(prompt, "respuesta en");

    // Enviar al backend con URL completa
    fetch("http://localhost:3000/api/save-prompt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idea, tone, detail, language })
    })
    .then(res => res.json())
    .then(data => {
      console.log("✅ Prompt guardado con ID:", data.id);
    })
    .catch(err => {
      console.error("❌ Error al guardar el prompt:", err);
      addMessage("⚠️ Error al guardar el prompt. Intenta nuevamente más tarde.", "ai");
    });

  }, 600);
}

// Función para añadir mensajes al chat
function addMessage(text, sender) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender); // "message user" o "message ai"
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Generador de prompts con detección de idioma
function generarPrompt(idea) {
  const tonos = ["formal", "divertido", "creativo", "profesional"];
  const tono = tonos[Math.floor(Math.random() * tonos.length)];

  const detalles = ["bajo", "medio", "alto"];
  const detalle = detalles[Math.floor(Math.random() * detalles.length)];

  const idioma = detectarIdioma(idea);

  let respuestaEjemplo = "";

  if (idea.toLowerCase().includes("historia")) {
    respuestaEjemplo = idioma === "español"
      ? "Había una vez un mundo donde las ideas se convertían en realidad..."
      : "Once upon a time, ideas turned into reality...";
  } else if (idea.toLowerCase().includes("poema")) {
    respuestaEjemplo = idioma === "español"
      ? "En versos danzantes, la luna suspira al sol dormido..."
      : "In dancing verses, the moon sighs to the sleeping sun...";
  } else {
    respuestaEjemplo = idioma === "español"
      ? "Aquí tienes una versión optimizada de tu idea lista para usar con una IA."
      : "Here’s an optimized version of your idea ready for AI use.";
  }

  return `✨ Prompt optimizado:
Genera un texto basado en la idea: "${idea}".
El tono debe ser ${tono}, con un nivel de detalle ${detalle},
y la respuesta en ${idioma}.
Sé claro, coherente y original.

Ejemplo de posible respuesta:
${respuestaEjemplo}`;
}

// Función auxiliar para extraer valores del prompt
function extraerValor(texto, clave) {
  const regex = new RegExp(`${clave} (.*?)\\,`, "i");
  const match = texto.match(regex);
  return match ? match[1].trim() : "";
}

// Función para detectar idioma del texto
function detectarIdioma(texto) {
  const tieneAcentos = /[áéíóúñü]/i.test(texto);
  const palabrasEspañol = ["el", "la", "de", "que", "y", "en", "una", "por", "con"];
  const palabrasInglés = ["the", "and", "of", "in", "to", "is", "you", "that"];

  const textoMin = texto.toLowerCase();

  const scoreEs = palabrasEspañol.filter(p => textoMin.includes(p)).length;
  const scoreEn = palabrasInglés.filter(p => textoMin.includes(p)).length;

  if (tieneAcentos || scoreEs > scoreEn) return "español";
  if (scoreEn > scoreEs) return "inglés";
  return "español"; // por defecto
}